/* Cloudflare Pages Function: POST /api/contact
   Uses Resend REST API when RESEND_API_KEY is configured in Cloudflare Pages env vars.
   Returns 501 { configured: false } when not yet configured so the UI falls back gracefully to mailto:. */

const RECIPIENT = 'amanczn@gmail.com';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequestPost({ request, env }) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, error: 'Invalid request payload.' }, 400);
  }

  // Honeypot trap for automated spam bots
  if (payload && String(payload.website || '').trim() !== '') {
    return json({ ok: true });
  }

  const name = String(payload?.name || '').trim().slice(0, 120);
  const email = String(payload?.email || '').trim().slice(0, 200);
  const topic = String(payload?.topic || 'Portfolio Inquiry').trim().slice(0, 80);
  const message = String(payload?.message || '').trim().slice(0, 4000);

  if (!name || !email || !message) {
    return json({ ok: false, error: 'Please fill in your name, email, and message.' }, 400);
  }
  if (!EMAIL_RE.test(email)) {
    return json({ ok: false, error: 'Please enter a valid email address.' }, 400);
  }

  const apiKey = env?.RESEND_API_KEY;
  if (!apiKey) {
    return json(
      { ok: false, configured: false, error: 'Direct email delivery is not configured yet.' },
      501
    );
  }

  const from = env?.CONTACT_FROM || 'Portfolio Contact <onboarding@resend.dev>';
  const subject = `[Portfolio] ${topic} — ${name}`;
  const textBody = `From: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`;
  const htmlBody = `
    <div style="font-family:Inter,system-ui,sans-serif;line-height:1.6;color:#111">
      <p style="margin:0 0 8px"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
      <p style="margin:0 0 16px"><strong>Topic:</strong> ${escapeHtml(topic)}</p>
      <div style="padding:14px 16px;background:#f5f4ef;border-radius:8px;white-space:pre-wrap">${escapeHtml(message)}</div>
    </div>
  `.trim();

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [RECIPIENT],
        reply_to: email,
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!res.ok) {
      return json({ ok: false, error: 'Email relay declined the request.' }, 502);
    }

    return json({ ok: true });
  } catch {
    return json({ ok: false, error: 'Could not reach the email relay.' }, 502);
  }
}
