require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const inquiryRoutes = require('./routes/inquiryRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Frontend from /public
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/inquiries', inquiryRoutes);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        brand: 'Lumivrai',
        targetEmail: process.env.TARGET_EMAIL || 'lumivraiservices@gmail.com'
    });
});

// Fallback to index.html for any unmatched route
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Lumivrai Full-Stack Server running at http://localhost:${PORT}`);
});