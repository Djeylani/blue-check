// netlify/functions/upgrade.js – Handle tier upgrades (Stripe webhook integration)
const { upgradeTier, getTeamRecord } = require('./quota');

exports.handler = async function (event, context) {
  try {
    if (event.httpMethod === 'POST') {
      const { teamId, tier, stripeSessionId } = JSON.parse(event.body);

      // In production: verify Stripe payment via stripeSessionId
      // For now, we'll trust the client (add proper verification in production)
      if (!teamId || !tier) {
        return {
          statusCode: 400,
          body: JSON.stringify({ message: 'Missing teamId or tier' }),
        };
      }

      const success = upgradeTier(teamId, tier);
      if (success) {
        return {
          statusCode: 200,
          body: JSON.stringify({ message: `Upgraded to ${tier}`, teamId, tier }),
        };
      } else {
        return {
          statusCode: 400,
          body: JSON.stringify({ message: 'Invalid tier' }),
        };
      }
    }

    return {
      statusCode: 405,
      body: JSON.stringify({ message: 'Method not allowed' }),
    };
  } catch (err) {
    console.error('Upgrade error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Upgrade failed', error: err.message }),
    };
  }
};
