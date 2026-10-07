import type { CommunityIdeaSummary } from "~/lib/community-ideas/types";

export type IdeaStage = "all" | "new" | "gathering" | "active" | "completed";

export const ideaStageOptions = [
  { label: "All stages", value: "all" },
  { label: "New", value: "new" },
  { label: "Gathering interest", value: "gathering" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
] as const satisfies readonly { label: string; value: IdeaStage }[];

export function ideaMatchesStage(idea: CommunityIdeaSummary, stage: IdeaStage) {
  if (stage === "all") {
    return true;
  }

  if (stage === "completed") {
    return idea.status === "launched" || idea.status === "closed";
  }

  if (stage === "active") {
    return idea.status === "open" && (idea.updateCount > 0 || idea.memberCount >= 5);
  }

  if (stage === "gathering") {
    return idea.status === "open" && idea.memberCount > 0 && idea.memberCount < 5;
  }

  return idea.status === "open" && idea.memberCount === 0 && idea.updateCount === 0;
}
