// FILE: services/etaServices.js
const axios = require('axios');

const AI_BASE_URL = process.env.AI_BASE_URL || 'http://127.0.0.1:5002';
const AI_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 4000);

/**
 * Compute ETA using external AI microservice.
 * pickupLngLat and dropLngLat are [lng, lat] arrays.
 * Returns { eta_minutes, predicted_delay_minutes } or throws.
 */
async function computeETAUsingAI(pickupLngLat, dropLngLat, passengerCount = 1, when = new Date()) {
  const payload = {
    pickup_datetime: when.toISOString().slice(0, 19).replace('T', ' '),
    pickup_longitude: pickupLngLat[0],
    pickup_latitude:  pickupLngLat[1],
    dropoff_longitude: dropLngLat[0],
    dropoff_latitude:  dropLngLat[1],
    passenger_count: passengerCount
  };

  const res = await axios.post(`${AI_BASE_URL}/predict_eta`, payload, {
    timeout: AI_TIMEOUT_MS,
    headers: { 'Content-Type': 'application/json' }
  });
  return res.data; // expected shape: { eta_minutes, predicted_delay_minutes }
}

module.exports = { computeETAUsingAI };
