import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

function Navigation() {
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Fund & Incident Management
        </Typography>
        <Box>
          <Button color="inherit" component={RouterLink} to="/">
            Fund Requests
          </Button>
          <Button color="inherit" component={RouterLink} to="/incidents">
            Incidents
          </Button>
          <Button color="inherit" component={RouterLink} to="/admin">
            Admin
          </Button>
          <Button color="inherit" component={RouterLink} to="/analytics">
            Analytics
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Navigation;
