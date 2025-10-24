# FundIncidentSystem Backend

Simple Express API to demo Fund Request and Incident Report workflows.

Endpoints:
- POST /api/fund-requests  -> create fund request
- GET /api/fund-requests   -> list fund requests
- POST /api/fund-requests/:id/action -> perform approval action
- POST /api/incident-reports -> create incident
- GET /api/incident-reports -> list incidents
- POST /api/incident-reports/:id/action -> update incident
- GET /api/admin/dashboard -> admin overview
