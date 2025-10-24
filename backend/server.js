const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
require('./models/db'); // Initialize MongoDB connection
const fundRequestRoutes = require('./fundRequests/fundRequestRoutes');
const incidentReportRoutes = require('./incidentReports/incidentReportRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Debug middleware with more logging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    if (Object.keys(req.body || {}).length > 0) {
        console.log('Body:', req.body);
    }
    res.on('finish', () => {
        console.log(`[${new Date().toISOString()}] Response status: ${res.statusCode} for ${req.method} ${req.url}`);
    });
    next();
});

// Middleware
app.use(cors());
app.use(express.json());

// Mount route modules
app.use('/api/fund-requests', fundRequestRoutes);
app.use('/api/incidents', incidentReportRoutes);
app.use('/api/auth', authRoutes);

// Helper function to read JSON files
const readJsonFile = async (filename) => {
    try {
        const data = await fs.readFile(path.join(__dirname, 'data', filename));
        return JSON.parse(data);
    } catch (error) {
        console.error(`Error reading ${filename}:`, error);
        throw error;
    }
};


// Admin Dashboard Data (MongoDB)
const { getAnalytics } = require('./admin/analyticController');
app.get('/api/admin/dashboard', getAnalytics);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});