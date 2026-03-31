const express = require('express');
const router = express.Router();
const { z } = require('zod');
const crypto = require('crypto');

// In-memory orders
const orders = {};

const checkoutSchema = z.object({
    orgId: z.string().min(1),
    amount: z.number().positive()
});

// POST /api/checkout - Process checkout
router.post('/', (req, res, next) => {
    try {
        const { orgId, amount } = checkoutSchema.parse(req.body);

        // Simulate async payment processing (deliberately failing ~10% of the time)
        setTimeout(() => {
            const isSuccess = Math.random() > 0.1; // 90% success, 10% fail

            if (!isSuccess) {
                // Return a 500 status on payment failure
                return res.status(500).json({ error: 'Payment processing failed. Please try again.' });
            }

            const orderId = crypto.randomUUID();
            orders[orderId] = { orderId, orgId, amount, status: 'Completed', date: new Date() };

            res.status(201).json({ message: 'Checkout successful', orderId });
        }, 800); // 800ms simulated delay

    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Invalid input', details: error.errors });
        }
        next(error);
    }
});

// GET /api/checkout/orders/:orderId - Get order status (Route adjusted based on doc)
router.get('/orders/:orderId', (req, res) => {
    const order = orders[req.params.orderId];
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
});

module.exports = router;