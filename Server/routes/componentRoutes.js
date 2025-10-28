const express = require('express');
const router = express.Router();
const { getComponents, getComponentsV2 } = require('../controllers/componentController');



// GET /api/components/v2
router.get('/v2', getComponentsV2);

module.exports = router;
