import test from "node:test";
import assert from "node:assert/strict";
import { formatDistance } from "./app.mjs";

test("jarak memakai satuan kilometer", () => {
  assert.equal(formatDistance(3.25), "3,3 km");
});
import { filterRows } from "./operations.mjs";
test("filter status dan ID",()=>{
  const rows=[{id:1,status:"new"},{id:2,status:"delivered"}];
  assert.deepEqual(filterRows(rows,["id","status"]," DELI "),[rows[1]]);
  assert.deepEqual(filterRows(rows,["id"],"3"),[]);
});
