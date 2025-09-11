// services/mapboxClient.js
// Minimal Mapbox client for Directions Matrix and Map Matching.
// Keep your MAPBOX_TOKEN_SECRET ONLY on the server.
const axios = require('axios');

const MAPBOX_BASE = 'https://api.mapbox.com';
const TOKEN = process.env.MAPBOX_TOKEN_SECRET;
const DEFAULT_PROFILE = 'driving'; // or 'driving-traffic' if your plan supports it

if (!TOKEN) {
  // Do not throw on boot; you can still run non-ETA endpoints.
  console.warn('[mapbox] MAPBOX_TOKEN_SECRET is not set. ETA/directions calls will fail.');
}

const http = axios.create({
  baseURL: MAPBOX_BASE,
  timeout: 6000
});

// Helper to join [lon,lat] into "lon,lat" strings
const toCoordStr = ([lon, lat]) => `${lon},${lat}`;

/**
 * Mapbox Directions Matrix
 * @param {Array<[number, number]>} origins - [lon,lat][]
 * @param {Array<[number, number]>} destinations - [lon,lat][]
 * @param {string} profile - driving | driving-traffic | walking | cycling
 */
async function matrix(origins, destinations, profile = DEFAULT_PROFILE) {
  if (!TOKEN) throw new Error('Mapbox token missing');

  // Mapbox requires a single coords list: origins + destinations
  const coords = [...origins, ...destinations].map(toCoordStr).join(';');

  // Indices: origins first, then destinations after origins length
  const sources = origins.map((_, i) => i).join(';');
  const destIdxStart = origins.length;
  const dests = destinations.map((_, i) => destIdxStart + i).join(';');

  const url = `/directions-matrix/v1/mapbox/${profile}/${coords}`;
  const { data } = await http.get(url, {
    params: {
      access_token: TOKEN,
      sources,
      destinations: dests,
      annotations: 'duration,distance'
    }
  });

  return data; // { durations, distances, sources, destinations, ... }
}

/**
 * Map Matching (optional)
 * @param {Array<[number, number]>} points - [lon,lat][] in order
 * @param {string} profile
 */
async function matchTrace(points, profile = DEFAULT_PROFILE) {
  if (!TOKEN) throw new Error('Mapbox token missing');

  const coords = points.map(toCoordStr).join(';');
  const url = `/map-matching/v5/mapbox/${profile}/${coords}`;
  const { data } = await http.get(url, {
    params: {
      access_token: TOKEN,
      geometries: 'geojson',
      tidy: true
    }
  });
  return data; // { matchings: [...], tracepoints: [...] }
}

module.exports = { matrix, matchTrace };
