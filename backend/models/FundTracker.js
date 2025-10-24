const mongoose = require('mongoose');

const FundTrackerSchema = new mongoose.Schema({
  department: { type: String, required: true },
  amount: { type: Number, required: true },
  purpose: { type: String },
  approvedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FundTracker', FundTrackerSchema);
