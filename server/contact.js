// Contact form logic, shared by the Express server and the Vercel function in /api.
import nodemailer from 'nodemailer';
import { z } from 'zod';

const contactSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(120),
  message: z.string().trim().min(10).max(2000),
  topic: z.enum(['role', 'project', 'collaboration', 'other']).optional(),
  company: z.string().max(0).optional().or(z.literal('')), // honeypot must stay empty
}).strict();

// Gmail is the default, so SMTP_USER and SMTP_PASS (an app password) are enough.
const env = process.env;
const host = env.SMTP_HOST || 'smtp.gmail.com';
const port = Number(env.SMTP_PORT) || (env.SMTP_HOST ? 587 : 465);
const mailTo = env.MAIL_TO || env.SMTP_USER;
const mailer = env.SMTP_HOST || (env.SMTP_USER && env.SMTP_PASS)
  ? nodemailer.createTransport({
      host, port, secure: port === 465,
      // Google shows app passwords in groups of four; the spaces are not part of the password.
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: host === 'smtp.gmail.com' ? env.SMTP_PASS?.replace(/\s+/g, '') : env.SMTP_PASS } : undefined,
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 8000,
    })
  : null;

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Validates and sends one message. Returns [httpStatus, jsonBody]. */
export async function handleContact(body) {
  const parsed = contactSchema.safeParse(body ?? {});
  if (!parsed.success) {
    // A filled honeypot is a bot: pretend success so it learns nothing.
    if (typeof body?.company === 'string' && body.company.length > 0) return [202, { ok: true }];
    return [400, { error: 'invalid_input' }];
  }
  const { email, message, topic = 'other' } = parsed.data;
  const name = parsed.data.name.replace(/[\r\n\t]+/g, ' '); // one line only: it goes into mail headers
  if (!mailer || !mailTo) return [503, { error: 'mail_unavailable' }];

  try {
    await mailer.sendMail({
      from: env.MAIL_FROM || env.SMTP_USER,
      to: mailTo,
      replyTo: { name, address: email },
      subject: `[${topic}] Portfolio enquiry from ${name}`,
      text: `${message}\n\n— ${name} <${email}>`,
      html: `<p>${escapeHtml(message).replace(/\n/g, '<br>')}</p><p>— ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>`,
    });
    return [200, { ok: true }];
  } catch (err) {
    console.error('[contact] send failed:', err.message);
    return [502, { error: 'send_failed' }];
  }
}
