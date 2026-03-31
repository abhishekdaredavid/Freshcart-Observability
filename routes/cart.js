const express = require('express');
const router = express.Router();
const { z } = require('zod');

// In-memory cart store: { orgId: [ { productId, quantity } ] }
const carts = {};

// Validation Schema
const cartSchema = z.object({
    productId: z.string().min(1),
    quantity: z.number().int().positive(),
    orgId: z.string().min(1)
});

// POST /api/cart - Add item
router.post('/', (req, res) => {
    try {
        const { productId, quantity, orgId } = cartSchema.parse(req.body);

        if (!carts[orgId]) carts[orgId] = [];

        const existingItem = carts[orgId].find(item => item.productId === productId);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            carts[orgId].push({ productId, quantity });
        }

        res.status(201).json({ message: 'Item added', cart: carts[orgId] });
    } catch (error) {
        res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
});

// GET /api/cart/:orgId - Get cart
router.get('/:orgId', (req, res) => {
    const orgCart = carts[req.params.orgId];
    if (!orgCart || orgCart.length === 0) return res.status(404).json({ error: 'Cart not found or empty' });
    res.json({ cart: orgCart });
});

// DELETE /api/cart/:orgId/items/:productId - Remove item
router.delete('/:orgId/items/:productId', (req, res) => {
    const { orgId, productId } = req.params;
    const orgCart = carts[orgId];

    if (!orgCart) return res.status(404).json({ error: 'Item not in cart' });

    const itemIndex = orgCart.findIndex(item => item.productId === productId);
    if (itemIndex === -1) return res.status(404).json({ error: 'Item not in cart' });

    orgCart.splice(itemIndex, 1);
    res.json({ message: 'Item removed', cart: orgCart });
});

module.exports = router;