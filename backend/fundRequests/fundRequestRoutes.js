const express = require('express');
const router = express.Router();
const controller = require('./fundRequestController');
const auth = require('../middlewares/auth');

router.post('/', auth, controller.createFundRequest);
router.get('/', auth, controller.getAll);
router.post('/:id/action', auth, controller.updateStatus);

module.exports = router;
