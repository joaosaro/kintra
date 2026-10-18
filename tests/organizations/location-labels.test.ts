import assert from "node:assert/strict";
import test from "node:test";

import { getShortLocationLabel } from "../../app/lib/organizations/location-labels";

test("metropolitan area labels shorten to AM", () => {
  assert.equal(getShortLocationLabel("Área Metropolitana de Lisboa"), "AM Lisboa");
  assert.equal(getShortLocationLabel("Área Metropolitana do Porto"), "AM Porto");
  assert.equal(getShortLocationLabel("Área Metropolitana da Coimbra"), "AM Coimbra");
});

test("other location labels are left as they are", () => {
  assert.equal(getShortLocationLabel("Coimbra"), "Coimbra");
  assert.equal(getShortLocationLabel("Lisbon Metropolitan Area"), "Lisbon Metropolitan Area");
});
