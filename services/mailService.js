const nodemailer = require('nodemailer');

const TARGET_EMAIL = process.env.TARGET_EMAIL || 'lumivraiservices@gmail.com';

/**
 * Builds a properly encoded mailto: URI so browsers and OS mail clients
 * open cleanly with subject, body, and line breaks intact.
 */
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

/**
 * Sends inquiry email via SMTP (Nodemailer) if credentials are configured,
 * and always returns a valid mailtoUrl fallback.
 */
async function dispatchInquiryEmail({ name, email, service, details }) {
    const mailtoUrl = buildMailtoUrl({ name, email, service, details });

    // If SMTP credentials are not yet added in .env, gracefully return mailtoUrl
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

    const htmlContent = `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
            <div style="background-color: #2d3139; color: #ffffff; padding: 24px;">
                <h2 style="margin: 0; font-size: 20px;">New Project Inquiry — Lumivrai</h2>
                <p style="margin: 6px 0 0; color: #fdd835; font-size: 13px;">${service}</p>
            </div>
            <div style="padding: 24px; background-color: #ffffff; color: #2d3139;">
                <p><strong>Client Name:</strong> ${name}</p>
                <p><strong>Client Email:</strong> <a href="mailto:${email}">${email}</a></p>
                <p><strong>Service Requested:</strong> ${service}</p>
                <hr style="border: none; border-top: 1px solid #eae8e3; margin: 18px 0;" />
                <p style="margin-bottom: 8px;"><strong>Project Details:</strong></p>
                <div style="background-color: #eae8e3; padding: 14px; border-radius: 8px; white-space: pre-wrap;">${details}</div>
            </div>
        </div>
    `;

    await transporter.sendMail({
        from: `"Lumivrai Website" <${process.env.SMTP_USER}>`,
        to: TARGET_EMAIL,
        replyTo: email,
        subject: `New Lumivrai Inquiry: ${service} (${name})`,
        text: `Name: ${name}\nEmail: ${email}\nService: ${service}\n\nDetails:\n${details}`,
        html: htmlContent
    });

    return {
        deliveredViaSmtp: true,
        mailtoUrl,
        message: `Email successfully delivered to ${TARGET_EMAIL}`
    };
}

module.exports = {
    buildMailtoUrl,
    dispatchInquiryEmail
};