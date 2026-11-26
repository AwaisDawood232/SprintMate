// Escapes special characters so user names cannot inject HTML into emails.
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Wraps email content in a simple branded HTML layout.
const layout = (title, body) => `
  <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #dfe1e6;border-radius:8px">
    <h2 style="color:#1868db;margin:0 0 16px">SprintMate</h2>
    <h3 style="margin:0 0 12px;color:#172b4d">${title}</h3>
    ${body}
    <p style="color:#6b778c;font-size:12px;margin-top:24px">If you did not request this, you can safely ignore this email.</p>
  </div>`;

// Builds the email that contains the 6-digit verification code.
export const verificationEmail = (name, code) => ({
  subject: `${code} is your SprintMate verification code`,
  text: `Hi ${name}, your SprintMate verification code is ${code}. It expires in 10 minutes.`,
  html: layout(
    'Verify your email',
    `<p>Hi ${escapeHtml(name)}, enter this code to finish creating your account:</p>
     <p style="font-size:32px;letter-spacing:8px;font-weight:bold;color:#172b4d">${code}</p>
     <p>This code expires in 10 minutes.</p>`
  ),
});

// Builds the email that contains the password-reset link.
export const resetEmail = (name, link) => ({
  subject: 'Reset your SprintMate password',
  text: `Hi ${name}, reset your password using this link (valid for 30 minutes): ${link}`,
  html: layout(
    'Reset your password',
    `<p>Hi ${escapeHtml(name)}, click the button below to choose a new password.</p>
     <p><a href="${link}" style="background:#1868db;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;display:inline-block">Reset password</a></p>
     <p style="font-size:12px;color:#6b778c">This link is valid for 30 minutes.</p>`
  ),
});



// Builds the email sent for an assignment, comment or project invitation.
export const notificationEmail = (name, message, link) => ({
  subject: message,
  text: `Hi ${name}, ${message}. Open it here: ${link}`,
  html: layout(
    'New activity in SprintMate',
    `<p>Hi ${escapeHtml(name)},</p>
     <p>${escapeHtml(message)}</p>
     <p><a href="${link}" style="background:#1868db;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;display:inline-block">Open in SprintMate</a></p>
     <p style="font-size:12px;color:#6b778c">You can turn these emails off on your Profile page.</p>`
  ),
});






