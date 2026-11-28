// Newsletter signup endpoint (Vercel serverless function).
// The form on the homepage POSTs { email } here as JSON.
//
// Configure ONE provider with environment variables in Vercel
// (Project → Settings → Environment Variables):
//
//   Resend:     RESEND_API_KEY, RESEND_AUDIENCE_ID
//   Mailchimp:  MAILCHIMP_API_KEY, MAILCHIMP_LIST_ID   (key ends in -usXX)
//               New signups are tagged "zkartadvisory.com" in Mailchimp.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const email = String((req.body && req.body.email) || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) return res.status(400).json({ error: "invalid_email" });

  try {
    const { RESEND_API_KEY, RESEND_AUDIENCE_ID, MAILCHIMP_API_KEY, MAILCHIMP_LIST_ID } = process.env;

    if (RESEND_API_KEY && RESEND_AUDIENCE_ID) {
      const r = await fetch(`https://api.resend.com/audiences/${RESEND_AUDIENCE_ID}/contacts`, {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ email, unsubscribed: false }),
      });
      if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
      return res.status(200).json({ ok: true });
    }

    if (MAILCHIMP_API_KEY && MAILCHIMP_LIST_ID) {
      const dc = MAILCHIMP_API_KEY.split("-").pop();
      const r = await fetch(`https://${dc}.api.mailchimp.com/3.0/lists/${MAILCHIMP_LIST_ID}/members`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`any:${MAILCHIMP_API_KEY}`).toString("base64")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email_address: email, status: "subscribed", tags: ["zkartadvisory.com"] }),
      });
      if (r.ok) return res.status(200).json({ ok: true });
      const body = await r.json().catch(() => ({}));
      if (body.title === "Member Exists") return res.status(200).json({ ok: true, already: true });
      if (r.status === 400) return res.status(400).json({ error: "rejected" });
      throw new Error(`Mailchimp ${r.status}: ${JSON.stringify(body)}`);
    }

    console.error("subscribe: no newsletter provider configured");
    return res.status(500).json({ error: "not_configured" });
  } catch (err) {
    console.error("subscribe failed", err);
    return res.status(500).json({ error: "server_error" });
  }
}
