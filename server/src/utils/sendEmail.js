import nodemailer from 'nodemailer';

// Splits "Name <email@x.com>" into the name and email that Brevo expects.
const parseSender = (from = '') => {
  const m = from.match(/^\s*"?([^"<]*)"?\s*<([^>]+)>\s*$/);
  return m ? { name: m[1].trim() || 'SprintMate', email: m[2].trim() } : { name: 'SprintMate', email: from.trim() };
};

// Sends an email through Brevo's HTTPS API (works on hosts that block SMTP ports).
const sendWithBrevo = async ({ to, subject, html, text }) => {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: parseSender(process.env.EMAIL_FROM || process.env.EMAIL_USER), to: [{ email: to }], subject, htmlContent: html, textContent: text }),
  });
  if (!res.ok) throw new Error(`Brevo error ${res.status}: ${(await res.text()).slice(0, 200)}`);
};

// Sends an email by Brevo or SMTP, or prints it in the terminal when nothing is configured.
const sendEmail = async ({ to, subject, html, text }) => {
  if (process.env.BREVO_API_KEY) return sendWithBrevo({ to, subject, html, text });

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`\n[DEV EMAIL] To: ${to}\nSubject: ${subject}\n${text}\n`);
    return undefined;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  return transporter.sendMail({ from: process.env.EMAIL_FROM || process.env.EMAIL_USER, to, subject, text, html });
};

export default sendEmail;


