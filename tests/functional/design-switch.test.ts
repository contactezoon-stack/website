import assert from "node:assert/strict";
import { test } from "node:test";
import { designPath, requestedDesign, usesDesignV2 } from "../../src/v2/switch";

test("classic design stays the default until SITE_DESIGN is v2", () => {
  assert.equal(usesDesignV2({ preview: null }), false);
  assert.equal(usesDesignV2({ preview: null, configured: "v2" }), true);
});

test("preview choice wins over the default in both directions", () => {
  assert.equal(usesDesignV2({ preview: "new" }), true);
  assert.equal(usesDesignV2({ preview: "old", configured: "v2" }), false);
  assert.equal(requestedDesign("anything"), null);
});

test("English visitors always get the classic design", () => {
  assert.equal(usesDesignV2({ preview: "new", configured: "v2", locale: "en" }), false);
});

test("only public pages are mapped", () => {
  assert.equal(designPath("/"), "/v2");
  assert.equal(designPath("/workers/KFR-PH-101"), "/v2/workers/KFR-PH-101");
  assert.equal(designPath("/requirements"), "/v2/procedures");
  for (const path of ["/admin", "/admin/workers", "/unknown", "/workers/a/b"]) assert.equal(designPath(path), null);
});
