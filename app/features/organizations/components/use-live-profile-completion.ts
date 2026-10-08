import { useCallback, useState } from "react";

import { getProfileCompletion } from "~/lib/organizations/profile-completion";

import type { FormEvent } from "react";
import type { ProfileCompletionInput } from "~/lib/organizations/profile-completion";

function readText(data: FormData, name: string) {
  const value = data.get(name);

  return typeof value === "string" ? value : "";
}

function readForm(form: HTMLFormElement): ProfileCompletionInput {
  const data = new FormData(form);

  return {
    city: readText(data, "city"),
    contactEmail: readText(data, "contactEmail"),
    description: readText(data, "description"),
    entranceCriteria: readText(data, "entranceCriteria"),
    howToJoin: readText(data, "howToJoin"),
    publicPositionStatus: readText(data, "publicPositionStatus"),
    religiousAffiliationStatus: readText(data, "religiousAffiliationStatus"),
    websiteUrl: readText(data, "websiteUrl"),
  };
}

/**
 * Tracks profile completion while the user edits an uncontrolled form. Attach
 * `formProps` to the <Form>. Selections made in custom controls render their
 * hidden inputs after the click, so clicks re-read the form on the next tick.
 */
export function useLiveProfileCompletion(
  initial: ProfileCompletionInput,
  media: {
    canAddLogo: boolean;
    canEditDisclosures: boolean;
    hasLogo: boolean;
    photoCount: number;
  },
) {
  const [input, setInput] = useState(initial);
  const refresh = useCallback((form: HTMLFormElement) => setInput(readForm(form)), []);
  const completion = getProfileCompletion({ ...input, ...media });

  return {
    completion,
    formProps: {
      onChange: (event: FormEvent<HTMLFormElement>) => refresh(event.currentTarget),
      onClick: (event: FormEvent<HTMLFormElement>) => {
        const form = event.currentTarget;

        setTimeout(() => refresh(form), 0);
      },
    },
  };
}
