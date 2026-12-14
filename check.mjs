import {statSync, readFileSync} from "node:fs";
import {resolve, dirname, relative, isAbsolute, sep} from "node:path";
import {pathToFileURL} from "node:url";

export function check(file, root = process.cwd()) {
  const issues = [];
  let fence;
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  for (const [index, raw] of lines.entries()) {
    const marker = raw.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1].startsWith(fence) && !marker[2].trim()) fence = null;
      continue;
    }
    if (fence) continue;
    const line = raw.replace(/`[^`]*`/g, "");
    for (const match of line.matchAll(/\[[^\]]*\]\((?:<([^>]+)>|([^\s()]+))(?:\s+"[^"]*")?\)/g)) {
      const target = (match[1] ?? match[2]).split(/[?#]/)[0];
      if (!target || /^(?:[a-z][\w+.-]*:|\/)/i.test(target)) continue;
      const report = msg => issues.push(file + ":" + (index+1) + " " + msg + " " + target);
      let decoded;
      try { decoded = decodeURIComponent(target); }
      catch { report("invalid encoding"); continue; }
      const path = resolve(dirname(file), decoded);
      const rel = relative(root, path);
      if (isAbsolute(rel) || rel === ".." || rel.startsWith(".." + sep)) {
        report("outside root");
        continue;
      }
      try { statSync(path); }
      catch (err) { report(err.code === "ENOENT" ? "missing" : "unreadable"); }
    }
  }
  return issues;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  for (const file of files.length ? files : ["README.md"]) {
    try {
      const issues = check(file);
      if (issues.length) {
        console.error(issues.join("\n"));
        process.exitCode = 1;
      } else console.log(file + ": OK");
    } catch (err) {
      console.error(err.message);
      process.exitCode = 2;
    }
  }
}
