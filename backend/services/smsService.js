// FILE: backend/services/smsService.js
require('dotenv').config();
const twilio = require('twilio');

const SID = process.env.TWILIO_ACCOUNT_SID;
const TOKEN = process.env.TWILIO_AUTH_TOKEN;
const FROM = process.env.TWILIO_FROM;

let client = null;
if (SID && TOKEN) client = twilio(SID, TOKEN);

function bookingSmsTemplate({ ticketId, upiUri, amount, busNumber, routeNum, stopName }) {
  return `Your ticket booking (id: ${ticketId})\nPay via UPI: ${upiUri}\nAmount: INR ${amount}\nBus: ${busNumber || ''} Route: ${routeNum || ''} Stop: ${stopName || ''}`;
}

function paidSmsTemplate(ticket) {
  const arrivalFormatted = ticket.arrivalTs
    ? new Date(ticket.arrivalTs).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    : '';
  // Final SMS exactly as requested: labels then values
  return (
    `Bus number\nRoute num\nBus stop\nArrival time on that particular bus stop\nDestination \nMoney paid.\n\n` +
    `${ticket.busNumber || ''}\n${ticket.routeNum || ''}\n${ticket.stopName || ''}\n${arrivalFormatted}\n${ticket.destination || ''}\nINR ${ticket.amount}`
  );
}

async function sendSms(to, body) {
  try {
    if (!client) {
      // Simulate SMS during development to avoid costs
      // eslint-disable-next-line no-console
      console.log('[SMS simulated] To:', to);
      // eslint-disable-next-line no-console
      console.log(body);
      return { ok: true, simulated: true };
    }
    const msg = await client.messages.create({ from: FROM, to, body });
    return { ok: true, sid: msg.sid };
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('SMS send failed', err?.message || err);
    return { ok: false, err: err?.message || String(err) };
  }
}

module.exports = { sendSms, bookingSmsTemplate, paidSmsTemplate };
