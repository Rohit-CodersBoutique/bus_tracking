// FILE: backend/services/upiService.js
const crypto = require('crypto');

function genTxnId() {
  return crypto.randomBytes(10).toString('hex');
}

function buildUpiUri({ pa, pn, am, tn, tr, cu = 'INR' }) {
  const params = new URLSearchParams();
  if (pa) params.set('pa', pa);
  if (pn) params.set('pn', pn);
  if (am != null) params.set('am', String(am));
  if (tn) params.set('tn', tn);
  if (tr) params.set('tr', tr);
  if (cu) params.set('cu', cu);
  return `upi://pay?${params.toString()}`;
}

module.exports = { genTxnId, buildUpiUri };
