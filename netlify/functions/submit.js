// netlify/functions/submit.js – Serverless function to generate PDF and email it
const { PDFDocument, rgb } = require('pdf-lib');
const fetch = require('node-fetch');
const { checkQuota, incrementQuota } = require('./quota');

exports.handler = async function (event, context) {
    try {
        const data = JSON.parse(event.body);
        const { checks, signature, teamId } = data;

        // Check quota
        const quota = checkQuota(teamId || 'default');
        if (!quota.allowed) {
            return {
                statusCode: 429,
                body: JSON.stringify({
                    message: 'Daily quota exceeded',
                    current: quota.current,
                    limit: quota.limit,
                    tier: quota.tier,
                }),
            };
        }

        incrementQuota(teamId || 'default');

        // Create PDF
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([400, 600]);
        const { width, height } = page.getSize();
        const fontSize = 12;
        let y = height - 50;
        page.drawText('Blue‑Collar Safety Checklist', { x: 30, y, size: 16, color: rgb(0, 0, 0) });
        y -= 30;
        for (const [key, value] of Object.entries(checks)) {
            page.drawText(`${key}: ${value ? '✓' : '✗'}`, { x: 30, y, size: fontSize, color: rgb(0, 0, 0) });
            y -= 20;
        }
        // Add signature image
        const sigImage = await pdfDoc.embedPng(signature);
        const sigDims = sigImage.scale(0.5);
        page.drawImage(sigImage, { x: 30, y: y - sigDims.height, width: sigDims.width, height: sigDims.height });
        const pdfBytes = await pdfDoc.save();

        // Send email via SendGrid if API key is set
        let emailResponse;
        if (!process.env.SENDGRID_API_KEY) {
            console.warn('SENDGRID_API_KEY not set; skipping email send.');
            emailResponse = { ok: true };
        } else {
            emailResponse = await fetch('https://api.sendgrid.com/v3/mail/send', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    personalizations: [{ to: [{ email: process.env.SUPERVISOR_EMAIL }] }],
                    from: { email: 'no-reply@blue-collar-tracker.com' },
                    subject: 'Daily Safety Checklist',
                    content: [{ type: 'text/plain', value: 'Please find the attached safety checklist PDF.' }],
                    attachments: [{
                        content: Buffer.from(pdfBytes).toString('base64'),
                        filename: 'safety-check.pdf',
                        type: 'application/pdf',
                        disposition: 'attachment',
                    }],
                }),
            });
        }

        if (!emailResponse.ok) {
            const errText = await emailResponse.text();
            return { statusCode: 500, body: JSON.stringify({ message: 'Email send failed', details: errText }) };
        }

        return { statusCode: 200, body: JSON.stringify({ message: 'Submitted successfully' }) };
    } catch (err) {
        console.error('Function error:', err);
        return { statusCode: 500, body: JSON.stringify({ message: 'Server error', error: err.message }) };
    }
};
