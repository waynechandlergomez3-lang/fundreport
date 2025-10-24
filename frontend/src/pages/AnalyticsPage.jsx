
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Box, Divider, Stack } from '@mui/material';

function AnalyticsPage() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getAnalyticsData()
      .then(data => setDashboard(data))
      .catch(err => setError('Failed to load analytics'));
  }, []);

  if (error) return <Typography color="error">{error}</Typography>;
  if (!dashboard) return <Typography>Loading...</Typography>;

  const spending = dashboard.fundRequests?.spending || {};
  const summary = dashboard.fundRequests?.summary || {};
  const requests = dashboard.fundRequests?.requests || [];
  const incidents = dashboard.incidents || {};

  // Top 5 spending branches
  const topSpending = Object.entries(spending)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 5);

  // Recent approved requests
  const recentApproved = requests
    .filter(r => r.status === 'Approved')
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    .slice(0, 5);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Analytics & Branch Expenses</Typography>

      {/* Spending by Branch */}
      <Paper sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ p: 2 }}>Spending by Branch</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Branch/Department</TableCell>
                <TableCell>Total Spent</TableCell>
                <TableCell>Requests</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(spending).map(([dept, info]) => (
                <TableRow key={dept}>
                  <TableCell>{dept}</TableCell>
                  <TableCell>${info.total}</TableCell>
                  <TableCell>{info.requests}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Top Spending Branches */}
      <Paper sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ p: 2 }}>Top 5 Spending Branches</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Branch/Department</TableCell>
                <TableCell>Total Spent</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {topSpending.map(([dept, info]) => (
                <TableRow key={dept}>
                  <TableCell>{dept}</TableCell>
                  <TableCell>${info.total}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Fund Request Status Summary */}
      <Paper sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ p: 2 }}>Fund Request Status Summary</Typography>
        <Stack direction="row" spacing={4} sx={{ p: 2 }}>
          {Object.entries(summary).map(([status, count]) => (
            <Box key={status}>
              <Typography variant="subtitle1">{status}</Typography>
              <Typography variant="h6">{count}</Typography>
            </Box>
          ))}
        </Stack>
      </Paper>

      {/* Recent Approved Requests */}
      <Paper sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ p: 2 }}>Recent Approved Requests</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Department</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Purpose</TableCell>
                <TableCell>Approved At</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {recentApproved.map(req => (
                <TableRow key={req._id}>
                  <TableCell>{req.department}</TableCell>
                  <TableCell>${req.amount}</TableCell>
                  <TableCell>{req.purpose}</TableCell>
                  <TableCell>
                    {req.history?.find(h => h.step.includes('Approved'))?.at
                      ? new Date(req.history.find(h => h.step.includes('Approved')).at).toLocaleString()
                      : ''}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Incident Analytics */}
      <Paper sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ p: 2 }}>Incident Analytics</Typography>
        <Stack direction="row" spacing={4} sx={{ p: 2 }}>
          <Box>
            <Typography variant="subtitle1">By Status</Typography>
            {Object.entries(incidents.byStatus || {}).map(([status, count]) => (
              <Typography key={status}>{status}: {count}</Typography>
            ))}
          </Box>
          <Box>
            <Typography variant="subtitle1">By Responsible</Typography>
            {Object.entries(incidents.byResponsible || {}).map(([person, count]) => (
              <Typography key={person}>{person}: {count}</Typography>
            ))}
          </Box>
          <Box>
            <Typography variant="subtitle1">By Type</Typography>
            {Object.entries(incidents.byType || {}).map(([type, count]) => (
              <Typography key={type}>{type}: {count}</Typography>
            ))}
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}

export default AnalyticsPage;
