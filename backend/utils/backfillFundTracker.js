// Run this script with: node utils/backfillFundTracker.js
const mongoose = require('mongoose');
const FundRequest = require('../models/FundRequest');
const FundTracker = require('../models/FundTracker');
const db = require('../models/db');

async function backfill() {
  try {
    const approved = await FundRequest.find({ status: 'Approved' });
    console.log('Approved requests:', approved.length);
    for (const req of approved) {
      const exists = await FundTracker.findOne({
        department: req.department,
        amount: req.amount,
        purpose: req.purpose
      });
      if (!exists) {
        await FundTracker.create({
          department: req.department,
          amount: req.amount,
          purpose: req.purpose,
          approvedAt: req.history?.find(h => h.step.includes('Approved'))?.at || new Date()
        });
        console.log('Added to FundTracker:', req.department, req.amount, req.purpose);
      }
    }
    console.log('Backfill complete.');
    process.exit(0);
  } catch (err) {
    console.error('Backfill error:', err);
    process.exit(1);
  }
}

backfill();
