#!/usr/bin/env node
import { createHash as e } from "node:crypto";
import { copyFileSync as t, existsSync as n, mkdirSync as r, readFileSync as i, readdirSync as a, writeFileSync as o } from "node:fs";
import { dirname as s, join as c, resolve as l } from "node:path";
import { fileURLToPath as u } from "node:url";
import { homedir as d } from "node:os";
// src/lib/paths.ts
function f() {
	return process.env.HOME ?? process.env.USERPROFILE ?? d();
}
function p() {
	return process.env.CLAUDE_CONFIG_DIR ?? c(f(), ".claude");
}
function m() {
	return c(p(), "personalities");
}
function h() {
	return process.env.CLAUDE_PLUGIN_DATA_DIR ?? c(m(), "data");
}
function g() {
	return c(p(), "personality-state.json");
}
// src/install.ts
var _ = l(s(u(import.meta.url)), ".."), v = c(_, "data"), y = process.env.CLAUDE_PLUGIN_HASHES_FILE ?? c(_, "schema", "shipped-hashes.json"), b = process.argv.includes("--force"), x = h(), S = c(m(), "seeded.json"), C = g();
function w(e) {
	return n(e) ? a(e).filter((e) => e.endsWith(".json")) : [];
}
function T(t) {
	return e("sha256").update(i(t, "utf8"), "utf8").digest("hex");
}
if (r(x, { recursive: !0 }), w(x).length === 0) {
	let e = function() {
		let e = h();
		return [c(f(), ".config/claude/personalities/data"), c(f(), ".claude/personalities/data")].filter((t) => t !== e);
	}().find((e) => w(e).length > 0);
	if (e) {
		for (let n of w(e)) t(c(e, n), c(x, n));
		console.log(`Migrated personalities from ${e} to ${x}`);
	}
	let i = function() {
		let e = g();
		return [c(f(), ".config/claude/personality-state.json"), c(f(), ".claude/personality-state.json")].filter((t) => t !== e);
	}().find((e) => n(e));
	i && !n(C) && (r(s(C), { recursive: !0 }), t(i, C), console.log(`Migrated active personality from ${i}`));
}
var E = function() {
	if (!n(S)) return {};
	try {
		let e = JSON.parse(i(S, "utf8"));
		return e?.files && typeof e.files == "object" ? e.files : Array.isArray(e?.seeded) ? Object.fromEntries(e.seeded.map((e) => [e, ""])) : {};
	} catch {
		return {};
	}
}(), D = function() {
	if (!n(y)) return {};
	try {
		return JSON.parse(i(y, "utf8"));
	} catch {
		return {};
	}
}(), O = new Set(w(x)), k = w(v), A = [], j = [], M = [], N = [];
function P(e, t) {
	return E[e] && E[e] === t ? !0 : (D[e] ?? []).includes(t);
}
for (let e of k) {
	let n = c(x, e), r = T(c(v, e));
	if (!O.has(e)) {
		if (e in E && !b) {
			N.push(e);
			continue;
		}
		t(c(v, e), n), E[e] = r, A.push(e);
		continue;
	}
	let i = T(n);
	i === r ? E[e] = r : b || P(e, i) ? (t(c(v, e), n), E[e] = r, j.push(e)) : (M.push(e), e in E || (E[e] = ""));
}
{
	r(m(), { recursive: !0 });
	let e = Object.fromEntries(Object.entries(E).sort(([e], [t]) => e.localeCompare(t)));
	o(S, `${JSON.stringify({
		version: 2,
		files: e
	}, null, 2)}
`);
}
var F = (e) => e.replace(/\.json$/, "");
A.length > 0 && console.log(`Added ${A.length} personality file(s): ${A.map(F).join(", ")}`), j.length > 0 && console.log(`Updated ${j.length} unmodified personality file(s): ${j.map(F).join(", ")}`), A.length === 0 && j.length === 0 && console.log(`Personalities up to date in ${x}`), M.length > 0 && console.log(`Kept your edited version of: ${M.map(F).join(", ")}. A newer bundled version exists; overwrite with --force.`), N.length > 0 && console.log(`Left ${N.length} previously removed personality file(s) alone. Re-add them with: node dist/install.mjs --force`);
