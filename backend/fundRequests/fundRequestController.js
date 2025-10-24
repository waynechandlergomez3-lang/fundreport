
const FundRequest = require('../models/FundRequest');
const validDepartments = [
  'Branch-1', 'Branch-2', 'Branch-3', 'Branch-4', 'Branch-5',
  'Branch-6', 'Branch-7', 'Branch-8', 'Branch-9', 'Branch-10',
  'Marketing', 'Sales', 'HR', 'Accounting', 'Finance', 'Head Office'
];

async function createFundRequest(req, res) {
  try {
    const { department, amount, purpose, submittedBy } = req.body;
    if (!department || !amount || !purpose) {
      return res.status(400).json({ error: 'department, amount and purpose are required' });
    }
    if (!validDepartments.includes(department)) {
      return res.status(400).json({ error: 'invalid department' });
    }
    const isHeadOffice = department === 'Head Office';
    const initialStatus = isHeadOffice ? 'In Accounting Review' : 'In HR Review';
    const request = new FundRequest({
      department,
      amount: parseFloat(amount),
      purpose,
      status: initialStatus,
      currentApprover: isHeadOffice ? 'Accounting' : 'HR',
      submittedBy: submittedBy || department,
      submittedAt: new Date(),
      history: [{
        step: 'Submitted',
        by: submittedBy || department,
        at: new Date(),
        note: 'Initial submission'
      }],
      isHeadOffice
    });
    await request.save();
    return res.status(201).json(request);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function getAll(req, res) {
  try {
    console.log('getAll fund requests: req.user:', req.user);
    const { department, role } = req.user || {};
    let requests = [];
    // Back office roles
    const backOfficeRoles = ['HR', 'Accounting', 'Finance', 'GM', 'CEO'];
    if (backOfficeRoles.includes(role)) {
      // See requests currently pending their approval
      const pending = await FundRequest.find({ currentApprover: role });
      // See requests currently pending approval at lower levels
      const lowerRoles = backOfficeRoles.slice(0, backOfficeRoles.indexOf(role));
      const lowerPending = lowerRoles.length > 0
        ? await FundRequest.find({ currentApprover: { $in: lowerRoles } })
        : [];
      // See all previous requests (history)
      const allHistory = await FundRequest.find({});
      // Merge and deduplicate by _id
      const all = [...pending, ...lowerPending, ...allHistory];
      const unique = Object.values(all.reduce((acc, req) => {
        acc[req._id] = req;
        return acc;
      }, {}));
      requests = unique;
      console.log(`Back office (${role}) sees ${requests.length} requests (pending, lower, all history)`);
    } else if (department) {
      requests = await FundRequest.find({ department });
      console.log('Querying FundRequest.find({ department }):', department, 'Results:', requests.length);
    } else {
      requests = await FundRequest.find();
      console.log('Querying FundRequest.find() (no department/role) Results:', requests.length);
    }
    res.json(requests);
  } catch (err) {
    console.error('Error in getAll fund requests:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function updateStatus(req, res) {
  try {
    const { id } = req.params;
    const { action, by, note } = req.body;
    const r = await FundRequest.findById(id);
    if (!r) return res.status(404).json({ error: 'not found' });
    const now = new Date();
    if (by !== r.currentApprover) {
      return res.status(400).json({ error: `This request is pending ${r.currentApprover}'s approval` });
    }
    if (action === 'reject') {
      r.history.push({ step: 'Rejected', by, note, at: now });
      r.status = 'Rejected';
      await r.save();
      return res.json(r);
    }
    if (action !== 'approve') {
      return res.status(400).json({ error: 'Invalid action. Use approve or reject' });
    }
    if (r.isHeadOffice) {
      if (r.currentApprover === 'Accounting') {
        r.history.push({ step: 'Accounting Approved', by: by || 'Accounting', note, at: now });
        r.status = 'In Finance Review';
        r.currentApprover = 'Finance';
      } else if (r.currentApprover === 'Finance') {
  r.history.push({ step: 'Finance Approved', by: by || 'Finance', note, at: now });
  r.status = 'Approved';
  await addToFundTracker(r);
      }
    } else {
      if (r.currentApprover === 'HR') {
        r.history.push({ step: 'HR Approved', by: by || 'HR', note, at: now });
        r.status = 'In Accounting Review';
        r.currentApprover = 'Accounting';
      } else if (r.currentApprover === 'Accounting') {
        r.history.push({ step: 'Accounting Approved', by: by || 'Accounting', note, at: now });
        r.status = 'In Finance Review';
        r.currentApprover = 'Finance';
      } else if (r.currentApprover === 'Finance') {
        r.history.push({ step: 'Finance Approved', by: by || 'Finance', note, at: now });
        r.status = 'Pending GM Approval';
        r.currentApprover = 'GM';
      } else if (r.currentApprover === 'GM') {
  r.history.push({ step: 'GM Approved', by: by || 'GM', note, at: now });
  r.status = 'Approved';
  await addToFundTracker(r);
      }
    }
    await r.save();
    res.json(r);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
}


// Add to FundTracker when a request is approved
const FundTracker = require('../models/FundTracker');
async function addToFundTracker(request) {
  try {
    // Only add if not already present (by department, amount, and purpose)
    const exists = await FundTracker.findOne({
      department: request.department,
      amount: request.amount,
      purpose: request.purpose
    });
    if (!exists) {
      await FundTracker.create({
        department: request.department,
        amount: request.amount,
        purpose: request.purpose,
        approvedAt: new Date()
      });
      console.log('[FundTracker] Added:', request.department, request.amount, request.purpose);
    }
  } catch (err) {
    console.error('[FundTracker] Error adding:', err);
  }
}

module.exports = {
  createFundRequest,
  getAll,
  updateStatus
};