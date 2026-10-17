/**
 * Why a visitor was sent to sign in. The login page uses it to explain what
 * comes next; unknown values are ignored so raw params never become copy.
 */
export const LOGIN_CONTEXTS = ["submit-community"] as const;

export type LoginContext = (typeof LOGIN_CONTEXTS)[number];

export function parseLoginContext(value: string | null | undefined): LoginContext | null {
  return LOGIN_CONTEXTS.find((context) => context === value) ?? null;
}
