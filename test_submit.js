require('dotenv').config();
const { handler } = require('./netlify/functions/submit');

// Mock environment variables for testing (use dummy values)
process.env.SENDGRID_API_KEY = '';
process.env.SUPERVISOR_EMAIL = 'supervisor@example.com';

const mockEvent = {
    body: JSON.stringify({
        checks: {
            brakes: true,
            hydraulics: false,
            lights: true,
            ppe: true,
            fuel: false,
        },
        signature: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=', // 1x1 transparent PNG
    }),
};

handler(mockEvent, {})
    .then((res) => {
        console.log('Function response:', res);
    })
    .catch((err) => {
        console.error('Error:', err);
    });
