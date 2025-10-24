const mongoose = require('mongoose');

const FundRequestSchema = new mongoose.Schema({
  department: { type: String, required: true },
  amount: { type: Number, required: true },
  purpose: { type: String, required: true },
  status: { type: String, required: true },
  currentApprover: { type: String, required: true },
  submittedBy: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
  history: [{
    step: String,
    by: String,
    at: Date,
    note: String
  }],
  isHeadOffice: { type: Boolean, default: false }
});

module.exports = mongoose.model('FundRequest', FundRequestSchema);
