import { Resend } from "resend";

import { getServerEnv } from "~/lib/server-env.server";

function escapeText(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function notifyLegalNoticeOutcome({
  outcome,
  redress,
  reference,
  to,
}: {
  outcome: string;
  redress: string | null;
  reference: string;
  to: string;
}) {
  const apiKey = getServerEnv("RESEND_API_KEY");
  const from =
    getServerEnv("ADMIN_NOTIFICATION_FROM_EMAIL") ??
    getServerEnv("TEAM_JOIN_FROM_EMAIL") ??
    "Kintrae <onboarding@resend.dev>";

  if (!apiKey) {
    return false;
  }

  try {
    const resend = new Resend(apiKey);
    const text = [
      `Kintrae notice outcome — ${reference}`,
      "",
      outcome,
      redress ? `\nRedress: ${redress}` : "",
    ].join("\n");
    const { error } = await resend.emails.send({
      from,
      html: `<h2>Kintrae notice outcome</h2><p><strong>Reference:</strong> ${escapeText(reference)}</p><p>${escapeText(outcome)}</p>${redress ? `<p><strong>Redress:</strong> ${escapeText(redress)}</p>` : ""}`,
      subject: `Kintrae notice outcome — ${reference}`,
      text,
      to,
    });

    if (error) {
      console.error("Legal notice outcome email failed", { message: error.message, reference });

      return false;
    }

    return true;
  } catch (error) {
    console.error("Legal notice outcome email failed", { error, reference });

    return false;
  }
}
