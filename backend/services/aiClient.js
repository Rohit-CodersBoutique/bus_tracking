// backend/services/aiClient.js (CommonJS)
const axios = require('axios');

const AI_BASE_URL = process.env.AI_BASE_URL || 'http://127.0.0.1:5002';
const AI_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 4000);

async function predictETA(payload) {
  const res = await axios.post(`${AI_BASE_URL}/predict_eta`, payload, {
    timeout: AI_TIMEOUT_MS,
    headers: { 'Content-Type': 'application/json' }
  });
  return res.data;
}

async function anomaly(payload) {
  const res = await axios.post(`${AI_BASE_URL}/predict_anomaly`, payload, {
    timeout: AI_TIMEOUT_MS,
    headers: { 'Content-Type': 'application/json' }
  });
  return res.data;
}

async function inferAll(payload) {
  const res = await axios.post(`${AI_BASE_URL}/infer`, payload, {
    timeout: AI_TIMEOUT_MS,
    headers: { 'Content-Type': 'application/json' }
  });
  return res.data;
}

// Export both individual functions and a grouped aiClient object
module.exports = {
  predictETA,
  anomaly,
  inferAll,
  aiClient: { predictETA, anomaly, inferAll }
};
