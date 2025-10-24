import React, { useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { api } from '../../services/api';

import {
  Typography,
  Paper,
  Button,
  TextField,
  MenuItem,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tabs,
  Tab,
  InputLabel,
  FormControl,
  Select,
  Chip,
  Box
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Schedule';
import HistoryIcon from '@mui/icons-material/History';
import ErrorIcon from '@mui/icons-material/Error';



const departments = [
  'All',
  'Branch-1', 'Branch-2', 'Branch-3', 'Branch-4', 'Branch-5',
  'Branch-6', 'Branch-7', 'Branch-8', 'Branch-9', 'Branch-10',
  'Marketing', 'Sales', 'HR', 'Accounting', 'Finance', 'Head Office'
];

function FundRequestPage() {
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState(0);
  const [branchFilter, setBranchFilter] = useState('All');
  const [openDialog, setOpenDialog] = useState(false);
  const [approveDialog, setApproveDialog] = useState({ open: false, request: null, note: '' });
  const [newRequest, setNewRequest] = useState({ department: '', amount: '', purpose: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  let userInfo = {};
  if (token) {
    try {
      userInfo = jwtDecode(token);
      console.log('Decoded userInfo:', userInfo);
    } catch {}
  }

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApproveClick = (request) => {
    setApproveDialog({ open: true, request, note: '' });
  };

  const handleApproveSubmit = async () => {
    if (!approveDialog.request) return;
    try {
      const res = await fetch(`/api/fund-requests/${approveDialog.request._id || approveDialog.request.id}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          action: 'approve',
          by: userInfo.role,
          note: approveDialog.note
        })
      });
      const data = await res.json();
      if (data.error) {
        setMessage(data.error);
      } else {
        setMessage('Request approved!');
        setApproveDialog({ open: false, request: null, note: '' });
        fetchRequests();
      }
    } catch (err) {
      setMessage('Error approving request');
    }
  };

  const fetchRequests = async () => {
    try {
      const data = await api.getFundRequests();
      console.log('Fetched fund requests:', data);
      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      setRequests([]);
      console.error('Error fetching requests:', error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage('');
    // Validate required fields
    const newErrors = {};
    if (!newRequest.amount) newErrors.amount = 'Amount is required';
    if (!newRequest.purpose) newErrors.purpose = 'Purpose is required';
    if (!newRequest.department) newErrors.department = 'Department is required';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const payload = {
      department: userInfo.department || newRequest.department,
      amount: newRequest.amount,
      purpose: newRequest.purpose,
      submittedBy: userInfo.username || userInfo.department || 'Unknown'
    };
    fetch('/api/fund-requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setMessage(data.error);
        } else {
          setMessage('Fund request submitted successfully!');
          setOpenDialog(false);
          setNewRequest({ department: userInfo.department || '', amount: '', purpose: '' });
          setErrors({});
          fetchRequests();
        }
      })
      .catch(error => {
        setMessage('Error creating request');
        console.error('Error creating request:', error);
      });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewRequest(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleOpenDialog = () => {
    // Always set department from current user info when opening dialog
    setNewRequest({ department: userInfo.department || '', amount: '', purpose: '' });
    setErrors({});
    setMessage('');
    setOpenDialog(true);
  };

  // Back office roles
  const backOfficeRoles = ['HR', 'Accounting', 'Finance', 'GM', 'CEO'];
  const isBackOffice = backOfficeRoles.includes(userInfo.role);


  // Filter requests by branch/department
  const filterByBranch = (reqs) => {
    if (branchFilter === 'All') return reqs;
    return reqs.filter(r => r.department === branchFilter);
  };

  // For back office: categorize requests
  let pendingMine = [], pendingLower = [], allHistory = [];
  if (isBackOffice) {
    pendingMine = filterByBranch(requests.filter(r => r.currentApprover === userInfo.role && r.status !== 'Approved'));
    // Lower roles are those before the current role in the array
    const lowerRoles = backOfficeRoles.slice(0, backOfficeRoles.indexOf(userInfo.role));
    pendingLower = filterByBranch(requests.filter(r => lowerRoles.includes(r.currentApprover) && r.status !== 'Approved'));
    allHistory = filterByBranch(requests);
  }

  return (
    <div>
      <Grid container justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Grid item>
          <Typography variant="h4">Fund Requests</Typography>
        </Grid>
        <Grid item>
          <Button variant="contained" onClick={handleOpenDialog}>
            New Request
          </Button>
        </Grid>
      </Grid>

      {/* Branch/Department Filter */}
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Filter by Branch/Dept</InputLabel>
          <Select
            value={branchFilter}
            label="Filter by Branch/Dept"
            onChange={e => setBranchFilter(e.target.value)}
          >
            {departments.map(dep => (
              <MenuItem key={dep} value={dep}>{dep}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {isBackOffice && (
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
          <Tab icon={<PendingIcon color="warning" />} label="Pending My Approval" />
          <Tab icon={<HistoryIcon color="info" />} label="Pending Lower Departments" />
          <Tab icon={<CheckCircleIcon color="success" />} label="All History" />
        </Tabs>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Department</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Purpose</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(!isBackOffice && filterByBranch(requests) ||
              (isBackOffice && (
                tab === 0 ? pendingMine :
                tab === 1 ? pendingLower :
                allHistory
              ))
            ).map((request) => {
              const canApprove = request.currentApprover === userInfo.role && request.status !== 'Approved';
              // Status color and icon
              let statusColor = 'default', statusIcon = null;
              if (request.status === 'Approved') {
                statusColor = 'success'; statusIcon = <CheckCircleIcon fontSize="small" color="success" sx={{ mr: 0.5 }} />;
              } else if (request.status.toLowerCase().includes('pending') || request.status.toLowerCase().includes('review')) {
                statusColor = 'warning'; statusIcon = <PendingIcon fontSize="small" color="warning" sx={{ mr: 0.5 }} />;
              } else if (request.status === 'Rejected') {
                statusColor = 'error'; statusIcon = <ErrorIcon fontSize="small" color="error" sx={{ mr: 0.5 }} />;
              } else {
                statusColor = 'info'; statusIcon = <HistoryIcon fontSize="small" color="info" sx={{ mr: 0.5 }} />;
              }
              return (
                <TableRow key={request._id || request.id}>
                  <TableCell>{request.department}</TableCell>
                  <TableCell>
                    <b style={{ color: '#1976d2' }}>${request.amount}</b>
                  </TableCell>
                  <TableCell>{request.purpose}</TableCell>
                  <TableCell>
                    <Chip
                      icon={statusIcon}
                      label={request.status}
                      color={statusColor}
                      variant="outlined"
                      sx={{ fontWeight: 600, fontSize: 14 }}
                    />
                  </TableCell>
                  <TableCell>
                    {canApprove && (
                      <IconButton color="primary" onClick={() => handleApproveClick(request)} title="Approve">
                        <CheckCircleIcon />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Approve Dialog */}
      <Dialog open={approveDialog.open} onClose={() => setApproveDialog({ open: false, request: null, note: '' })}>
        <DialogTitle>Approve Fund Request</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to approve this request?</Typography>
          <TextField
            fullWidth
            label="Approval Note"
            value={approveDialog.note}
            onChange={e => setApproveDialog({ ...approveDialog, note: e.target.value })}
            margin="normal"
            multiline
            rows={2}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApproveDialog({ open: false, request: null, note: '' })}>Cancel</Button>
          <Button onClick={handleApproveSubmit} variant="contained" color="primary">Approve</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>New Fund Request</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              fullWidth
              label="Department"
              name="department"
              value={newRequest.department}
              margin="normal"
              disabled
              error={!!errors.department}
              helperText={errors.department}
            />
            <TextField
              fullWidth
              label="Amount"
              name="amount"
              type="number"
              value={newRequest.amount}
              onChange={handleInputChange}
              margin="normal"
              error={!!errors.amount}
              helperText={errors.amount}
            />
            <TextField
              fullWidth
              label="Purpose"
              name="purpose"
              multiline
              rows={4}
              value={newRequest.purpose}
              onChange={handleInputChange}
              margin="normal"
              error={!!errors.purpose}
              helperText={errors.purpose}
            />
          </DialogContent>
          {message && <Typography color={message.includes('success') ? 'primary' : 'error'} sx={{ mt: 1 }}>{message}</Typography>}
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Submit</Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}

export default FundRequestPage;
