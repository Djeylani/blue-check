// netlify/functions/stats.js – Get team usage statistics
const { getTeamStats } = require('./quota');

exports.handler = async function (event, context) {
  try {
    const teamId = event.queryStringParameters?.teamId || 'default';
    const stats = getTeamStats(teamId);

    return {
      statusCode: 200,
      body: JSON.stringify(stats),
    };
  } catch (err) {
    console.error('Stats error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Error fetching stats', error: err.message }),
    };
  }
};
