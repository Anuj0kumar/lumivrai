const nodemailer = require('nodemailer');

const TARGET_EMAIL = process.env.TARGET_EMAIL || 'anujkumarkush9554@gmail.com';

function buildMailtoUrl({ name, email, service, details }) {
    const subject = `New Lumivrai Inquiry: ${service} (${name})`;
    const body = [
        `Client Name: ${name}`,
        `Client Email: ${email}`,
        `Requested Service: ${service}`,
        ``,
        `Project Details:`,
        `${details}`
    ].join('\r\n');

    return `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

async function dispatchInquiryEmail({ name, email, service, details }) {
    const mailtoUrl = buildMailtoUrl({ name, email, service, details });

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS || process.env.SMTP_PASS === 'your_16_char_gmail_app_password') {
        return {
            deliveredViaSmtp: false,
            mailtoUrl,
            message: 'SMTP credentials not configured in .env; returning ready-to-open mailto link.'
        };
    }

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 465,
        secure: true,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    await transporter.sendMail({
        from: `"Lumivrai Website" <${process.env.SMTP_USER}>`,
        to: TARGET_EMAIL,
        replyTo: email,
        subject: `New Lumivrai Inquiry: ${service} (${name})`,
        text: `Name: ${name}\nEmail: ${email}\nService: ${service}\n\nDetails:\n${details}`
    });

    return {
        deliveredViaSmtp: true,
        mailtoUrl,
        message: `Email successfully delivered to ${TARGET_EMAIL}`
    };
}

module.exports = { buildMailtoUrl, dispatchInquiryEmail };