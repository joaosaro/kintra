import assert from "node:assert/strict";
import test from "node:test";

import {
  maskReplayAttribute,
  redactSearch,
  replayPrivacyOptions,
  stripReplayUrl,
} from "~/lib/replay-privacy";

import type { CapturedNetworkRequest } from "posthog-js";

function element({ masked = false, tagName = "A", type = null as string | null } = {}) {
  return {
    closest: () => (masked ? {} : null),
    getAttribute: () => type,
    tagName,
  } as unknown as Element;
}

test("replay hides attributes that repeat a masked value", () => {
  const masked = element({ masked: true });

  assert.equal(maskReplayAttribute("title", "Sofia Almeida", masked), "");
  assert.equal(maskReplayAttribute("href", "/en/members/1", masked), "");
  assert.equal(maskReplayAttribute("class", "avatar", masked), "avatar");
  assert.equal(maskReplayAttribute("title", "Close", element()), "Close");
  assert.equal(
    maskReplayAttribute("href", "/en/login?next=%2Fen%3Fq%3DSofia", element()),
    "/en/login",
  );
});

test("replay hides the value of hidden inputs", () => {
  const hidden = element({ tagName: "INPUT", type: "hidden" });

  assert.equal(maskReplayAttribute("value", "sofia@example.org", hidden), "");
  assert.equal(maskReplayAttribute("name", "q", hidden), "q");
});

test("replay drops queries, hashes, bodies, and headers from recorded addresses", () => {
  assert.equal(
    stripReplayUrl("https://kintrae.org/en/admin/users?q=sofia%40example.org#top"),
    "https://kintrae.org/en/admin/users",
  );

  const request = replayPrivacyOptions.maskCapturedNetworkRequestFn({
    name: "https://kintrae.org/api/geocode/address?q=Rua",
    requestBody: "private",
  } as CapturedNetworkRequest);

  assert.equal(request.name, "https://kintrae.org/api/geocode/address");
  assert.equal(request.requestBody, undefined);
});

test("page views keep the address but not the search text", () => {
  assert.equal(
    redactSearch("https://kintrae.org/en/admin/users?tab=users&q=sofia%40example.org&role=all"),
    "https://kintrae.org/en/admin/users?tab=users&q=<masked>&role=all",
  );
  assert.equal(
    redactSearch("https://kintrae.org/en/login?next=%2Fen%3Fq%3DSofia"),
    "https://kintrae.org/en/login?next=<masked>",
  );
});

test("replay hides page metadata and preloaded images", () => {
  const image = {
    ...element({ tagName: "LINK" }),
    getAttribute: (name: string) => (name === "as" ? "image" : null),
  } as unknown as Element;

  assert.equal(
    maskReplayAttribute("content", "Sofia Almeida - Kintrae", element({ tagName: "META" })),
    "",
  );
  assert.equal(maskReplayAttribute("href", "https://example.org/avatar.png", image), "");
  assert.equal(
    maskReplayAttribute("href", "/assets/app.css", element({ tagName: "LINK" })),
    "/assets/app.css",
  );
});
