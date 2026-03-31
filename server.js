// Load environment variables 
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// --- SECURITY BASELINE ---

// 1. Security Headers (Helmet.js) [cite: 80]
app.use(helmet());

// 2. Explicit CORS Configuration (No wildcard '*') [cite: 79]
app.use(cors({
    origin: 'http://localhost:8080', // Example frontend URL
    methods: ['GET', 'POST', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// 3. Rate Limiting [cite: 81]
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per window
    message: { error: 'Too many requests, please try again later.' }
});
// Apply rate limiting to all requests for now
app.use(apiLimiter);

// Middleware to parse JSON bodies 
app.use(express.json());
const { trace } = require('@opentelemetry/api');
const crypto = require('crypto');

// --- OPENTELEMETRY MIDDLEWARE ---
app.use((req, res, next) => {
    const span = trace.getActiveSpan();
    if (span) {
        // Generate unique request_id
        const requestId = crypto.randomUUID();
        
        // Extract org_id from body, query, params, or headers
        const orgId = req.body?.orgId || req.query?.orgId || req.params?.orgId || req.headers['x-org-id'] || 'unknown_org';

        // Add mandatory attributes to the current span
        span.setAttribute('request_id', requestId);
        span.setAttribute('org_id', orgId);

        // Attach to request object so child spans can use it
        req.requestId = requestId;
        req.orgId = orgId;
    }
    next();
});
// --- ROUTES ---
// --- ROUTES ---
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const checkoutRoutes = require('./routes/checkout');

app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/checkout', checkoutRoutes);
// Health Check Endpoint [cite: 24, 25]
app.get('/healthz', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

// --- GLOBAL ERROR HANDLER ---
// Prevents leaking stack traces to the client in production [cite: 82]
app.use((err, req, res, next) => {
    console.error(err.stack); // Log internally for us
    res.status(500).json({
        error: 'Internal Server Error',
        // Only show actual error message in development mode
        message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message
    });
});

app.listen(PORT, () => {
    console.log(`FreshCart API is running securely on port ${PORT}`);
});