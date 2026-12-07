require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const inquiryRoutes = require('./routes/inquiryRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/inquiries', inquiryRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', brand: 'Lumivrai', targetEmail: process.env.TARGET_EMAIL || 'anujkumarkush9554@gmail.com' });
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Lumivrai Full-Stack Server running at http://localhost:${PORT}`);
});