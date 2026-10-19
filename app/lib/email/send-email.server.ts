import { Resend } from "resend";

import { isEmailDeliveryDisabled } from "~/lib/email/email-delivery";
import { getServerEnv } from "~/lib/server-env.server";

import type { CreateEmailOptions } from "resend";

// Every outbound email goes through here so EMAIL_DELIVERY=disabled can suppress all of them.
export async function sendEmail(apiKey: string, email: CreateEmailOptions) {
  if (isEmailDeliveryDisabled(getServerEnv("EMAIL_DELIVERY"))) {
    console.info("Email suppressed (EMAIL_DELIVERY=disabled)", {
      subject: email.subject,
      to: email.to,
    });

    return { error: null };
  }

  return new Resend(apiKey).emails.send(email);
}
