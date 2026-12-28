import type en from "~/locales/en";

/**
 * Why a visitor was sent to sign in. The login page uses it to explain what
 * comes next; unknown values are ignored so raw params never become copy.
 */
export const LOGIN_CONTEXTS = ["submit-community", "connections", "join-prompt"] as const;

export type LoginContext = (typeof LOGIN_CONTEXTS)[number];

export type LoginHeading = { eyebrow: keyof typeof en; title: keyof typeof en };

const defaultLoginHeading: LoginHeading = {
  eyebrow: "Your local network",
  title: "Sign in to Kintrae",
};

const loginHeadings: Record<LoginContext, LoginHeading> = {
  "submit-community": { eyebrow: "Add a community", title: "Sign in to add a community" },
  connections: { eyebrow: "People connected here", title: "Sign in to see who is connected" },
  "join-prompt": { eyebrow: "Your local network", title: "Sign in or create your account" },
};

export function parseLoginContext(value: string | null | undefined): LoginContext | null {
  return LOGIN_CONTEXTS.find((context) => context === value) ?? null;
}

/** The sign-in page's eyebrow and title for the reason the visitor was sent there. */
export function getLoginHeading(context: LoginContext | null): LoginHeading {
  return context ? loginHeadings[context] : defaultLoginHeading;
}
