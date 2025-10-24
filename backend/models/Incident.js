const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema({
  department: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  severity: { type: String, default: 'low' },
  status: { type: String, default: 'Open' },
  reviewType: { type: String },
  assignedTo: { type: String },
  history: [
    {
      step: String,
      by: String,
      details: String,
      at: Date
    }
  ]
});

module.exports = mongoose.model('Incident', IncidentSchema);
