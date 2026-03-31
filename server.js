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