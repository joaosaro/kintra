import type { IconName } from "~/components/icons";
import type { CommunityIdeaParticipationType } from "~/lib/community-ideas/types";

type IdeaNeedPresentation = {
  description:
    | "Come along and take part."
    | "Help plan and run it."
    | "Give some time when help is needed."
    | "Lend or suggest a place to meet."
    | "Share something you know how to do.";
  icon: IconName;
};

/** How each participation type is presented as a need on an idea. */
export const ideaNeedPresentation: Record<CommunityIdeaParticipationType, IdeaNeedPresentation> = {
  attend: { description: "Come along and take part.", icon: "people" },
  offer_skills: { description: "Share something you know how to do.", icon: "toolbox" },
  offer_space: { description: "Lend or suggest a place to meet.", icon: "home" },
  organize: { description: "Help plan and run it.", icon: "clipboard" },
  volunteer: { description: "Give some time when help is needed.", icon: "heart" },
};
