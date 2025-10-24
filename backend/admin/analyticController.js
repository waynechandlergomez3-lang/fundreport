const FundRequest = require('../models/FundRequest');
let FundTracker, Incident;
try {
  FundTracker = require('../models/FundTracker');
} catch (e) {
  FundTracker = null;
}
try {
  Incident = require('../models/Incident');
} catch (e) {
  Incident = null;
}


// New async getAnalytics function (MongoDB) with logging
async function getAnalytics(req, res) {
  console.log('[Analytics] Incoming request:', req.method, req.originalUrl);
  try {
    // Fetch from MongoDB
    console.log('[Analytics] Fetching fund requests...');
    const fundRequests = await FundRequest.find({}).lean();
    console.log(`[Analytics] Fund requests fetched: ${fundRequests.length}`);
    let fundTracker = [];
    let incidents = [];
    if (FundTracker) {
      console.log('[Analytics] Fetching fund tracker...');
      fundTracker = await FundTracker.find({}).lean();
      console.log(`[Analytics] Fund tracker records: ${fundTracker.length}`);
    }
    if (Incident) {
      console.log('[Analytics] Fetching incidents...');
      incidents = await Incident.find({}).lean();
      console.log(`[Analytics] Incidents fetched: ${incidents.length}`);
    }

    // Fund request summaries
    const fundRequestsByStatus = fundRequests.reduce((acc, req) => {
      acc[req.status] = (acc[req.status] || 0) + 1;
      return acc;
    }, {});

    const spendingByDivision = fundTracker.reduce((acc, cur) => {
      acc[cur.department] = {
        total: (acc[cur.department]?.total || 0) + Number(cur.amount || 0),
        requests: (acc[cur.department]?.requests || 0) + 1
      };
      return acc;
    }, {});

    // Incident report summaries
    const incidentsByStatus = incidents.reduce((acc, inc) => {
      acc[inc.status] = (acc[inc.status] || 0) + 1;
      return acc;
    }, {});

    const incidentsByResponsible = incidents.reduce((acc, inc) => {
      acc[inc.assignedTo || 'Unassigned'] = (acc[inc.assignedTo || 'Unassigned'] || 0) + 1;
      return acc;
    }, {});

    const incidentsByType = incidents.reduce((acc, inc) => {
      acc[inc.category] = (acc[inc.category] || 0) + 1;
      return acc;
    }, {});

    const response = {
      fundRequests: {
        requests: fundRequests,
        summary: fundRequestsByStatus,
        spending: spendingByDivision
      },
      incidents: {
        all: incidents,
        byStatus: incidentsByStatus,
        byResponsible: incidentsByResponsible,
        byType: incidentsByType
      }
    };
    console.log('[Analytics] Sending response:', JSON.stringify(response, null, 2));
    res.json(response);
  } catch (err) {
    console.error('[Analytics] Error:', err);
    res.status(500).json({ error: 'Failed to load analytics data' });
  }
}

module.exports = { getAnalytics };
