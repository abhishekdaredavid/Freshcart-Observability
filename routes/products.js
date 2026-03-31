const express = require('express');
const router = express.Router();

// Fake in-memory database
const products = [
    { id: 'p1', name: 'Apple', category: 'fruits', price: 100 },
    { id: 'p2', name: 'Milk', category: 'dairy', price: 50 },
    { id: 'p3', name: 'Bread', category: 'bakery', price: 40 },
    { id: 'p4', name: 'Banana', category: 'fruits', price: 30 }
];

// GET /api/products - List products with category filter and pagination
router.get('/', (req, res) => {
    let { category, page = 1, limit = 10 } = req.query;
    let result = products;

    if (category) {
        result = result.filter(p => p.category === category);
    }

    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = parseInt(page) * parseInt(limit);
    const paginatedResult = result.slice(startIndex, endIndex);

    res.json({ data: paginatedResult, total: result.length, page: parseInt(page), limit: parseInt(limit) });
});

// GET /api/products/:id - Get single product
router.get('/:id', (req, res) => {
    const product = products.find(p => p.id === req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
});

module.exports = router;