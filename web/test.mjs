import test from "node:test";
import assert from "node:assert/strict";
import { formatDistance } from "./app.mjs";

test("jarak memakai satuan kilometer", () => {
  assert.equal(formatDistance(3.25), "3,3 km");
});
