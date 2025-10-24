import React, { useState, useEffect } from 'react';
import {
  Typography,
  Paper,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Tabs,
  Tab,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  AssignmentTurnedIn as ApprovedIcon,
  Pending as PendingIcon,
  Cancel as RejectedIcon,
  TrendingUp as SpendingIcon,
  Warning as IncidentIcon,
  Person as AssigneeIcon
} from '@mui/icons-material';

function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedIncident, setSelectedIncident] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = () => {
    fetch('/api/admin/dashboard')
      .then(res => res.json())
      .then(data => setDashboardData(data))
      .catch(error => console.error('Error fetching dashboard data:', error));
  };

  if (!dashboardData) return <LinearProgress />;

  const renderStatusIcon = (status) => {
    if (status.toLowerCase().includes('approved')) return <ApprovedIcon color="success" />;
    if (status.toLowerCase().includes('rejected')) return <RejectedIcon color="error" />;
    return <PendingIcon color="warning" />;
  };

  const renderSummaryCards = () => (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Total Fund Requests
            </Typography>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="h4">
                {dashboardData.fundRequests.requests.length}
              </Typography>
              <SpendingIcon fontSize="large" color="primary" />
            </Box>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Active Incidents
            </Typography>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="h4">
                {dashboardData.incidents.all.filter(i => i.status !== 'Closed').length}
              </Typography>
              <IncidentIcon fontSize="large" color="error" />
            </Box>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Total Spending
            </Typography>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="h4">
                ${Object.values(dashboardData.fundRequests.spending)
                  .reduce((sum, dept) => sum + dept.total, 0)
                  .toLocaleString()}
              </Typography>
              <AssignmentTurnedIn fontSize="large" color="success" />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderTabs = () => (
    <>
      <Tabs value={selectedTab} onChange={(e, newValue) => setSelectedTab(newValue)} sx={{ mb: 2 }}>
        <Tab label="Fund Requests" />
        <Tab label="Incident Reports" />
        <Tab label="Department Spending" />
      </Tabs>

      {selectedTab === 0 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Department</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Purpose</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Current Approver</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {dashboardData.fundRequests.requests.map((request) => (
                <TableRow key={request.id} hover>
                  <TableCell>{request.department}</TableCell>
                  <TableCell>${request.amount.toLocaleString()}</TableCell>
                  <TableCell>{request.purpose}</TableCell>
                  <TableCell>
                    <Chip
                      icon={renderStatusIcon(request.status)}
                      label={request.status}
                      color={
                        request.status === 'Approved'
                          ? 'success'
                          : request.status === 'Rejected'
                          ? 'error'
                          : 'warning'
                      }
                    />
                  </TableCell>
                  <TableCell>{request.currentApprover || 'N/A'}</TableCell>
                  <TableCell>
                    <Button size="small" onClick={() => setSelectedRequest(request)}>
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {selectedTab === 1 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Department</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Severity</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Assigned To</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {dashboardData.incidents.all.map((incident) => (
                <TableRow key={incident.id} hover>
                  <TableCell>{incident.department}</TableCell>
                  <TableCell>{incident.category}</TableCell>
                  <TableCell>
                    <Chip
                      label={incident.severity}
                      color={
                        incident.severity === 'high'
                          ? 'error'
                          : incident.severity === 'medium'
                          ? 'warning'
                          : 'success'
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={<AssigneeIcon />}
                      label={incident.status}
                      color={
                        incident.status === 'Closed'
                          ? 'success'
                          : incident.status.includes('Escalated')
                          ? 'error'
                          : 'warning'
                      }
                    />
                  </TableCell>
                  <TableCell>{incident.assignedTo || 'Unassigned'}</TableCell>
                  <TableCell>
                    <Button size="small" onClick={() => setSelectedIncident(incident)}>
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {selectedTab === 2 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Department</TableCell>
                <TableCell align="right">Total Spent</TableCell>
                <TableCell align="right">Number of Requests</TableCell>
                <TableCell align="right">Average Request Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(dashboardData.fundRequests.spending).map(([dept, data]) => (
                <TableRow key={dept}>
                  <TableCell>{dept}</TableCell>
                  <TableCell align="right">${data.total.toLocaleString()}</TableCell>
                  <TableCell align="right">{data.requests}</TableCell>
                  <TableCell align="right">
                    ${Math.round(data.total / data.requests).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </>
  );

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
      </Typography>

      {renderSummaryCards()}
      {renderTabs()}

      {/* Fund Request Details Dialog */}
      <Dialog open={!!selectedRequest} onClose={() => setSelectedRequest(null)} maxWidth="md" fullWidth>
        <DialogTitle>Fund Request Details</DialogTitle>
        {selectedRequest && (
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Department</Typography>
                <Typography gutterBottom>{selectedRequest.department}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Amount</Typography>
                <Typography gutterBottom>${selectedRequest.amount.toLocaleString()}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2">Purpose</Typography>
                <Typography gutterBottom>{selectedRequest.purpose}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2">Approval History</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Step</TableCell>
                        <TableCell>By</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Notes</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedRequest.history.map((step, index) => (
                        <TableRow key={index}>
                          <TableCell>{step.step}</TableCell>
                          <TableCell>{step.by}</TableCell>
                          <TableCell>{new Date(step.at).toLocaleDateString()}</TableCell>
                          <TableCell>{step.note || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>
            </Grid>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setSelectedRequest(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Incident Details Dialog */}
      <Dialog open={!!selectedIncident} onClose={() => setSelectedIncident(null)} maxWidth="md" fullWidth>
        <DialogTitle>Incident Report Details</DialogTitle>
        {selectedIncident && (
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Department</Typography>
                <Typography gutterBottom>{selectedIncident.department}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Category</Typography>
                <Typography gutterBottom>{selectedIncident.category}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2">Description</Typography>
                <Typography gutterBottom>{selectedIncident.description}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Severity</Typography>
                <Chip
                  label={selectedIncident.severity}
                  color={
                    selectedIncident.severity === 'high'
                      ? 'error'
                      : selectedIncident.severity === 'medium'
                      ? 'warning'
                      : 'success'
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Assigned To</Typography>
                <Typography gutterBottom>{selectedIncident.assignedTo || 'Unassigned'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2">History</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Step</TableCell>
                        <TableCell>By</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Details</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedIncident.history.map((step, index) => (
                        <TableRow key={index}>
                          <TableCell>{step.step}</TableCell>
                          <TableCell>{step.by}</TableCell>
                          <TableCell>{new Date(step.at).toLocaleDateString()}</TableCell>
                          <TableCell>{step.details || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>
            </Grid>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setSelectedIncident(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default AdminDashboard;