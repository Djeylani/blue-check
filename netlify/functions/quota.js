// netlify/functions/quota.js – Quota tracking and tier management
const fetch = require('node-fetch');

// Simple in-memory store (in production, use a database or KV store)
// For Netlify, you'd use Netlify Blobs or an external service
const quotaStore = {};

const TIERS = {
  free: { submissionsPerDay: 2, monthlyPrice: 0 },
  starter: { submissionsPerDay: 500, monthlyPrice: 9 },
  pro: { submissionsPerDay: 2000, monthlyPrice: 29 },
  enterprise: { submissionsPerDay: Infinity, monthlyPrice: 'custom' },
};

// Get or create team record
function getTeamRecord(teamId) {
  if (!quotaStore[teamId]) {
    quotaStore[teamId] = {
      tier: 'free',
      createdAt: new Date().toISOString(),
      submissions: {},
    };
  }
  return quotaStore[teamId];
}

// Check if team has exceeded quota for today
function checkQuota(teamId) {
  const team = getTeamRecord(teamId);
  const today = new Date().toISOString().slice(0, 10);
  const key = `${today}`;
  const count = team.submissions[key] || 0;
  const limit = TIERS[team.tier].submissionsPerDay;

  return {
    allowed: count < limit,
    current: count,
    limit,
    tier: team.tier,
  };
}

// Increment submission count
function incrementQuota(teamId) {
  const team = getTeamRecord(teamId);
  const today = new Date().toISOString().slice(0, 10);
  const key = `${today}`;
  team.submissions[key] = (team.submissions[key] || 0) + 1;
}

// Upgrade team tier (in production, verify Stripe payment first)
function upgradeTier(teamId, newTier) {
  const team = getTeamRecord(teamId);
  if (TIERS[newTier]) {
    team.tier = newTier;
    return true;
  }
  return false;
}

// Get team usage stats
function getTeamStats(teamId) {
  const team = getTeamRecord(teamId);
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = team.submissions[today] || 0;
  const limit = TIERS[team.tier].submissionsPerDay;

  return {
    teamId,
    tier: team.tier,
    todaySubmissions: todayCount,
    dailyLimit: limit,
    percentUsed: Math.round((todayCount / limit) * 100),
    createdAt: team.createdAt,
  };
}

module.exports = {
  checkQuota,
  incrementQuota,
  upgradeTier,
  getTeamStats,
  getTeamRecord,
  TIERS,
};
