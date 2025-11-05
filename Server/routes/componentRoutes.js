const express = require('express');
const router = express.Router();
const { getComponents, getComponentsV2, getComponentsV3 } = require('../controllers/componentController');

// GET /api/components
router.get('/', getComponents);

// GET /api/components/v2
router.get('/v2', getComponentsV2);

// GET /api/components/v3
router.get('/v3', getComponentsV3);

module.exports = router;
