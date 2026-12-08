const express = require('express');
const fs = require('fs');
const path = require('path');
const { dispatchInquiryEmail, buildMailtoUrl } = require('../services/mailService');

const router = express.Router();
const DATA_FILE = path.join('/tmp', 'inquiries.json');

// Safely persist inquiry record in /tmp (compatible with Vercel read-only filesystem)
function saveInquiryRecord(record) {
    try {
        let existing = [];
        if (fs.existsSync(DATA_FILE)) {
            existing = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        }
        existing.unshift(record);
        fs.writeFileSync(DATA_FILE, JSON.stringify(existing, null, 2), 'utf8');
    } catch (err) {
        console.warn('Skipping local file log on serverless environment:', err.message);
    }
}

// POST /api/inquiries - Validate, persist, send email & return mailto link
router.post('/', async (req, res) => {
    try {
        const { name, email, service, details } = req.body || {};

        if (!name || !email || !service || !details) {
            return res.status(400).json({
                success: false,
                error: 'All fields (name, email, service, details) are required.'
            });
        }

        const cleanPayload = {
            id: `INQ-${Date.now()}`,
            name: String(name).trim(),
            email: String(email).trim(),
            service: String(service).trim(),
            details: String(details).trim(),
            createdAt: new Date().toISOString()
        };

        saveInquiryRecord(cleanPayload);

        const delivery = await dispatchInquiryEmail(cleanPayload);

        return res.status(200).json({
            success: true,
            inquiryId: cleanPayload.id,
            deliveredViaSmtp: delivery.deliveredViaSmtp,
            mailtoUrl: delivery.mailtoUrl,
            message: delivery.message
        });
    } catch (error) {
        console.error('Error processing inquiry:', error);
        const fallbackMailto = buildMailtoUrl({
            name: req.body?.name || 'Client',
            email: req.body?.email || '',
            service: req.body?.service || 'General Inquiry',
            details: req.body?.details || ''
        });

        return res.status(500).json({
            success: false,
            mailtoUrl: fallbackMailto,
            error: 'SMTP delivery failed; use mailtoUrl fallback.'
        });
    }
});

// GET /api/inquiries - View logged inquiries
router.get('/', (req, res) => {
    if (!fs.existsSync(DATA_FILE)) {
        return res.json({ success: true, inquiries: [] });
    }
    const inquiries = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    return res.json({ success: true, inquiries });
});

module.exports = router;