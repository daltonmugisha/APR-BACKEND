let nodemailer = null;
try {
  // Optional dependency: install with `npm i nodemailer` in Apr-backend.
  nodemailer = require('nodemailer');
} catch (error) {
  nodemailer = null;
}
const path = require('path');
const fs = require('fs');
const dns = require('dns');

// Prefer IPv4 when both A and AAAA records exist. Some networks have broken IPv6 routing.
try {
  dns.setDefaultResultOrder('ipv4first');
} catch (_) {
  // ignore on older node versions
}

const isConfigured = () =>
  Boolean(
    process.env.EMAIL_HOST &&
    process.env.EMAIL_PORT &&
    process.env.EMAIL_USER &&
    process.env.EMAIL_PASS
  );

const resolveSmtpHost = async (host) => {
  // Force IPv4 connection by resolving A records and using the IP directly.
  // Keep TLS SNI via tls.servername when connecting to an IP.
  const records = await dns.promises.resolve4(host);
  if (!records || records.length === 0) {
    throw new Error(`Failed to resolve IPv4 for SMTP host: ${host}`);
  }
  return records[0];
};

const createTransporter = async () => {
  if (!nodemailer) {
    throw new Error('nodemailer is not installed. Run: npm i nodemailer');
  }
  if (!isConfigured()) {
    throw new Error('SMTP environment variables are missing');
  }

  const port = Number(process.env.EMAIL_PORT);
  const secure = String(process.env.EMAIL_SECURE || '').toLowerCase() === 'true' || port === 465;
  const hostname = process.env.EMAIL_HOST;
  const ipv4Host = await resolveSmtpHost(hostname);

  return nodemailer.createTransport({
    host: ipv4Host,
    port,
    secure,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
    // Give clearer failure modes on slow/blocked networks.
    connectionTimeout: 20000,
    greetingTimeout: 20000,
    socketTimeout: 20000,
    tls: {
      servername: hostname
    }
  });
};

const buildOtpTemplate = ({ firstName, otpCode, expiresMinutes }) => {
  const subject = 'APR FC Admin Portal - One Time Password';
  const html = `
    <div style="font-family:Arial,sans-serif;background:#ffffff;padding:24px;color:#0b0d12">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:24px;border:1px solid #e5e7eb">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
          <img src="cid:apr-logo" alt="APR FC" style="height:36px" />
          <h2 style="margin:0;font-size:20px;color:#111827">APR FC Admin Security</h2>
        </div>
        <p style="margin:0 0 12px">Hello ${firstName || 'Admin'},</p>
        <p style="margin:0 0 16px;color:#374151">Use this OTP to complete your admin login:</p>
        <div style="font-size:32px;letter-spacing:6px;font-weight:700;background:#111827;padding:12px 16px;border-radius:8px;text-align:center;color:#ffffff;margin-bottom:16px">
          ${otpCode}
        </div>
        <p style="margin:0 0 8px;color:#374151">This code expires in ${expiresMinutes} minutes.</p>
        <p style="margin:0;color:#6b7280;font-size:12px">If this wasn't you, please reset admin credentials immediately.</p>
      </div>
    </div>
  `;
  const text = `APR FC Admin OTP: ${otpCode}. Expires in ${expiresMinutes} minutes.`;
  return { subject, html, text, logoCid: 'apr-logo' };
};

const buildPasswordResetTemplate = ({ firstName, resetUrl, expiresMinutes }) => {
  const subject = 'APR FC Admin Portal - Password Reset';
  const html = `
    <div style="font-family:Arial,sans-serif;background:#ffffff;padding:24px;color:#0b0d12">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:24px;border:1px solid #e5e7eb">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
          <img src="cid:apr-logo" alt="APR FC" style="height:36px" />
          <h2 style="margin:0;font-size:20px;color:#111827">APR FC Admin Security</h2>
        </div>
        <p style="margin:0 0 12px">Hello ${firstName || 'Admin'},</p>
        <p style="margin:0 0 16px;color:#374151">A password reset was requested for your admin account.</p>
        <a href="${resetUrl}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:10px 14px;border-radius:10px;font-weight:700">
          Reset Password
        </a>
        <p style="margin:16px 0 8px;color:#374151">This link expires in ${expiresMinutes} minutes.</p>
        <p style="margin:0;color:#6b7280;font-size:12px">If you did not request this, ignore this email.</p>
      </div>
    </div>
  `;
  const text = `APR FC Admin Password Reset: ${resetUrl} (expires in ${expiresMinutes} minutes)`;
  return { subject, html, text, logoCid: 'apr-logo' };
};

const buildPasswordResetOtpTemplate = ({ firstName, otpCode, expiresMinutes }) => {
  const subject = 'APR FC Admin Portal - Reset OTP';
  const html = `
    <div style="font-family:Arial,sans-serif;background:#ffffff;padding:24px;color:#0b0d12">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:24px;border:1px solid #e5e7eb">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
          <img src="cid:apr-logo" alt="APR FC" style="height:36px" />
          <h2 style="margin:0;font-size:20px;color:#111827">APR FC Admin Password Reset</h2>
        </div>
        <p style="margin:0 0 12px">Hello ${firstName || 'Admin'},</p>
        <p style="margin:0 0 16px;color:#374151">Use this OTP to confirm your new admin password:</p>
        <div style="font-size:32px;letter-spacing:6px;font-weight:700;background:#111827;padding:12px 16px;border-radius:8px;text-align:center;color:#ffffff;margin-bottom:16px">
          ${otpCode}
        </div>
        <p style="margin:0 0 8px;color:#374151">This code expires in ${expiresMinutes} minutes.</p>
        <p style="margin:0;color:#6b7280;font-size:12px">If you did not request this, ignore this email.</p>
      </div>
    </div>
  `;
  const text = `APR FC Admin Reset OTP: ${otpCode}. Expires in ${expiresMinutes} minutes.`;
  return { subject, html, text, logoCid: 'apr-logo' };
};

const sendAdminOtpEmail = async ({ to, firstName, otpCode, expiresMinutes = 10 }) => {
  const transporter = await createTransporter();
  const template = buildOtpTemplate({ firstName, otpCode, expiresMinutes });
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

  // Prefer the APR logo that already exists in backend uploads (copied from admin public).
  const logoPath = path.join(__dirname, '..', 'uploads', 'team-logos', 'logo.png');
  const attachments = [];
  if (fs.existsSync(logoPath)) {
    attachments.push({
      filename: 'logo.png',
      path: logoPath,
      cid: template.logoCid
    });
  }

  await transporter.sendMail({
    from,
    to,
    subject: template.subject,
    html: template.html,
    text: template.text,
    attachments
  });
};

const sendPasswordResetEmail = async ({ to, firstName, resetUrl, expiresMinutes = 15 }) => {
  const transporter = await createTransporter();
  const template = buildPasswordResetTemplate({ firstName, resetUrl, expiresMinutes });
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

  const logoPath = path.join(__dirname, '..', 'uploads', 'team-logos', 'logo.png');
  const attachments = [];
  if (fs.existsSync(logoPath)) {
    attachments.push({
      filename: 'logo.png',
      path: logoPath,
      cid: template.logoCid
    });
  }

  await transporter.sendMail({
    from,
    to,
    subject: template.subject,
    html: template.html,
    text: template.text,
    attachments
  });
};

const sendPasswordResetOtpEmail = async ({ to, firstName, otpCode, expiresMinutes = 10 }) => {
  const transporter = await createTransporter();
  const template = buildPasswordResetOtpTemplate({ firstName, otpCode, expiresMinutes });
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

  const logoPath = path.join(__dirname, '..', 'uploads', 'team-logos', 'logo.png');
  const attachments = [];
  if (fs.existsSync(logoPath)) {
    attachments.push({
      filename: 'logo.png',
      path: logoPath,
      cid: template.logoCid
    });
  }

  await transporter.sendMail({
    from,
    to,
    subject: template.subject,
    html: template.html,
    text: template.text,
    attachments
  });
};

module.exports = {
  sendAdminOtpEmail,
  sendPasswordResetEmail,
  sendPasswordResetOtpEmail
};
