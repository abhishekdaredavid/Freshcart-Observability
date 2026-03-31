const express = require('express');
const router = express.Router();
const { z } = require('zod');
const crypto = require('crypto');
const { trace, SpanStatusCode } = require('@opentelemetry/api');

// Create a tracer for this specific file
const tracer = trace.getTracer('checkout-service');

const orders = {};

const checkoutSchema = z.object({
    orgId: z.string().min(1),
    amount: z.number().positive()
});

router.post('/', (req, res, next) => {
    // Custom Span 1: Input Validation
    tracer.startActiveSpan('validate_checkout_input', (validationSpan) => {
        // Ensure mandatory attributes are passed to custom spans
        validationSpan.setAttribute('request_id', req.requestId);
        validationSpan.setAttribute('org_id', req.orgId || req.body?.orgId);

        try {
            const { orgId, amount } = checkoutSchema.parse(req.body);
            validationSpan.end(); // End validation span successfully

            // Custom Span 2: Async Payment Processing
            tracer.startActiveSpan('process_async_payment', (paymentSpan) => {
                paymentSpan.setAttribute('request_id', req.requestId);
                paymentSpan.setAttribute('org_id', orgId);
                paymentSpan.setAttribute('payment.amount', amount);

                // Simulated Async boundary
                setTimeout(() => {
                    const isSuccess = Math.random() > 0.1; // 10% failure rate

                    if (!isSuccess) {
                        // Mark span as error so it's visible in tracing tools
                        paymentSpan.setStatus({
                            code: SpanStatusCode.ERROR,
                            message: 'Payment processing failed randomly'
                        });
                        paymentSpan.end();
                        return res.status(500).json({ error: 'Payment processing failed. Please try again.' });
                    }

                    const orderId = crypto.randomUUID();
                    orders[orderId] = { orderId, orgId, amount, status: 'Completed', date: new Date() };

                    // Mark span as successful
                    paymentSpan.setStatus({ code: SpanStatusCode.OK });
                    paymentSpan.end();
                    
                    res.status(201).json({ message: 'Checkout successful', orderId });
                }, 800);
            });

        } catch (error) {
            validationSpan.setStatus({
                code: SpanStatusCode.ERROR,
                message: error.message
            });
            validationSpan.end();

            if (error instanceof z.ZodError) {
                return res.status(400).json({ error: 'Invalid input', details: error.errors });
            }
            next(error);
        }
    });
});

router.get('/orders/:orderId', (req, res) => {
    const order = orders[req.params.orderId];
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
});

module.exports = router;