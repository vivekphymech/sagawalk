const express = require('express');
const router = express.Router();
const { getComponents } = require('../controllers/componentController');

// GET /api/components
router.get('/', getComponents);

module.exports = router;
