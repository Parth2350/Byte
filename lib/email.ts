import nodemailer from "nodemailer";
import { EVENT } from "@/lib/event-config";

const HOST = process.env.SMTP_HOST;
const USER = process.env.SMTP_USER;
const PASS = process.env.SMTP_PASSWORD;
const FROM = process.env.EMAIL_FROM ?? "BYTE Hackathon <no-reply@byte.dev>";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const transporter =
  HOST && USER && PASS
    ? nodemailer.createTransport({
        host: HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: Number(process.env.SMTP_PORT ?? 587) === 465,
        auth: { user: USER, pass: PASS },
      })
    : null;

/** Base sender. If SMTP isn't configured it logs instead of throwing — dev-safe. */
async function sendMail(to: string, subject: string, html: string) {
  if (!transporter) {
    console.log(`\n📧 [email:dev] To: ${to}\n   Subject: ${subject}\n   (SMTP not configured — logged only)\n`);
    return { mocked: true };
  }
  try {
    await transporter.sendMail({ from: FROM, to, subject, html });
    return { sent: true };
  } catch (e) {
    console.error("[email] send failed:", e);
    return { error: true };
  }
}

/** Branded HTML shell. */
function wrap(title: string, body: string, cta?: { label: string; url: string }) {
  return `
  <div style="margin:0;padding:0;background:#06100c;font-family:Inter,Segoe UI,Arial,sans-serif;">
    <div style="max-width:560px;margin:0 auto;padding:32px 20px;">
      <div style="text-align:center;margin-bottom:24px;">
        <span style="font-size:26px;font-weight:800;letter-spacing:1px;background:linear-gradient(90deg,#00e676,#14b8a6,#a3e635);-webkit-background-clip:text;background-clip:text;color:transparent;">BYTE</span>
        <div style="color:#64748b;font-size:12px;letter-spacing:2px;text-transform:uppercase;">by ${EVENT.organizer}</div>
      </div>
      <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(45,212,191,0.25);border-radius:16px;padding:28px;">
        <h1 style="color:#f1f5f9;font-size:20px;margin:0 0 12px;">${title}</h1>
        <div style="color:#cbd5e1;font-size:15px;line-height:1.6;">${body}</div>
        ${
          cta
            ? `<div style="text-align:center;margin-top:24px;">
                 <a href="${cta.url}" style="display:inline-block;background:linear-gradient(120deg,#14b8a6,#2dd4bf);color:#fff;text-decoration:none;font-weight:700;padding:12px 26px;border-radius:12px;">${cta.label}</a>
               </div>`
            : ""
        }
      </div>
      <p style="color:#475569;font-size:12px;text-align:center;margin-top:20px;">
        ${EVENT.name} ${EVENT.edition} · ${EVENT.venue}<br/>
        You're receiving this because you registered for ${EVENT.name}.
      </p>
    </div>
  </div>`;
}

// ───────────────────────── templates ──────────────────────────

export const sendRegistrationEmail = (to: string, name: string, coins: number) =>
  sendMail(
    to,
    `🎉 Welcome to ${EVENT.name} ${EVENT.edition}!`,
    wrap(
      `You're in, ${name}!`,
      `Your registration for <b>${EVENT.name}</b> is confirmed. You earned <b style="color:#00e676;">${coins} ByteCoins</b> 🪙 just for joining.<br/><br/>
       Head to your dashboard to complete your profile, track team matching, and start earning more ByteCoins.`,
      { label: "Open Dashboard", url: `${APP_URL}/dashboard` }
    )
  );

export const sendTeamMatchRequestEmail = (
  to: string,
  name: string,
  teamName: string,
  score: number
) =>
  sendMail(
    to,
    `🤝 Team match found — action needed`,
    wrap(
      `Hi ${name}, we found your squad!`,
      `Our matching engine paired you into <b>${teamName}</b> with a team compatibility of <b style="color:#00e676;">${score}%</b>.<br/><br/>
       Review your teammates and <b>Accept</b> or <b>Reject</b> the team. Your team only becomes official once <b>all three members accept</b>.`,
      { label: "Review My Team", url: `${APP_URL}/dashboard?tab=team` }
    )
  );

export const sendTeamApprovedEmail = (to: string, name: string, teamName: string) =>
  sendMail(
    to,
    `✅ Your team is official!`,
    wrap(
      `${teamName} is locked in 🚀`,
      `Hey ${name}, every member accepted — <b>${teamName}</b> is now an official ${EVENT.name} team. Time to build something legendary.<br/><br/>
       Your team leader can now start your project submission from the dashboard.`,
      { label: "Go to Team", url: `${APP_URL}/dashboard?tab=team` }
    )
  );

export const sendTeamRejectedEmail = (to: string, name: string) =>
  sendMail(
    to,
    `↩️ Team suggestion dissolved`,
    wrap(
      `Back to the matching pool`,
      `Hi ${name}, your suggested team didn't lock in (a member declined), so you're back in the waiting pool. No worries — our engine will find you a new match shortly.`,
      { label: "View Status", url: `${APP_URL}/dashboard?tab=team` }
    )
  );

export const sendSubmissionEmail = (to: string, name: string, project: string) =>
  sendMail(
    to,
    `📦 Project submitted: ${project}`,
    wrap(
      `Submission received!`,
      `Hi ${name}, your project <b>${project}</b> has been submitted for judging. You earned <b style="color:#00e676;">ByteCoins</b> for submitting on time 🪙.<br/><br/>
       Good luck — the judges will review it soon.`,
      { label: "View Submission", url: `${APP_URL}/dashboard?tab=submission` }
    )
  );

export const sendWinnerEmail = (to: string, name: string, place: string) =>
  sendMail(
    to,
    `🏆 Congratulations — you're a ${EVENT.name} winner!`,
    wrap(
      `You won ${place}! 🎉`,
      `Incredible work, ${name}. Your team secured <b>${place}</b> at ${EVENT.name} ${EVENT.edition}. Your certificate and ByteCoin payout are ready in your dashboard.`,
      { label: "Claim Certificate", url: `${APP_URL}/dashboard?tab=certificates` }
    )
  );

export const sendCertificateEmail = (to: string, name: string) =>
  sendMail(
    to,
    `📜 Your ${EVENT.name} certificate is ready`,
    wrap(
      `Your certificate is ready, ${name}!`,
      `Thanks for being part of ${EVENT.name} ${EVENT.edition}. Download your verifiable digital certificate from your dashboard.`,
      { label: "Download Certificate", url: `${APP_URL}/dashboard?tab=certificates` }
    )
  );
