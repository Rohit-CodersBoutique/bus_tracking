// backend/services/aiClient.js
const axios = require('axios');

const AI_BASE_URL = process.env.AI_BASE_URL || 'http://127.0.0.1:5002';
const AI_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 4000);

async function postJSON(endpoint, payload) {
  const res = await axios.post(`${AI_BASE_URL}${endpoint}`, payload, {
    timeout: AI_TIMEOUT_MS,
    headers: { 'Content-Type': 'application/json' }
  });
  return res.data;
}

async function predictETA(payload) {
  return await postJSON('/predict_eta', payload);
}

async function anomaly(payload) {
  return await postJSON('/predict_anomaly', payload);
}

async function safety(payload) {
  return await postJSON('/predict_safety', payload);
}

async function peak(payload) {
  return await postJSON('/predict_peak', payload);
}

async function recommend(payload) {
  return await postJSON('/recommend', payload);
}

async function inferAll(payload) {
  return await postJSON('/infer', payload);
}

const aiClient = {
  predictETA,
  anomaly,
  safety,
  peak,
  recommend,
  inferAll
};

// Export both individual functions and a grouped aiClient object
module.exports = {
  predictETA,
  anomaly,
  safety,
  peak,
  recommend,
  inferAll,
  aiClient
};
