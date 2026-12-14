import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync, writeFileSync, rmSync, mkdirSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {check} from "./check.mjs";

for (const [name, markdown, expected] of [
  ["nested relative paths", "[guide](../a%20b.md#intro)", []],
  ["angle brackets", "[guide](<../a b.md>)", []],
  ["image line numbers", "Title\n![logo](lost.png)", [":2 missing lost.png"]],
  ["external and anchor links", "[site](https://example.org) [top](#top)", []],
  ["code samples", "~~~md\n[x](fake)\n~~~\n`[x](fake)`", []],
  ["broken escape", "[x](%ZZ)", [":1 invalid encoding %ZZ"]],
  ["parent traversal", "[x](../../other)", [":1 outside root ../../other"]]
]) test(name, t => {
  const root = mkdtempSync(join(tmpdir(), "docpath-"));
  t.after(() => rmSync(root, {recursive:true, force:true}));
  mkdirSync(join(root,"docs"));
  writeFileSync(join(root,"a b.md"), "hello");
  const file = join(root,"docs","guide.md");
  writeFileSync(file, markdown);
  assert.deepEqual(check(file, root), expected.map(s => file+s));
});
