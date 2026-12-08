// Contact form endpoint for the Maewin and Family Trekking website.
// Sends the message to the team inbox through SendGrid (Twilio).
//
// Environment variables (set in Vercel, never in the repo):
//   SENDGRID_API_KEY   required. A SendGrid API key with "Mail Send" access.
//   CONTACT_FROM       required. The sender email address: a verified single
//                      sender or an address on a domain authenticated in SendGrid.
//   CONTACT_FROM_NAME  optional. Defaults to "Maewin and Family Trekking Website".
//   CONTACT_TO         optional. Defaults to contact@maewintrekking.com.

const MAX = { name: 120, email: 200, phone: 60, message: 5000 };

function clean(value, max) {
  return String(value == null ? '' : value).replace(/\r/g, '').trim().slice(0, max);
}

function esc(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (err) { body = null; }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false, error: 'bad_request' });
  }

  // Honeypot: real visitors never fill this field. Answer as if it worked.
  if (clean(body._honey, 200)) {
    return res.status(200).json({ ok: true });
  }

  const name = clean(body.name, MAX.name);
  const email = clean(body.email, MAX.email);
  // The form sends the country code (from its dropdown) and the number separately.
  const code = clean(body.code, 8);
  const number = clean(body.phone, MAX.phone);
  const phone = (/^\+[0-9]{1,4}$/.test(code) ? code + ' ' + number : (number.charAt(0) === '+' ? number : '+' + number)).slice(0, MAX.phone);
  const message = clean(body.message, MAX.message);

  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  // Phone number with country code: a plus sign followed by at least 7 digits.
  const phoneOk = /^\+[0-9][0-9 ()\-]{6,}$/.test(phone);
  if (name.length < 2 || !emailOk || !phoneOk || message.length < 2) {
    return res.status(422).json({ ok: false, error: 'invalid_fields' });
  }

  const apiKey = process.env.SENDGRID_API_KEY;
  const from = process.env.CONTACT_FROM;
  const fromName = process.env.CONTACT_FROM_NAME || 'Maewin and Family Trekking Website';
  const to = process.env.CONTACT_TO || 'contact@maewintrekking.com';
  if (!apiKey || !from) {
    console.error('contact: SENDGRID_API_KEY or CONTACT_FROM is not set');
    return res.status(500).json({ ok: false, error: 'not_configured' });
  }

  const rows = [
    ['Name', name],
    ['Email', email],
    ['Phone', phone],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nMessage:\n${message}\n`;
  const html =
    '<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">' +
    rows.map(([k, v]) => `<tr><td style="color:#566058">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join('') +
    '</table>' +
    `<p style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap">${esc(message)}</p>`;

  try {
    const r = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: from, name: fromName },
        reply_to: { email, name },
        subject: `Website enquiry from ${name}`,
        content: [
          { type: 'text/plain', value: text },
          { type: 'text/html', value: html },
        ],
      }),
    });
    // SendGrid answers 202 Accepted with an empty body when it takes the message.
    if (!r.ok) {
      const detail = await r.text();
      console.error('contact: SendGrid refused the message', r.status, detail.slice(0, 500));
      return res.status(502).json({ ok: false, error: 'send_failed' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('contact: request to SendGrid failed', err && err.message);
    return res.status(502).json({ ok: false, error: 'send_failed' });
  }
};
