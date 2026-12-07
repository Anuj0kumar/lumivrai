const express = require('express');
const fs = require('fs');
const path = require('path');
const { dispatchInquiryEmail, buildMailtoUrl } = require('../services/mailService');

const router = express.Router();
const DATA_FILE = path.join(__dirname, '..', 'data', 'inquiries.json');

function saveInquiryRecord(record) {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    let existing = [];
    if (fs.existsSync(DATA_FILE)) {
        try { existing = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch (_) { existing = []; }
    }
    existing.unshift(record);
    fs.writeFileSync(DATA_FILE, JSON.stringify(existing, null, 2), 'utf8');
}

router.post('/', async (req, res) => {
    try {
        const { name, email, service, details } = req.body || {};
        if (!name || !email || !service || !details) {
            return res.status(400).json({ success: false, error: 'All fields are required.' });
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
        const fallbackMailto = buildMailtoUrl({
            name: req.body?.name || 'Client',
            email: req.body?.email || '',
            service: req.body?.service || 'General Inquiry',
            details: req.body?.details || ''
        });
        return res.status(500).json({ success: false, mailtoUrl: fallbackMailto, error: 'SMTP failed; use mailtoUrl fallback.' });
    }
});

router.get('/', (req, res) => {
    if (!fs.existsSync(DATA_FILE)) return res.json({ success: true, inquiries: [] });
    return res.json({ success: true, inquiries: JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) });
});

module.exports = router;