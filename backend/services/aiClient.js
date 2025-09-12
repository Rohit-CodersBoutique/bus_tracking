// /services/aiClient.js
import { setTimeout as delay } from 'timers/promises';

const AI_BASE_URL = process.env.AI_BASE_URL || 'http://127.0.0.1:5002';
const AI_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 4000);

async function postJSON(path, body) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const res = await fetch(`${AI_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`AI ${path} ${res.status}: ${text}`);
    }
    return await res.json();
  } finally {
    clearTimeout(id);
  }
}

export const aiClient = {
  predictETA:  (payload) => postJSON('/predict_eta', payload),
  anomaly:     (payload) => postJSON('/predict_anomaly', payload),
  safety:      (payload) => postJSON('/predict_safety', payload),
  peak:        (payload) => postJSON('/predict_peak', payload),
  recommend:   (payload) => postJSON('/recommend', payload),
  inferAll:    (payload) => postJSON('/infer', payload),
};