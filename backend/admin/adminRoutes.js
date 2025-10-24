const express = require('express');
const router = express.Router();
const controller = require('./analyticController');

router.get('/dashboard', controller.getAnalytics);

module.exports = router;
