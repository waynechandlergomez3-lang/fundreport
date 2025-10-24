const express = require('express');
const router = express.Router();
const controller = require('./incidentReportController');

router.post('/', controller.createIncident);
router.get('/', controller.getAll);
router.post('/:id/action', controller.updateIncident);

module.exports = router;
