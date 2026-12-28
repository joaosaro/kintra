/** Different community profiles a signed-out visitor opens before the invitation appears. */
export const JOIN_PROMPT_PROFILE_THRESHOLD = 3;

/** Remembers only that the visitor closed the invitation. See the browser storage register. */
export const JOIN_PROMPT_STORAGE_KEY = "kintrae:join-prompt:v1";

/** Counts each profile once, so reopening it or switching its language adds nothing. */
export function addViewedProfile(viewed: readonly string[], slug: string): string[] {
  return viewed.includes(slug) ? [...viewed] : [...viewed, slug];
}

/** The invitation is for signed-out visitors who have browsed enough and have not closed it. */
export function shouldShowJoinPrompt({
  dismissed,
  isAuthenticated,
  viewedProfileCount,
}: {
  dismissed: boolean;
  isAuthenticated: boolean;
  viewedProfileCount: number;
}): boolean {
  return !isAuthenticated && !dismissed && viewedProfileCount >= JOIN_PROMPT_PROFILE_THRESHOLD;
}
