import React, { useState, useEffect } from 'react';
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
  DialogActions
} from '@mui/material';

const departments = ['Marketing', 'Sales', 'Branch', 'HR', 'Accounting', 'Finance', 'Head Office'];
const categories = [
  'HR Policy',
  'Personnel Issue',
  'Workplace Accident',
  'Financial Irregularity',
  'System Issue',
  'Other'
];
const severityLevels = ['low', 'medium', 'high'];

function IncidentReportPage() {
  const [incidents, setIncidents] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [newIncident, setNewIncident] = useState({
    department: '',
    category: '',
    description: '',
    severity: 'low'
  });

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = () => {
    fetch('/api/incident-reports')
      .then(res => res.json())
      .then(data => setIncidents(data))
      .catch(error => console.error('Error fetching incidents:', error));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch('/api/incident-reports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newIncident)
    })
      .then(res => res.json())
      .then(() => {
        setOpenDialog(false);
        setNewIncident({ department: '', category: '', description: '', severity: 'low' });
        fetchIncidents();
      })
      .catch(error => console.error('Error creating incident:', error));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewIncident(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div>
      <Grid container justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Grid item>
          <Typography variant="h4">Incident Reports</Typography>
        </Grid>
        <Grid item>
          <Button variant="contained" onClick={() => setOpenDialog(true)}>
            Report Incident
          </Button>
        </Grid>
      </Grid>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Department</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Severity</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned To</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {incidents.map((incident) => (
              <TableRow key={incident.id}>
                <TableCell>{incident.department}</TableCell>
                <TableCell>{incident.category}</TableCell>
                <TableCell>{incident.description}</TableCell>
                <TableCell>{incident.severity}</TableCell>
                <TableCell>{incident.status}</TableCell>
                <TableCell>{incident.assignedTo || 'Unassigned'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Report Incident</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              select
              fullWidth
              label="Department"
              name="department"
              value={newIncident.department}
              onChange={handleInputChange}
              margin="normal"
            >
              {departments.map((dept) => (
                <MenuItem key={dept} value={dept}>
                  {dept}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              fullWidth
              label="Category"
              name="category"
              value={newIncident.category}
              onChange={handleInputChange}
              margin="normal"
            >
              {categories.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              fullWidth
              label="Severity"
              name="severity"
              value={newIncident.severity}
              onChange={handleInputChange}
              margin="normal"
            >
              {severityLevels.map((level) => (
                <MenuItem key={level} value={level}>
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              label="Description"
              name="description"
              multiline
              rows={4}
              value={newIncident.description}
              onChange={handleInputChange}
              margin="normal"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Submit</Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}

export default IncidentReportPage;
