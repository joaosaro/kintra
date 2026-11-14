import type { CommunityIdeaReply, CommunityIdeaUpdate } from "~/lib/community-ideas/types";

export type IdeaTimelineThread = {
  /** `null` groups replies posted before the organizer's first update. */
  update: CommunityIdeaUpdate | null;
  replies: CommunityIdeaReply[];
};

/**
 * Builds one timeline from organizer updates and member replies. Replies carry
 * no parent, so each one is nested under the latest update posted before it.
 * Threads run newest first; replies inside a thread run oldest first.
 */
export function buildIdeaTimeline(
  updates: CommunityIdeaUpdate[],
  replies: CommunityIdeaReply[],
): IdeaTimelineThread[] {
  const byTime = (a: { createdAt: string }, b: { createdAt: string }) =>
    Date.parse(a.createdAt) - Date.parse(b.createdAt);
  const threads: IdeaTimelineThread[] = [...updates]
    .sort(byTime)
    .map((update) => ({ replies: [], update }));
  const earlyReplies: CommunityIdeaReply[] = [];

  let threadIndex = -1;

  // Both lists run oldest first, so one pass finds each reply's thread.
  for (const reply of [...replies].sort(byTime)) {
    while (
      threadIndex + 1 < threads.length &&
      byTime(threads[threadIndex + 1].update ?? reply, reply) <= 0
    ) {
      threadIndex += 1;
    }

    (threadIndex >= 0 ? threads[threadIndex].replies : earlyReplies).push(reply);
  }

  threads.reverse();

  return earlyReplies.length > 0 ? [...threads, { replies: earlyReplies, update: null }] : threads;
}
