import type { CapturedNetworkRequest } from "posthog-js";

/**
 * What session replay may see. Mark private values where they are rendered:
 *
 * - `data-replay="mask"` keeps the layout but replaces the text with asterisks.
 * - `data-replay="hide"` replaces the element, such as a photo or map, with an empty box.
 *
 * Everything typed into a form field is masked without a marker.
 */
const maskSelector = '[data-replay="mask"]';
const hideSelector = '[data-replay="hide"]';

/** Attributes that can repeat a masked value or link to the record behind it. */
const revealingAttributes = new Set(["alt", "aria-label", "href", "src", "title"]);

const linkAttributes = new Set(["action", "formaction", "href"]);
const linkTags = new Set(["a", "button", "form"]);

/** Page metadata repeats names and titles that are masked in the page itself. */
function isRevealingMetadata(name: string, element: ReplayElement) {
  const tagName = element.tagName.toLowerCase();

  return (
    (tagName === "meta" && name === "content") ||
    // React preloads images from the head, outside the element that hides them.
    (tagName === "link" &&
      (name === "href" || name === "imagesrcset") &&
      element.getAttribute("as") === "image")
  );
}

type ReplayElement = Pick<Element, "closest" | "getAttribute" | "tagName">;

export function maskReplayAttribute(name: string, value: string, element?: ReplayElement) {
  if (!element) {
    return value;
  }

  // Replay masks visible fields itself but records hidden ones as they are.
  if (
    name === "value" &&
    element.tagName.toLowerCase() === "input" &&
    element.getAttribute("type") === "hidden"
  ) {
    return "";
  }

  if (
    isRevealingMetadata(name, element) ||
    (revealingAttributes.has(name) && element.closest(maskSelector))
  ) {
    return "";
  }

  // Links such as the language switch carry the current page's search along.
  return linkAttributes.has(name) && linkTags.has(element.tagName.toLowerCase())
    ? stripReplayUrl(value)
    : value;
}

/** Drops the query and hash, which can hold searches for a name, email, or address. */
export function stripReplayUrl(url: string) {
  return url.replace(/[?#].*$/s, "");
}

/** Hides the search text, and the return address that can contain it, in an address. */
export function redactSearch(url: string) {
  return url.replace(/([?&](?:q|next)=)[^&#]*/g, "$1<masked>");
}

export const replayPrivacyOptions = {
  blockSelector: hideSelector,
  maskAllInputs: true,
  maskAttributeFn: maskReplayAttribute,
  // Replay also uses this function to clean the address of each recorded page.
  maskCapturedNetworkRequestFn: (request: CapturedNetworkRequest): CapturedNetworkRequest => ({
    ...request,
    name: request.name && stripReplayUrl(request.name),
    requestBody: undefined,
    requestHeaders: undefined,
    responseBody: undefined,
    responseHeaders: undefined,
  }),
  // Page titles can hold a member's name or an unpublished title.
  maskTextSelector: `${maskSelector}, title`,
};
