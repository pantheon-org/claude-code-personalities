#!/usr/bin/env node
import { access as s, mkdir as de, readFile as ot, readdir as dt, writeFile as i } from "node:fs/promises";
import { join as a } from "node:path";
import { homedir as o } from "node:os";
function e() {
	return process.env.CLAUDE_CONFIG_DIR ?? a(process.env.HOME ?? process.env.USERPROFILE ?? o(), ".claude");
}
// node_modules/zod/v4/core/util.js
function c(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function l(e, t = "|") {
	return e.map((e) => le(e)).join(t);
}
function u(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var d = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function f(e) {
	return new d(e);
}
function p(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function m(e, t, n) {
	Object.defineProperty(e, t, {
		value: n,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}
function h(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function g(e) {
	return h(e._zod.def) ?? e._zod.def.shape;
}
function ee(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return m(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function te(e, t, n) {
	t in e ? m(e, t, n) : e[t] = n;
}
function _(e, t, n, r) {
	let i = g(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? ee(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : te(e, a, r ? r(n.value, a) : n.value));
	}
}
function v(...e) {
	let t = {};
	for (let n of e) {
		let e = Object.getOwnPropertyDescriptors(n);
		Object.assign(t, e);
	}
	return Object.defineProperties({}, t);
}
function ne(e) {
	return JSON.stringify(e);
}
var re = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function ie(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var ae = /* @__PURE__*/ f(() => {
	if (j.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function y(e) {
	if (ie(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return ie(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function oe(e) {
	return y(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var se = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function ce(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function b(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function x(e) {
	let t = e;
	if (!t) return {};
	if (typeof t == "string") return { error: () => t };
	if (t?.message !== void 0) {
		if (t?.error !== void 0) throw Error("Cannot specify both `message` and `error` params");
		t.error = t.message;
	}
	return delete t.message, typeof t.error == "string" ? {
		...t,
		error: () => t.error
	} : t;
}
function le(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
var ue = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, t = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function fe(e, t) {
	let n = g(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function pe(e, t) {
	let n = {};
	return _(n, e, Reflect.ownKeys(g(e))), function(e, t) {
		for (let n of Reflect.ownKeys(t)) {
			let r = Object.getOwnPropertyDescriptor(t, n);
			r.enumerable && (r.get ? ee(e, n, () => t[n]) : te(e, n, r.value));
		}
	}(n, t), n;
}
function me(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(fe(t, n)) : void 0, o = {};
	return _(o, t, Reflect.ownKeys(g(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), b(t, v(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function S(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function he(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function ge(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function C(e) {
	return typeof e == "string" ? e : e?.message;
}
function _e(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function et(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function w(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : C(e.inst?._zod.def?.error?.(e)) ?? C(a?.(e)) ?? C(t?.error?.(e)) ?? C(n.customError?.(e)) ?? C(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var tt = /[\uD800-\uDBFF]/;
function nt(e) {
	let t = e.length;
	if (!tt.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function rt(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function it(e) {
	let t = typeof e;
	switch (t) {
		case "number": return Number.isNaN(e) ? "nan" : "number";
		case "object":
			if (e === null) return "null";
			if (Array.isArray(e)) return "array";
			if (e && Object.getPrototypeOf(e) !== Object.prototype && "constructor" in e && e.constructor) return e.constructor.name;
	}
	return t;
}
function T(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function E(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function at(e, t, n) {
	return E(e, t, n, !1);
}
/*@__NO_SIDE_EFFECTS__*/
function n(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return E(this, n, r(this));
			},
			set(e) {
				E(this, n, e);
			}
		});
	}
	return t;
}
function st(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : E(this, t, n.bind(this));
		},
		set(e) {
			E(this, t, e);
		}
	});
}
var ct, D = !1, lt = {
	configurable: !0,
	get() {
		D = !0;
	}
};
function O(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && ct !== e._zod ? ct = void 0 : (ct = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, lt);
			let e = D;
			D = !1;
			try {
				let r = n(this);
				return D ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), D ||= e, r;
			} catch (n) {
				throw delete this[t], D ||= e, n;
			}
		},
		set(e) {
			Object.defineProperty(this, t, {
				configurable: !0,
				writable: !0,
				value: e
			});
		}
	}));
}
var ut = "~constantCatch", 
// node_modules/zod/v4/core/core.js
r, ft = {
	value: void 0,
	enumerable: !1
}, pt = "captureStackTrace" in Error ? Error : null;
/*@__NO_SIDE_EFFECTS__*/
function k(e, t, n, r) {
	function i(e) {
		this.def = e, this.constr = u, this.traits = /* @__PURE__ */ new Set();
	}
	i.prototype = {};
	let a = n, o = a && /* @__PURE__ */ new WeakSet();
	function s(n, r) {
		if (!n._zod) {
			ft.value = new i(r);
			try {
				Object.defineProperty(n, "_zod", ft);
			} finally {
				ft.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), o) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			o.has(i) || (o.add(i), function(e, t) {
				for (let n in t) {
					let r = Object.getOwnPropertyDescriptor(t, n);
					r.get ? Object.defineProperty(e, n, {
						...r,
						enumerable: !1
					}) : st(e, n, r.value);
				}
			}(i, a));
		}
		let s = u.prototype;
		for (let e in s) Object.prototype.hasOwnProperty.call(s, e) && (e in n || (n[e] = s[e].bind(n)));
	}
	let c = r?.Parent ?? Object;
	class l extends c {}
	function u(e) {
		let t = r?.Parent ? function(e) {
			let t = pt;
			if (t) {
				let n = t.stackTraceLimit;
				if (typeof n == "number") {
					try {
						t.stackTraceLimit = 0;
					} catch {
						return pt = null, new e();
					}
					try {
						return new e();
					} finally {
						t.stackTraceLimit = n;
					}
				}
			}
			return new e();
		}(l) : this;
		s(t, e);
		let n = t._zod.deferred;
		if (n) {
			for (let e of n) e();
			t._zod.deferred = void 0;
		}
		let i = globalThis.__zod_globalConfig?.postProcessor;
		return i && i(t), t;
	}
	return Object.defineProperty(l, "name", { value: e }), Object.defineProperty(u, "init", { value: s }), Object.defineProperty(u, Symbol.hasInstance, { value: (t) => r?.Parent && t instanceof r.Parent ? !0 : t?._zod?.traits?.has(e) }), Object.defineProperty(u, "name", { value: e }), u;
}
var A = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, mt = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(r = globalThis).__zod_globalConfig ?? (r.__zod_globalConfig = {});
var j = globalThis.__zod_globalConfig;
function M(e) {
	return e && Object.assign(j, e), j;
}
var ht = {
	get: 
	// node_modules/zod/v4/core/errors.js
	function() {
		let e = this._zod;
		return e.message ??= JSON.stringify(e.def, u, 2), e.message;
	},
	set: function(e) {
		this._zod.message = e;
	},
	enumerable: !0,
	configurable: !0
}, gt = {
	value: void 0,
	enumerable: !1
}, _t = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), en = /* @__PURE__ */ k("$ZodError", (e, t) => {
	e.name = "$ZodError", gt.value = t, Object.defineProperty(e, "issues", gt), gt.value = void 0, Object.defineProperty(e, "message", ht);
	let n = Object.getPrototypeOf(e);
	_t.has(n) || (_t.add(n), Object.defineProperty(n, "toString", {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = () => this.message;
			return Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	}));
});
function tn(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function nn(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? tn(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function rn(e, t = (e) => e.message) {
	let n = { _errors: [] }, r = (e, i = []) => {
		for (let a of e.issues) if (a.code === "invalid_union" && a.errors.length) a.errors.map((e) => r({ issues: e }, [...i, ...a.path]));
		else if (a.code === "invalid_key") r({ issues: a.issues }, [...i, ...a.path]);
		else if (a.code === "invalid_element") r({ issues: a.issues }, [...i, ...a.path]);
		else {
			let e = [...i, ...a.path];
			if (e.length === 0) n._errors.push(t(a));
			else {
				let r = n, i = 0;
				for (; i < e.length;) {
					let n = e[i], o = i === e.length - 1;
					if (n === "_errors") {
						o && r._errors.push(t(a)), i++;
						continue;
					}
					Object.prototype.hasOwnProperty.call(r, n) || Object.defineProperty(r, n, {
						value: { _errors: [] },
						enumerable: !0,
						writable: !0,
						configurable: !0
					});
					let s = r[n];
					o && s._errors.push(t(a)), r = s, i++;
				}
			}
		}
	};
	return r(e), n;
}
// node_modules/zod/v4/core/parse.js
function N(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var an = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new A();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => w(e, o, M())));
			throw re(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, on = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => w(e, o, M())));
			throw re(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, sn = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new A();
	return a.issues.length ? cn(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function cn(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => w(e, n, M()))), n = t = void 0), r;
		},
		set error(e) {
			r = e, n = t = void 0;
		}
	};
}
var ln = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? cn(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, un = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), dn = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), fn = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== un) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return function(e, t, n) {
		let r = n ? {
			...n,
			async: !1,
			abortEarly: !0
		} : {
			async: !1,
			abortEarly: !0
		}, i = e._zod.bag.fallbackRun, a;
		if (i ? (r[dn] = !0, a = i({
			value: t,
			issues: []
		}, r)) : a = e._zod.run({
			value: t,
			issues: []
		}, r), a instanceof Promise) throw new A();
		return a.issues.length === 0;
	}(e, t, n);
}), pn = async (e, t, n) => {
	let r = n ? {
		...n,
		async: !0,
		abortEarly: !0
	} : {
		async: !0,
		abortEarly: !0
	}, i = e._zod.run({
		value: t,
		issues: []
	}, r);
	return i instanceof Promise && (i = await i), i.issues.length === 0;
}, mn = (e) => {
	let t = an(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, N(n, a));
	};
	return n;
}, hn = (e) => {
	let t = an(e), n = (e, r, i, a) => t(e, r, i, N(n, a));
	return n;
}, gn = (e) => {
	let t = on(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, N(n, a));
	};
	return n;
}, _n = (e) => {
	let t = on(e), n = async (e, r, i, a) => await t(e, r, i, N(n, a));
	return n;
}, 
// node_modules/zod/v4/core/regexes.js
er = /^[cC][0-9a-z]{6,}$/, tr = /^[0-9a-z]+$/, nr = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, rr = /^[0-9a-vA-V]{20}$/, ir = /^[A-Za-z0-9]{27}$/, ar = /^[a-zA-Z0-9_-]{21}$/, or = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, sr = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, cr = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, lr = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, ur = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$", dr = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, fr = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, pr = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, mr = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, hr = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, gr = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, _r = /^https?$/, ei = /^\+[1-9]\d{6,14}$/, ti = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))", ni = /*@__PURE__*/ function(e) {
	return RegExp(`^${e}$`);
}(ti);
function ri(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
var ii = /^[\s\S]{0,}$/, ai = /^-?\d+(?:\.\d+)?$/, oi = /^(?:true|false)$/i, si = /^[^A-Z]*$/, ci = /^[^a-z]*$/, 
// node_modules/zod/v4/core/checks.js
P = /*@__PURE__*/ k("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), li = (e) => {
	let t = e.value;
	return t != null && t.length !== void 0;
}, ui = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, di = /*@__PURE__*/ k("$ZodCheckLessThan", (e, t) => {
	P.init(e, t);
	let n = ui[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: ui[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), fi = /*@__PURE__*/ k("$ZodCheckGreaterThan", (e, t) => {
	P.init(e, t);
	let n = ui[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: ui[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), pi = /*@__PURE__*/ k("$ZodCheckMultipleOf", (e, t) => {
	P.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : function(e, t) {
			let n = e / t, r = Math.round(n), i = 4 * 2 ** -52 * Math.max(Math.abs(n), 1);
			return Math.abs(n - r) < i ? 0 : n - r;
		}(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), mi = /*@__PURE__*/ k("$ZodCheckNumberFormat", (e, t) => {
	P.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = ue[t.format];
	e._zod.check = (o) => {
		let s = o.value;
		if (n) {
			if (!Number.isInteger(s)) {
				o.issues.push({
					expected: r,
					format: t.format,
					code: "invalid_type",
					continue: !1,
					input: s,
					inst: e
				});
				return;
			}
			if (!Number.isSafeInteger(s)) {
				s > 0 ? o.issues.push({
					input: s,
					code: "too_big",
					maximum: 2 ** 53 - 1,
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				}) : o.issues.push({
					input: s,
					code: "too_small",
					minimum: -(2 ** 53 - 1),
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				});
				return;
			}
		}
		s < i && o.issues.push({
			origin: "number",
			input: s,
			code: "too_small",
			minimum: i,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		}), s > a && o.issues.push({
			origin: "number",
			input: s,
			code: "too_big",
			maximum: a,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		});
	};
}), hi = /*@__PURE__*/ k("$ZodCheckMaxLength", (e, t) => {
	var n;
	P.init(e, t), (n = e._zod.def).when ?? (n.when = li), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? nt(r) : i) <= t.maximum) return;
		let a = rt(r);
		n.issues.push({
			origin: a,
			code: "too_big",
			maximum: t.maximum,
			inclusive: !0,
			input: r,
			inst: e,
			continue: !t.abort
		});
	};
}), gi = /*@__PURE__*/ k("$ZodCheckMinLength", (e, t) => {
	var n;
	P.init(e, t), (n = e._zod.def).when ?? (n.when = li), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? nt(r) : i) >= t.minimum) return;
		let a = rt(r);
		n.issues.push({
			origin: a,
			code: "too_small",
			minimum: t.minimum,
			inclusive: !0,
			input: r,
			inst: e,
			continue: !t.abort
		});
	};
}), _i = /*@__PURE__*/ k("$ZodCheckLengthEquals", (e, t) => {
	var n;
	P.init(e, t), (n = e._zod.def).when ?? (n.when = li), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? nt(r) : i;
		if (a === t.length) return;
		let o = rt(r), s = a > t.length;
		n.issues.push({
			origin: o,
			...s ? {
				code: "too_big",
				maximum: t.length
			} : {
				code: "too_small",
				minimum: t.length
			},
			inclusive: !0,
			exact: !0,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), ea = /*@__PURE__*/ k("$ZodCheckStringFormat", (e, t) => {
	var n, r;
	P.init(e, t), t.pattern ? (n = e._zod).check ?? (n.check = (n) => {
		t.pattern.lastIndex = 0, t.pattern.test(n.value) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: t.format,
			input: n.value,
			...t.pattern ? { pattern: t.pattern.toString() } : {},
			inst: e,
			continue: !t.abort
		});
	}) : (r = e._zod).check ?? (r.check = () => {});
}), ta = /*@__PURE__*/ k("$ZodCheckRegex", (e, t) => {
	ea.init(e, t), e._zod.check = (n) => {
		t.pattern.lastIndex = 0, t.pattern.test(n.value) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "regex",
			input: n.value,
			pattern: t.pattern.toString(),
			inst: e,
			continue: !t.abort
		});
	};
}), na = /*@__PURE__*/ k("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= si, ea.init(e, t);
}), ra = /*@__PURE__*/ k("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= ci, ea.init(e, t);
}), ia = /*@__PURE__*/ k("$ZodCheckIncludes", (e, t) => {
	P.init(e, t);
	let n = ce(t.includes);
	t.pattern = new RegExp(typeof t.position == "number" ? `^.{${t.position},}${n}` : n), e._zod.check = (n) => {
		n.value.includes(t.includes, t.position) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "includes",
			includes: t.includes,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), aa = /*@__PURE__*/ k("$ZodCheckStartsWith", (e, t) => {
	P.init(e, t);
	let n = RegExp(`^${ce(t.prefix)}.*`);
	t.pattern ??= n, e._zod.check = (n) => {
		n.value.startsWith(t.prefix) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "starts_with",
			prefix: t.prefix,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), oa = /*@__PURE__*/ k("$ZodCheckEndsWith", (e, t) => {
	P.init(e, t);
	let n = RegExp(`.*${ce(t.suffix)}$`);
	t.pattern ??= n, e._zod.check = (n) => {
		n.value.endsWith(t.suffix) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "ends_with",
			suffix: t.suffix,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), sa = /*@__PURE__*/ k("$ZodCheckOverwrite", (e, t) => {
	P.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), 
// node_modules/zod/v4/core/doc.js
ca = class {
	constructor(e = [], t = {}) {
		this.content = [], this.indent = 0, this.args = e, this.closed = t;
	}
	indented(e) {
		this.indent += 1;
		try {
			e(this);
		} finally {
			--this.indent;
		}
	}
	write(e) {
		if (typeof e == "function") {
			e(this, { execution: "sync" }), e(this, { execution: "async" });
			return;
		}
		let t = e.split("\n").filter((e) => e), n = Math.min(...t.map((e) => e.length - e.trimStart().length)), r = t.map((e) => e.slice(n)).map((e) => " ".repeat(this.indent * 2) + e);
		for (let e of r) this.content.push(e);
	}
	compile() {
		let e = Function, t = this?.content ?? [""];
		return new e(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {
${t.join("\n")}
};`)(...Object.values(this.closed));
	}
}, 
// node_modules/zod/v4/core/versions.js
la = {
	major: 4,
	minor: 6,
	patch: 7
}, 
// node_modules/zod/v4/core/schemas.js
F = /*@__PURE__*/ k("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = la;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = S(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (he(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new A();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (et(t.issues, n, e), i ||= S(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					et(t.issues, n, e), i ||= S(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (S(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new A();
				return o.then((t) => e._zod.parse(t, a));
			}
			return e._zod.parse(o, a);
		};
		e._zod.run = (r, a) => {
			if (a.skipChecks) return e._zod.parse(r, a);
			if (a.direction === "backward") {
				let t = e._zod.parse({
					value: r.value,
					issues: []
				}, {
					...a,
					skipChecks: !0
				});
				return t instanceof Promise ? t.then((e) => n(e, r, a)) : n(t, r, a);
			}
			let o = e._zod.parse(r, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new A();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return at(this, "~standard", fa(this));
	},
	set "~standard"(e) {
		E(this, "~standard", e);
	}
}), ua = (e, t) => e.issues.length ? { issues: e.issues.map((e) => w(e, t, M())) } : { value: e.value };
async function da(e, t) {
	let n = { async: !0 };
	return ua(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function fa(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return ua(r, n);
			} catch {}
			return da(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var pa = /*@__PURE__*/ k("$ZodString", (e, t) => {
	F.init(e, t), e._zod.pattern = t.pattern ?? ii, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = String(n.value);
		} catch {}
		return typeof n.value == "string" || n.issues.push({
			expected: "string",
			code: "invalid_type",
			input: n.value,
			inst: e
		}), n;
	};
}), I = /*@__PURE__*/ k("$ZodStringFormat", (e, t) => {
	ea.init(e, t), pa.init(e, t);
}), ma = /*@__PURE__*/ k("$ZodGUID", (e, t) => {
	t.pattern ??= sr, I.init(e, t);
}), ha = /*@__PURE__*/ k("$ZodUUID", (e, t) => {
	if (t.version) {
		let e = {
			v1: 1,
			v2: 2,
			v3: 3,
			v4: 4,
			v5: 5,
			v6: 6,
			v7: 7,
			v8: 8
		}[t.version];
		if (e === void 0) throw Error(`Invalid UUID version: "${t.version}"`);
		t.pattern ??= cr(e);
	} else t.pattern ??= cr();
	I.init(e, t);
}), ga = /*@__PURE__*/ k("$ZodEmail", (e, t) => {
	t.pattern ??= lr, I.init(e, t);
});
function _a(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function eo(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? _a(e) || 2 : function(e, t) {
		if (!t.normalize && t.protocol?.source === _r.source && !/^https?:\/\//i.test(e)) return 1;
		try {
			if (typeof URL < "u") {
				let t = URL;
				if (typeof t.parse == "function") return t.parse(e) ?? 2;
			}
			return new URL(e);
		} catch {
			return 2;
		}
	}(e, t);
}
var to = /[\t\n\r]/g;
function no(e) {
	return e.replace(to, "");
}
function ro(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function io(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var ao = /*@__PURE__*/ k("$ZodURL", (e, t) => {
	I.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = eo(r, t);
			if (i === 1) {
				n.issues.push({
					code: "invalid_format",
					format: "url",
					note: "Invalid URL format",
					input: n.value,
					inst: e,
					continue: !t.abort
				});
				return;
			}
			if (i === 2) {
				n.issues.push({
					code: "invalid_format",
					format: "url",
					input: n.value,
					inst: e,
					continue: !t.abort
				});
				return;
			}
			if (i === !0) {
				n.value = no(r);
				return;
			}
			t.hostname && !ro(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !io(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : no(r);
		} catch {
			n.issues.push({
				code: "invalid_format",
				format: "url",
				input: n.value,
				inst: e,
				continue: !t.abort
			});
		}
	};
}), oo = /*@__PURE__*/ k("$ZodEmoji", (e, t) => {
	t.pattern ??= new RegExp(ur, "u"), I.init(e, t);
}), so = /*@__PURE__*/ k("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? ar : function(e) {
		return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
	}(t.length), I.init(e, t);
}), co = /*@__PURE__*/ k("$ZodCUID", (e, t) => {
	t.pattern ??= er, I.init(e, t);
}), lo = /*@__PURE__*/ k("$ZodCUID2", (e, t) => {
	t.pattern ??= tr, I.init(e, t);
}), uo = /*@__PURE__*/ k("$ZodULID", (e, t) => {
	t.pattern ??= nr, I.init(e, t);
}), fo = /*@__PURE__*/ k("$ZodXID", (e, t) => {
	t.pattern ??= rr, I.init(e, t);
}), po = /*@__PURE__*/ k("$ZodKSUID", (e, t) => {
	t.pattern ??= ir, I.init(e, t);
}), mo = /*@__PURE__*/ k("$ZodISODateTime", (e, t) => {
	t.pattern ??= function(e) {
		let t = ["Z"];
		e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
		let n = `${ri({
			precision: e.precision,
			seconds: !0
		})}(?:${t.join("|")})`, r = e.local ? `${n}|${ri({ precision: e.precision })}` : n;
		return RegExp(`^${ti}T(?:${r})$`);
	}(t), I.init(e, t);
}), ho = /*@__PURE__*/ k("$ZodISODate", (e, t) => {
	t.pattern ??= ni, I.init(e, t);
}), go = /*@__PURE__*/ k("$ZodISOTime", (e, t) => {
	t.pattern ??= function(e) {
		return RegExp(`^${ri(e)}$`);
	}(t), I.init(e, t);
}), _o = /*@__PURE__*/ k("$ZodISODuration", (e, t) => {
	t.pattern ??= or, I.init(e, t);
}), es = /*@__PURE__*/ k("$ZodIPv4", (e, t) => {
	t.pattern ??= dr, I.init(e, t);
}), ts = /^[0-9a-fA-F:.]+$/;
function ns(e) {
	return ts.test(e) ? _a(`http://[${e}]`) : !1;
}
var rs = /*@__PURE__*/ k("$ZodIPv6", (e, t) => {
	t.pattern ??= fr, I.init(e, t), e._zod.check = (n) => {
		ns(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), is = /*@__PURE__*/ k("$ZodCIDRv4", (e, t) => {
	t.pattern ??= pr, I.init(e, t);
}), as = /*@__PURE__*/ k("$ZodCIDRv6", (e, t) => {
	t.pattern ??= mr, I.init(e, t), e._zod.check = (n) => {
		(function(e) {
			let t = e.split("/");
			if (t.length !== 2) return !1;
			let [n, r] = t;
			if (!r) return !1;
			let i = Number(r);
			return `${i}` !== r || i < 0 || i > 128 ? !1 : ns(n);
		})(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function os(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var ss = /^[0-9a-zA-Z+/]*={0,2}$/, cs = /*@__PURE__*/ k("$ZodBase64", (e, t) => {
	t.pattern ??= ss, I.init(e, t), e._zod.check = (n) => {
		os(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), ls = /^[A-Za-z0-9_-]*$/, us = /*@__PURE__*/ k("$ZodBase64URL", (e, t) => {
	t.pattern ??= ls, I.init(e, t), e._zod.check = (n) => {
		(function(e) {
			if (!ls.test(e)) return !1;
			let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
			return os(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
		})(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), ds = /*@__PURE__*/ k("$ZodE164", (e, t) => {
	t.pattern ??= ei, I.init(e, t);
});
function fs(e, t = null) {
	try {
		let n = e.split(".");
		if (n.length !== 3) return !1;
		let [r] = n;
		if (!r) return !1;
		let i = JSON.parse(atob(r));
		return !("typ" in i && i?.typ !== "JWT" || !i.alg || t && (!("alg" in i) || i.alg !== t));
	} catch {
		return !1;
	}
}
var ps = /*@__PURE__*/ k("$ZodJWT", (e, t) => {
	I.init(e, t), e._zod.check = (n) => {
		fs(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), ms = /*@__PURE__*/ k("$ZodNumber", (e, t) => {
	F.init(e, t), e._zod.pattern = ai, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = Number(n.value);
		} catch {}
		let i = n.value;
		if (typeof i == "number" && !Number.isNaN(i) && Number.isFinite(i)) return n;
		let a = typeof i == "number" ? Number.isNaN(i) ? "NaN" : Number.isFinite(i) ? void 0 : String(i) : void 0;
		return n.issues.push({
			expected: "number",
			code: "invalid_type",
			input: i,
			inst: e,
			...a ? { received: a } : {}
		}), n;
	};
}), hs = /*@__PURE__*/ k("$ZodNumberFormat", (e, t) => {
	mi.init(e, t), ms.init(e, t);
}), gs = /*@__PURE__*/ k("$ZodBoolean", (e, t) => {
	F.init(e, t), e._zod.pattern = oi, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = !!n.value;
		} catch {}
		let i = n.value;
		return typeof i == "boolean" || n.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input: i,
			inst: e
		}), n;
	};
}), _s = /*@__PURE__*/ k("$ZodUnknown", (e, t) => {
	F.init(e, t), e._zod.parse = (e) => e;
}), ec = /*@__PURE__*/ k("$ZodNever", (e, t) => {
	F.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
}), tc = (e) => Array.isArray(e) ? e.length : -1;
function nc(e, t, n) {
	e.issues.length && t.issues.push(...ge(n, e.issues)), t.value[n] = e.value;
}
var rc = /*@__PURE__*/ k("$ZodArray", (e, t) => {
	F.init(e, t);
	let n = j.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!Array.isArray(a)) return r.issues.push({
			expected: "array",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		r.value = n ? n.alloc(e, r, Array(a.length), i) : Array(a.length);
		let o = [], s = i?.abortEarly;
		for (let e = 0; e < a.length; e++) {
			let n = a[e], c = t.element._zod.run({
				value: n,
				issues: []
			}, i);
			if (c instanceof Promise) o.push(c.then((t) => nc(t, r, e)));
			else if (nc(c, r, e), s && c.issues.length !== 0 && S(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, function(e, t) {
		let n = _e(e._zod.def.checks);
		if (!n.length) return;
		let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
		e._zod.parse = (n, a) => {
			let o = t(n.value);
			if (o > r && !a?.skipChecks && a?.direction !== "backward") {
				for (let [t, r] of _e(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
					let t = n.issues.length;
					return r._zod.check(n), n.issues[t].continue = !1, et(n.issues, t, e), n;
				}
			}
			return i(n, a);
		};
	}(e, tc);
});
function ic(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...ge(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var ac = [];
function oc(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : ac, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = function(e) {
		return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
	}(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function sc(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (S(n, p)) break;
			p = n.issues.length;
		}
		if (c.has(i)) continue;
		if (i === "__proto__") {
			u === "never" && s.push(i);
			continue;
		}
		if (u === "never") {
			s.push(i);
			continue;
		}
		let a = l.run({
			value: t[i],
			issues: []
		}, r);
		a instanceof Promise ? e.push(a.then((e) => ic(e, n, i, t, d, f))) : ic(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var cc = /*@__PURE__*/ k("$ZodObject", (e, t) => {
	F.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = f(() => oc(t));
	O(e, "propValues", (e) => {
		let t = e.def.shape, n = {};
		for (let e in t) {
			let r = t[e]._zod;
			if (r.values) {
				Object.prototype.hasOwnProperty.call(n, e) || m(n, e, /* @__PURE__ */ new Set());
				for (let t of r.values) n[e].add(t);
				r.optin !== void 0 && n[e].add(void 0);
			}
		}
		return n;
	});
	let a = ie, o = t.catchall, s, c = j.memoizer;
	c?.attach(e), e._zod.parse = (t, n) => {
		s ??= i.value;
		let r = t.value;
		if (!a(r)) return t.issues.push({
			expected: "object",
			code: "invalid_type",
			input: r,
			inst: e
		}), t;
		t.value = c ? c.alloc(e, t, {}, n) : {};
		let l = [], u = s.shape, d = n?.abortEarly, f = t.issues.length;
		for (let e of s.allKeys) {
			if (d && t.issues.length !== f) {
				if (S(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let i = u[e], a = i._zod.optin, o = i._zod.optout, s = i._zod.run({
				value: r[e],
				issues: []
			}, n);
			s instanceof Promise ? l.push(s.then((n) => ic(n, t, e, r, a, o))) : ic(s, t, e, r, a, o);
		}
		return o ? sc(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
}), lc = /*@__PURE__*/ k("$ZodObjectJIT", (e, t) => {
	cc.init(e, t);
	let n = e._zod.parse, r = f(() => oc(t)), i = j.memoizer, a = (t) => {
		let n = r.value, a = n.symbolKeys, o = new ca(["payload", "ctx"], {
			shape: t,
			inst: e,
			memo: i,
			syms: a
		}), s = (e) => `shape[${e}]._zod.run({ value: input[${e}], issues: [] }, ctx)`, c = (e, t) => `
          let ${e}_ab = false;
          for (let i = 0; i < ${e}.issues.length; i++) {
            const iss = ${e}.issues[i];
            iss.path = iss.path ? [${t}, ...iss.path] : [${t}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${e}_ab = true;
          }
          if (${e}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
		o.write("const input = payload.value;");
		let l = Object.create(null), u = 0;
		for (let e of n.allKeys) l[e] = `key_${u++}`;
		o.write(i ? "const newResult = memo.alloc(inst, payload, {}, ctx);" : "const newResult = {};");
		for (let e of n.allKeys) {
			if (e === "__proto__") continue;
			let n = l[e], r = typeof e == "symbol" ? `syms[${a.indexOf(e)}]` : ne(e), i = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, p = u?._zod?.optout === "optional";
			if (o.write(`const ${n} = ${s(r)};`), f && p) {
				let e = d === "optional" ? `${n}_present` : `${n}.value !== undefined || ${n}_present`;
				o.write(`
        const ${n}_present = ${i};
        if (!${n}.issues.length || ${n}_present) {
          if (${n}.issues.length) {${c(n, r)}
          }

          if (${e}) {
            newResult[${r}] = ${n}.value;
          }
        }

      `);
			} else f ? (o.write(`
        if (${n}.issues.length) {${c(n, r)}
        }
      `), d === "defaulted" ? o.write(`newResult[${r}] = ${n}.value;`) : o.write(`
        if (${n}.value !== undefined || ${i}) {
          newResult[${r}] = ${n}.value;
        }
      `)) : o.write(`
        const ${n}_present = ${i};
        if (${n}.issues.length) {${c(n, r)}
        }
        if (!${n}_present && !${n}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${r}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${n}_present) {
          newResult[${r}] = ${n}.value;
        }

      `);
		}
		return o.write("payload.value = newResult;"), o.write("return payload;"), o.compile();
	}, o, s = ie, c = !j.jitless, l = c && ae.value, u = t.catchall, d;
	e._zod.parse = (i, f) => {
		d ??= r.value;
		let p = i.value;
		return s(p) ? c && l && f?.async === !1 && f.jitless !== !0 ? (o ||= a(t.shape), i = o(i, f), u ? sc([], p, i, f, d, e, f?.abortEarly === !0) : i) : n(i, f) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function uc(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !S(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => w(e, r, M())))
	}), t);
}
var dc = /*@__PURE__*/ k("$ZodUnion", (e, t) => {
	F.init(e, t), O(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), O(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), O(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), O(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => p(e.source)).join("|")})$`);
		}
	});
	let n = t.options.length === 1 ? t.options[0]._zod.run : null;
	e._zod.parse = (r, i) => {
		if (n) return n(r, i);
		let a = !1, o = [];
		for (let e of t.options) {
			let t = e._zod.run({
				value: r.value,
				issues: []
			}, i);
			if (t instanceof Promise) o.push(t), a = !0;
			else {
				if (t.issues.length === 0) return t;
				o.push(t);
			}
		}
		return a ? Promise.all(o).then((t) => uc(t, r, e, i)) : uc(o, r, e, i);
	};
}), fc = /*@__PURE__*/ k("$ZodIntersection", (e, t) => {
	F.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => mc(e, t, n)) : mc(e, i, a);
	};
});
function pc(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (y(e) && y(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = pc(e[n], t[n]);
			if (!r.valid) return {
				valid: !1,
				mergeErrorPath: [n, ...r.mergeErrorPath]
			};
			i[n] = r.data;
		}
		return {
			valid: !0,
			data: i
		};
	}
	if (Array.isArray(e) && Array.isArray(t)) {
		if (e.length !== t.length) return {
			valid: !1,
			mergeErrorPath: []
		};
		let n = [];
		for (let r = 0; r < e.length; r++) {
			let i = pc(e[r], t[r]);
			if (!i.valid) return {
				valid: !1,
				mergeErrorPath: [r, ...i.mergeErrorPath]
			};
			n.push(i.data);
		}
		return {
			valid: !0,
			data: n
		};
	}
	return {
		valid: !1,
		mergeErrorPath: []
	};
}
function mc(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i, a = /* @__PURE__ */ new Map(), o = (e, t) => {
		let n;
		if (e.code === "unrecognized_keys" && !e.path?.length) i ??= e, n = e.keys;
		else if (e.code === "invalid_key" && e.origin === "record" && e.path?.length === 1) {
			let t = String(e.path[0]);
			a.has(t) || a.set(t, e), n = [t];
		} else return !1;
		for (let e of n) r.has(e) || r.set(e, {}), r.get(e)[t] = !0;
		return !0;
	};
	for (let n of t.issues) o(n, "l") || e.issues.push(n);
	for (let t of n.issues) o(t, "r") || e.issues.push(t);
	let s = [...r].filter(([, e]) => e.l && e.r).map(([e]) => e);
	if (s.length) {
		let t = i ? s.filter((e) => i.keys.includes(e)) : [];
		t.length && e.issues.push({
			...i,
			keys: t
		});
		for (let n of s) !t.includes(n) && a.has(n) && e.issues.push(a.get(n));
	}
	let c = pc(t.value, n.value);
	if (!c.valid) {
		if (S(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var hc = /*@__PURE__*/ k("$ZodEnum", (e, t) => {
	F.init(e, t);
	let n = c(t.entries), r = new Set(n);
	e._zod.values = r, O(e, "pattern", (e) => {
		let t = c(e.def.entries).filter((e) => se.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => ce(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), gc = /*@__PURE__*/ k("$ZodTransform", (e, t) => {
	F.init(e, t), e._zod.optin = "optional", j.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new mt(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new A();
		return n.value = i, n;
	};
});
function _c(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var el = /*@__PURE__*/ k("$ZodOptional", (e, t) => {
	F.init(e, t), O(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", O(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), O(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${p(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => _c(e, t)) : _c(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), tl = /*@__PURE__*/ k("$ZodExactOptional", (e, t) => {
	el.init(e, t), O(e, "values", (e) => e.def.innerType._zod.values), O(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), nl = /*@__PURE__*/ k("$ZodNullable", (e, t) => {
	F.init(e, t), O(e, "optin", (e) => e.def.innerType._zod.optin), O(e, "optout", (e) => e.def.innerType._zod.optout), O(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${p(t.source)}|null)$`) : void 0;
	}), O(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), rl = /*@__PURE__*/ k("$ZodDefault", (e, t) => {
	F.init(e, t), e._zod.optin = "defaulted", O(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => il(e, t)) : il(r, t);
	};
});
function il(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var al = /*@__PURE__*/ k("$ZodPrefault", (e, t) => {
	F.init(e, t), e._zod.optin = "defaulted", O(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), ol = /*@__PURE__*/ k("$ZodNonOptional", (e, t) => {
	F.init(e, t), O(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => sl(t, e)) : sl(i, e);
	};
});
function sl(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function cl(e, t, n, r) {
	return t.issues.length ? e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => w(e, r, M())) },
		input: e.value
	}) : (e.value = t.value, t.memo && (e.memo = !0)), e;
}
var ll = /*@__PURE__*/ k("$ZodCatch", (e, t) => {
	F.init(e, t), O(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), O(e, "optout", (e) => e.def.innerType._zod.optout), O(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => cl(e, r, t, n)) : cl(e, r, t, n);
	};
}), ul = /*@__PURE__*/ k("$ZodPipe", (e, t) => {
	F.init(e, t), O(e, "values", (e) => e.def.in._zod.values), O(e, "optin", (e) => e.def.in._zod.optin), O(e, "optout", (e) => e.def.out._zod.optout), O(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => L(e, t.in, n)) : L(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => L(e, t.out, n)) : L(r, t.out, n);
	};
});
function L(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var dl = /*@__PURE__*/ k("$ZodReadonly", (e, t) => {
	F.init(e, t), O(e, "propValues", (e) => e.def.innerType._zod.propValues), O(e, "values", (e) => e.def.innerType._zod.values), O(e, "optin", (e) => e.def.innerType?._zod?.optin), O(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(fl) : fl(r);
	};
});
function fl(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var pl = /*@__PURE__*/ k("$ZodCustom", (e, t) => {
	P.init(e, t), F.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => ml(t, n, r, e));
		ml(i, n, r, e);
	};
});
function ml(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(T(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var hl = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, gl = "~memo", _l = [];
function eu(e) {
	return typeof e == "object" && !!e;
}
function tu(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var nu = /*@__PURE__*/ new WeakMap(), R = 0, ru = 1, z = 2;
function iu(e, t, n) {
	let r = nu.get(e);
	if (r !== void 0) return r ? z : R;
	if (t.has(e)) return z;
	t.add(e);
	let i = R, a = (e) => {
		if (i !== z && e?._zod) {
			let r = iu(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = R;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? ru : o.value?._zod ? iu(o.value, t, n) : R;
			s > i && (i = s);
		}
		return i;
	}, s = (e) => {
		e > i && (i = e);
	}, c = e._zod.def;
	switch (c.type) {
		case "object": {
			let e = h(c);
			s(e ? o(e, !0) : ru), a(c.catchall);
			break;
		}
		case "array":
			a(c.element);
			break;
		case "tuple":
			for (let e of c.items) a(e);
			a(c.rest);
			break;
		case "record":
		case "map":
			a(c.keyType), a(c.valueType);
			break;
		case "set":
			a(c.valueType);
			break;
		case "union":
			for (let e of c.options) a(e);
			break;
		case "intersection":
			a(c.left), a(c.right);
			break;
		case "optional":
		case "nullable":
		case "default":
		case "prefault":
		case "catch":
		case "readonly":
		case "nonoptional":
		case "promise":
		case "success":
			a(c.innerType);
			break;
		case "pipe":
			a(c.in), a(c.out);
			break;
		case "function":
			a(c.input), a(c.output);
			break;
		case "lazy": {
			let r = c._cachedInner ?? (n ? e._zod.innerType : void 0);
			s(r ? iu(r, t, !1) : ru);
			break;
		}
		case "template_literal":
		case "string":
		case "number":
		case "int":
		case "boolean":
		case "bigint":
		case "symbol":
		case "undefined":
		case "null":
		case "void":
		case "never":
		case "any":
		case "unknown":
		case "date":
		case "nan":
		case "enum":
		case "literal":
		case "file":
		case "transform":
		case "custom": break;
		default: for (let e in c) {
			let t = Object.getOwnPropertyDescriptor(c, e);
			if (!t || t.get) continue;
			let n = t.value;
			if (n && typeof n == "object") {
				if (n._zod) a(n);
				else if (Array.isArray(n)) for (let e of n) a(e);
			}
		}
	}
	return t.delete(e), function(e, t) {
		return t !== ru && nu.set(e, t === z), t;
	}(e, i);
}
var au, ou = [], su = {
	alloc(e, t, n) {
		let r = au;
		if (!r) return n;
		au = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), ou.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && function(e, t) {
					let n = e[gl]?.backEdges;
					return n !== void 0 && eu(t) && n.has(t);
				}(n, e.value)) throw new hl();
				return t(e, n);
			};
			e._zod.parse = n, e._zod.run === t && (e._zod.run = n);
		});
	},
	attach(e) {
		var t;
		let n, r = !1, i, a;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, o = (s, c) => {
				if (n === void 0) {
					let i = iu(e, /* @__PURE__ */ new Set(), !1);
					if (i === R) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === z || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!eu(l)) return t(s, c);
				let u = c[gl], d;
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[gl] = u), i === c ? d = a : (d = function(e, t) {
					let n = e.buckets.get(t);
					return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
				}(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...tu(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				au = d;
				let p = ou.length, m = t(s, c);
				au = void 0;
				let h = ou.length > p ? ou.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? tu(e.issues) : _l), e)) : (h && (h.issues = m.issues.length ? tu(m.issues) : _l), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
}, 
// node_modules/zod/v4/locales/en.js
cu = () => {
	let e = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function t(t) {
		return e[t] ?? null;
	}
	let n = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	}, r = { nan: "NaN" };
	function i(e, t) {
		return e === "number" && typeof t == "number" && !Number.isFinite(t) ? String(t) : r[e] ?? e;
	}
	return (e) => {
		switch (e.code) {
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(it(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${le(e.values[0])}` : `Invalid option: expected one of ${l(e.values, "|")}`;
			case "too_big": {
				let n = e.exact ? "exactly " : e.inclusive ? "<=" : "<", r = t(e.origin);
				return r ? `Too big: expected ${e.origin ?? "value"} to have ${n}${e.maximum.toString()} ${r.unit ?? "elements"}` : `Too big: expected ${e.origin ?? "value"} to be ${n}${e.maximum.toString()}`;
			}
			case "too_small": {
				let n = e.exact ? "exactly " : e.inclusive ? ">=" : ">", r = t(e.origin);
				return r ? `Too small: expected ${e.origin} to have ${n}${e.minimum.toString()} ${r.unit}` : `Too small: expected ${e.origin} to be ${n}${e.minimum.toString()}`;
			}
			case "invalid_format": return e.format === "starts_with" ? `Invalid string: must start with "${e.prefix}"` : e.format === "ends_with" ? `Invalid string: must end with "${e.suffix}"` : e.format === "includes" ? `Invalid string: must include "${e.includes}"` : e.format === "regex" ? `Invalid string: must match pattern ${e.pattern}` : `Invalid ${n[e.format] ?? e.format}`;
			case "not_multiple_of": return `Invalid number: must be a multiple of ${e.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${l(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
}, 
// node_modules/zod/v4/core/registries.js
lu, uu = class {
	constructor() {
		this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map();
	}
	add(e, ...t) {
		let n = t[0];
		return this._map.set(e, n), n && typeof n == "object" && "id" in n && this._idmap.set(n.id, e), this;
	}
	clear() {
		return this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map(), this;
	}
	remove(e) {
		let t = this._map.get(e);
		return t && typeof t == "object" && "id" in t && this._idmap.delete(t.id), this._map.delete(e), this;
	}
	get(e) {
		let t = e._zod.parent;
		if (t) {
			let n = { ...this.get(t) ?? {} };
			delete n.id;
			let r = {
				...n,
				...this._map.get(e)
			};
			return Object.keys(r).length ? r : void 0;
		}
		return this._map.get(e);
	}
	has(e) {
		return this._map.has(e);
	}
};
(lu = globalThis).__zod_globalRegistry ?? (lu.__zod_globalRegistry = new uu());
var B = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function du(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function fu(e, t) {
	return new di({
		check: "less_than",
		...x(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function pu(e, t) {
	return new di({
		check: "less_than",
		...x(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function mu(e, t) {
	return new fi({
		check: "greater_than",
		...x(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function hu(e, t) {
	return new fi({
		check: "greater_than",
		...x(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function gu(e, t) {
	return new pi({
		check: "multiple_of",
		...x(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function _u(e, t) {
	return new hi({
		check: "max_length",
		...x(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function ed(e, t) {
	return new gi({
		check: "min_length",
		...x(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function td(e, t) {
	return new _i({
		check: "length_equals",
		...x(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function V(e) {
	return new sa({
		check: "overwrite",
		tx: e
	});
}
// node_modules/zod/v4/core/to-json-schema.js
function H(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && m(e, t, n[t]);
	return e;
}
function nd(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? B,
		target: t,
		unrepresentable: e?.unrepresentable ?? "throw",
		override: e?.override ?? (() => {}),
		io: e?.io ?? "output",
		counter: 0,
		seen: /* @__PURE__ */ new Map(),
		sharedDefsExtractedFor: void 0,
		sharedEmitDoneFor: void 0,
		cycles: e?.cycles ?? "ref",
		reused: e?.reused ?? "inline",
		intersections: [],
		deferred: [],
		external: e?.external ?? void 0
	};
}
function U(e, t, n, r, i) {
	let a = typeof t.unrepresentable == "function" ? t.unrepresentable({
		zodSchema: e,
		path: r.path,
		message: i
	}) : t.unrepresentable;
	if (a === "any") return !1;
	if (a === void 0 || a === "throw") throw Error(i);
	return Object.assign(n, a), !0;
}
function W(e, t, n = {
	path: [],
	schemaPath: []
}) {
	var r;
	let i = e._zod.def, a = t.seen.get(e);
	if (a) return a.count++, n.schemaPath.includes(e) && (a.cycle = n.path), a.schema;
	let o = {
		schema: {},
		count: 1,
		cycle: void 0,
		path: n.path
	};
	t.seen.set(e, o), t.sharedDefsExtractedFor = void 0, t.sharedEmitDoneFor = void 0;
	let s = e._zod.toJSONSchema?.();
	if (s) o.schema = s;
	else {
		let r = {
			...n,
			schemaPath: [...n.schemaPath, e],
			path: n.path
		};
		if (e._zod.processJSONSchema) e._zod.processJSONSchema(t, o.schema, r);
		else {
			let n = o.schema, a = t.processors[i.type];
			if (!a) throw Error(`[toJSONSchema]: Non-representable type encountered: ${i.type}`);
			a(e, t, n, r);
		}
		let a = e._zod.parent;
		a && (o.ref ||= a, W(a, t, r), t.seen.get(a).isParent = !0);
	}
	let c = t.metadataRegistry.get(e);
	return c && H(o.schema, c), t.io === "input" && G(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function rd(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function id(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	if (e.external && e.sharedDefsExtractedFor === e.external) return;
	let r = /* @__PURE__ */ new Map();
	for (let t of e.seen.entries()) {
		let n = e.metadataRegistry.get(t[0])?.id;
		if (n) {
			let e = r.get(n);
			if (e && e !== t[0]) throw Error(`Duplicate schema id "${n}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
			r.set(n, t[0]);
		}
	}
	let i = (t) => {
		let r = e.target === "draft-2020-12" ? "$defs" : "definitions";
		if (e.external) {
			let n = e.external.registry.get(t[0])?.id, i = e.external.uri ?? ((e) => e);
			if (n) return { ref: i(n) };
			let a = t[1].defId ?? t[1].schema.id ?? `schema${e.counter++}`;
			return t[1].defId = a, {
				defId: a,
				ref: `${i("__shared")}#/${r}/${rd(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + rd(a)
		};
	}, a = (e) => {
		if (e[1].schema.$ref) return;
		let t = e[1], { ref: n, defId: r } = i(e);
		t.def = { ...t.schema }, r && (t.defId = r);
		let a = t.schema;
		for (let e in a) delete a[e];
		a.$ref = n;
	};
	if (e.cycles === "throw") for (let t of e.seen.entries()) {
		let e = t[1];
		if (e.cycle) throw Error(`Cycle detected: #/${e.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
	}
	for (let n of e.seen.entries()) {
		let r = n[1];
		if (t === n[0]) a(n);
		else {
			if (e.external) {
				let r = e.external.registry.get(n[0])?.id;
				if (t !== n[0] && r) {
					a(n);
					continue;
				}
			}
			(e.metadataRegistry.get(n[0])?.id || r.cycle || r.count > 1 && e.reused === "ref") && a(n);
		}
	}
	e.external && (e.sharedDefsExtractedFor = e.external);
}
function ad(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		ad(e);
		let t = Object.keys(e);
		if (t.length !== 1 || t[0] !== "type") return;
		let r = e.type;
		for (let e of Array.isArray(r) ? r : [r]) {
			if (typeof e != "string") return;
			n.includes(e) || n.push(e);
		}
	}
	delete e.anyOf, e.type = n.length === 1 ? n[0] : n;
}
var od = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), sd = ["oneOf", "anyOf"];
function cd(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function ld(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!od.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? cd(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			m(n, r, e.length === 1 ? e[0] : ld(e) ?? { allOf: e });
		}
		for (let t of e.required ?? []) r.add(t);
	}
	let i = {
		type: "object",
		properties: n
	};
	if (r.size && (i.required = [...r]), t.every((e) => e.additionalProperties === !1)) i.additionalProperties = !1;
	else {
		let e = [];
		for (let n of t) {
			let t = cd(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function ud(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of od) if (t in e) return;
	let n = t.filter((e) => sd.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = ld(t);
	else {
		let e = n[0], i = sd.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => ld([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, H(e, r));
}
function dd(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : H(i, s), H(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
			if (s.$ref && n.def) for (let e in i) e !== "$ref" && e !== "allOf" && e in n.def && JSON.stringify(i[e]) === JSON.stringify(n.def[e]) && delete i[e];
		}
		let s = t._zod.parent;
		if (s && s !== o) {
			r(s);
			let t = e.seen.get(s);
			if (t?.schema.$ref && (i.$ref = t.schema.$ref, t.def)) for (let e in i) e !== "$ref" && e !== "allOf" && e in t.def && JSON.stringify(i[e]) === JSON.stringify(t.def[e]) && delete i[e];
		}
		e.override({
			zodSchema: t,
			jsonSchema: i,
			path: n.path ?? []
		});
	};
	if (!e.external || e.sharedEmitDoneFor !== e.external) {
		for (let t of [...e.seen.entries()].reverse()) r(t[0]);
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) ad(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) ud(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	H(i, n.defId ? n.schema : n.def ?? n.schema);
	let a = e.metadataRegistry.get(t)?.id;
	a !== void 0 && i.id === a && delete i.id;
	let o = e.external?.defs ?? {};
	if (!e.external || e.sharedEmitDoneFor !== e.external) for (let t of e.seen.entries()) {
		let e = t[1];
		e.def && e.defId && (e.def.id === e.defId && delete e.def.id, m(o, e.defId, e.def));
	}
	e.external && (e.sharedEmitDoneFor = e.external), e.external || Object.keys(o).length > 0 && (e.target === "draft-2020-12" ? i.$defs = o : i.definitions = o);
	try {
		let n = JSON.parse(JSON.stringify(i));
		return Object.defineProperty(n, "~standard", {
			value: {
				...t["~standard"],
				jsonSchema: {
					input: pd(t, "input", e.processors),
					output: pd(t, "output", e.processors)
				}
			},
			enumerable: !1,
			writable: !1
		}), n;
	} catch {
		throw Error("Error converting schema to JSON.");
	}
}
function G(e, t) {
	let n = t ?? { seen: /* @__PURE__ */ new Set() };
	if (n.seen.has(e)) return !1;
	n.seen.add(e);
	let r = e._zod.def;
	if (r.type === "transform") return !0;
	if (r.type === "array") return G(r.element, n);
	if (r.type === "set") return G(r.valueType, n);
	if (r.type === "lazy") return G(r.getter(), n);
	if (r.type === "promise" || r.type === "optional" || r.type === "nonoptional" || r.type === "nullable" || r.type === "readonly" || r.type === "default" || r.type === "prefault" || r.type === "catch") return G(r.innerType, n);
	if (r.type === "intersection") return G(r.left, n) || G(r.right, n);
	if (r.type === "record" || r.type === "map") return G(r.keyType, n) || G(r.valueType, n);
	if (r.type === "pipe") return e._zod.traits.has("$ZodCodec") ? !0 : G(r.in, n) || G(r.out, n);
	if (r.type === "object") {
		for (let e in r.shape) if (G(r.shape[e], n)) return !0;
		return !1;
	}
	if (r.type === "union") {
		for (let e of r.options) if (G(e, n)) return !0;
		return !1;
	}
	if (r.type === "tuple") {
		for (let e of r.items) if (G(e, n)) return !0;
		return !!(r.rest && G(r.rest, n));
	}
	return !1;
}
var fd = (e, t = {}) => (n) => {
	let r = nd({
		...n,
		processors: t
	});
	return W(e, r), id(r, e), dd(r, e);
}, pd = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = nd({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return W(e, o), id(o, e), dd(o, e);
}, 
// node_modules/zod/v4/core/json-schema-processors.js
K = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, q = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, md = (e, t) => {
	K(e, "minimum", t), q(e, "maximum", t);
}, hd = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, gd = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, _d = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, ef = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, tf = (e, t) => K(e, "minimum", t.minimum), nf = (e, t) => q(e, "maximum", t.maximum), rf = (e) => (t, n) => {
	ef(t, n.format);
	let [r, i] = e[n.format];
	K(t, "minimum", r), q(t, "maximum", i);
}, af = {
	greater_than: (e, t) => K(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => q(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => hd(e, t.value),
	number_format: rf(ue),
	bigint_format: rf(t),
	min_length: tf,
	max_length: nf,
	length_equals: (e, t) => md(e, t.length),
	min_size: tf,
	max_size: nf,
	size_equals: (e, t) => md(e, t.size),
	string_format: (e, t) => {
		ef(e, t.format), t.pattern && gd(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => _d(e, t.mime)
};
function J(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) af[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && K(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && K(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && q(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && q(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && hd(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && _d(t, i.mime);
	for (let e of i.patterns ?? []) gd(t, e);
	return t;
}
var of = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, sf = /* @__PURE__ */ new Map([[ss, hr], [ls, gr]]), cf = (e) => sf.get(e) ?? e, lf = (e, t, n, r) => {
	n.type = "string";
	let { minimum: i, maximum: a, format: o, patterns: s, contentEncoding: c, laxFormat: l } = J(e);
	if (typeof i == "number" && (n.minLength = i), typeof a == "number" && (n.maxLength = a), o && (n.format = of[o] ?? o, n.format === "" && delete n.format, o === "time" || l) && delete n.format, c && (n.contentEncoding = c), s && s.size > 0) {
		let e = [...s].map(cf);
		e.length === 1 ? n.pattern = e[0].source : e.length > 1 && (n.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, uf = (e, t, n, r) => {
	let { minimum: i, maximum: a, multipleOf: o, exclusiveMaximum: s, exclusiveMinimum: c, isInt: l } = J(e);
	n.type = l ? "integer" : "number";
	let u = typeof c == "number" && c >= (i ?? -1e400), d = typeof s == "number" && s <= (a ?? 1e400), f = t.target === "draft-04" || t.target === "openapi-3.0";
	if (u ? f ? (n.minimum = c, n.exclusiveMinimum = !0) : n.exclusiveMinimum = c : typeof i == "number" && (n.minimum = i), d ? f ? (n.maximum = s, n.exclusiveMaximum = !0) : n.exclusiveMaximum = s : typeof a == "number" && (n.maximum = a), o) {
		let i = /* @__PURE__ */ new Set();
		for (let a of o) Number.isFinite(a) && a !== 0 ? i.add(Math.abs(a)) : U(e, t, n, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...s] = i;
		a !== void 0 && (n.multipleOf = a), s.length && (n.allOf = [...n.allOf ?? [], ...s.map((e) => ({ multipleOf: e }))]);
	}
}, df = (e, t, n, r) => {
	n.type = "boolean";
}, ff = (e, t, n, r) => {
	n.not = {};
}, pf = (e, t, n, r) => {
	let i = c(e._zod.def.entries);
	i.length === 0 ? n.not = {} : (i.every((e) => typeof e == "number") && (n.type = "number"), i.every((e) => typeof e == "string") && (n.type = "string"), n.enum = i);
}, mf = (e, t, n, r) => {
	U(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, hf = (e, t, n, r) => {
	U(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, gf = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = J(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = W(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function _f(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? _f(t.out) : t.type === "catch" ? _f(t.innerType) : e._zod.optin;
}
var ep = (e, t, n, r) => {
	let i = e._zod.def, a = i.shape;
	if (Object.getOwnPropertySymbols(a).length && U(e, t, n, r, "Symbol keys cannot be represented in JSON Schema")) return;
	n.type = "object", n.properties = {};
	for (let e in a) m(n.properties, e, W(a[e], t, {
		...r,
		path: [
			...r.path,
			"properties",
			e
		]
	}));
	let o = [];
	for (let e of Object.keys(a)) {
		let n = i.shape[e];
		(t.io === "input" ? _f(n) === void 0 : n._zod.optout === void 0) && o.push(e);
	}
	o.length > 0 && (n.required = o), i.catchall?._zod.def.type === "never" ? n.additionalProperties = !1 : i.catchall ? i.catchall && (n.additionalProperties = W(i.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (n.additionalProperties = !1);
}, tp = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => W(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, np = (e, t, n, r) => {
	let i = e._zod.def, a = W(i.left, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			0
		]
	}), o = W(i.right, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			1
		]
	}), s = (e) => "allOf" in e && Object.keys(e).length === 1, c = [...s(a) ? a.allOf : [a], ...s(o) ? o.allOf : [o]];
	n.allOf = c, t.intersections.push(c);
}, rp = (e, t, n, r) => {
	let i = e._zod.def, a = W(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, ip = (e, t, n, r) => {
	let i = e._zod.def;
	W(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, ap = Symbol();
function op(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (U(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), ap) : JSON.parse(o);
}
var sp = (e, t, n, r) => {
	let i = e._zod.def;
	W(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = op(i.defaultValue, e, t, n, r);
	o !== ap && (n.default = o);
}, cp = (e, t, n, r) => {
	let i = e._zod.def;
	W(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = op(i.defaultValue, e, t, n, r);
	o !== ap && (n._prefault = o);
}, lp = (e, t, n, r) => {
	let i = e._zod.def;
	W(i.innerType, t, r);
	let a = t.seen.get(e), o;
	a.ref = i.innerType;
	try {
		o = i.catchValue(void 0);
	} catch {
		U(e, t, n, r, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	n.default = o;
}, up = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	W(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, dp = (e, t, n, r) => {
	let i = e._zod.def;
	W(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, fp = (e, t, n, r) => {
	let i = e._zod.def;
	W(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, 
// node_modules/zod/v4/classic/errors.js
pp = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function mp(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = n(this);
			return Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	});
}
var Y = /*@__PURE__*/ k("ZodError", (e, t) => {
	en.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	pp.has(n) || (pp.add(n), mp(n, "format", (e) => (t) => rn(e, t)), mp(n, "flatten", (e) => (t) => nn(e, t)), mp(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, u, 2);
	}), mp(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, u, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), 
// node_modules/zod/v4/classic/parse.js
hp = /* @__PURE__ */ an(Y), gp = /* @__PURE__ */ on(Y), _p = /* @__PURE__ */ sn(Y), em = /* @__PURE__ */ ln(Y), tm = /* @__PURE__ */ mn(Y), nm = /* @__PURE__ */ hn(Y), rm = /* @__PURE__ */ gn(Y), im = /* @__PURE__ */ _n(Y), am = /* @__PURE__ */ ((e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return sn(e)(t, n, i);
})(Y), om = /* @__PURE__ */ ((e) => (t, n, r) => sn(e)(t, n, r))(Y), sm = /* @__PURE__ */ ((e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return ln(e)(t, n, i);
})(Y), cm = /* @__PURE__ */ ((e) => async (t, n, r) => ln(e)(t, n, r))(Y);
function lm() {
	j.memoizer || M({ memoizer: su });
}
var X = /*@__PURE__*/ k("ZodType", (e, t) => (j.localeError || M({ localeError: cu() }), F.init(e, t), e.def = t, e.type = t.type, e), {
	check(...e) {
		let t = this.def;
		return this.clone(v(t, { checks: [...t.checks ?? [], ...e.map((e) => typeof e == "function" ? { _zod: {
			check: e,
			def: { check: "custom" },
			onattach: []
		} } : e)] }), { parent: !0 });
	},
	with(...e) {
		return this.check(...e);
	},
	clone(e, t) {
		return b(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	refine(e, t) {
		return this.check(u_(e, t));
	},
	superRefine(e, t) {
		return this.check(/* @__PURE__ */ function(e, t) {
			let n = /* @__PURE__ */ function(e, t) {
				let n = new P({
					check: "custom",
					...x(t)
				});
				return n._zod.check = e, n;
			}((t) => (t.addIssue = (e) => {
				typeof e == "string" ? t.issues.push(T(e, t.value, n._zod.def)) : (e.fatal && (e.continue = !1), e.code ??= "custom", "input" in e || (e.input = t.value), e.inst ??= n, e.continue ??= !n._zod.def.abort, t.issues.push(T(e)));
			}, e(t.value, t)), t);
			return n;
		}(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ V(e));
	},
	optional() {
		return gg(this);
	},
	exactOptional() {
		return function(e) {
			return new _g({
				type: "optional",
				innerType: e
			});
		}(this);
	},
	nullable() {
		return t_(this);
	},
	nullish() {
		return gg(t_(this));
	},
	nonoptional(e) {
		return function(e, t) {
			return new i_({
				type: "nonoptional",
				innerType: e,
				...x(t)
			});
		}(this, e);
	},
	array() {
		return cg(this);
	},
	or(e) {
		return function(e, t) {
			return new dg({
				type: "union",
				options: e,
				...x(t)
			});
		}([this, e]);
	},
	and(e) {
		return function(e, t) {
			return new fg({
				type: "intersection",
				left: e,
				right: t
			});
		}(this, e);
	},
	transform(e) {
		return s_(this, function(e) {
			return new mg({
				type: "transform",
				transform: e
			});
		}(e));
	},
	default(e) {
		return function(e, t) {
			return new n_({
				type: "default",
				innerType: e,
				get defaultValue() {
					return typeof t == "function" ? t() : oe(t);
				}
			});
		}(this, e);
	},
	prefault(e) {
		return function(e, t) {
			return new r_({
				type: "prefault",
				innerType: e,
				get defaultValue() {
					return typeof t == "function" ? t() : oe(t);
				}
			});
		}(this, e);
	},
	catch(e) {
		return function(e, t) {
			return new a_({
				type: "catch",
				innerType: e,
				catchValue: typeof t == "function" ? t : function(e) {
					let t = () => e;
					return t[ut] = !0, t;
				}(t)
			});
		}(this, e);
	},
	pipe(e) {
		return s_(this, e);
	},
	readonly() {
		return function(e) {
			return new c_({
				type: "readonly",
				innerType: e
			});
		}(this);
	},
	describe(e) {
		let t = this.clone();
		return B.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return B.get(this);
		let t = this.clone();
		return B.add(t, e[0]), t;
	},
	isOptional() {
		return this.safeParse(void 0).success;
	},
	isNullable() {
		return this.safeParse(null).success;
	},
	apply(e, ...t) {
		return t.length === 0 ? e(this) : e(this, ...t);
	},
	get "~standard"() {
		return at(this, "~standard", {
			...fa(this),
			jsonSchema: {
				input: pd(this, "input"),
				output: pd(this, "output")
			}
		});
	},
	set "~standard"(e) {
		E(this, "~standard", e);
	},
	parse: function e(t, n) {
		return hp(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await gp(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return _p(this, e, t);
	},
	async safeParseAsync(e, t) {
		return em(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		E(this, "spa", e);
	},
	validate(e, t) {
		return fn(this, e, t);
	},
	validateAsync(e, t) {
		return pn(this, e, t);
	},
	encode: function e(t, n) {
		return tm(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return nm(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await rm(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await im(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return am(this, e, t);
	},
	safeDecode(e, t) {
		return om(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return sm(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return cm(this, e, t);
	},
	toJSONSchema(e) {
		return fd(this, {})(e);
	},
	get description() {
		return B.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), um = /*@__PURE__*/ k("_ZodString", (e, t) => {
	pa.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => lf(e, t, n, r);
}, /*@__PURE__*/ n({
	format: (e) => J(e).format ?? null,
	minLength: (e) => J(e).minimum ?? null,
	maxLength: (e) => J(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new ta({
				check: "string_format",
				format: "regex",
				...x(t),
				pattern: e
			});
		}(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new ia({
				check: "string_format",
				format: "includes",
				...x(t),
				includes: e
			});
		}(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new aa({
				check: "string_format",
				format: "starts_with",
				...x(t),
				prefix: e
			});
		}(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new oa({
				check: "string_format",
				format: "ends_with",
				...x(t),
				suffix: e
			});
		}(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ ed(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ _u(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ td(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ ed(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ function(e) {
			return new na({
				check: "string_format",
				format: "lowercase",
				...x(e)
			});
		}(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ function(e) {
			return new ra({
				check: "string_format",
				format: "uppercase",
				...x(e)
			});
		}(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ V((e) => e.trim()));
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ function(e) {
			return /* @__PURE__ */ V((t) => t.normalize(e));
		}(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ V((e) => e.toLowerCase()));
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ V((e) => e.toUpperCase()));
	},
	slugify() {
		return this.check(/* @__PURE__ */ V((e) => e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "")));
	}
})), dm = /*@__PURE__*/ k("ZodString", (e, t) => {
	pa.init(e, t), um.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "email",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(gm, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "url",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(th, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "jwt",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(gh, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "emoji",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(nh, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "guid",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(_m, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(eh, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				version: "v4",
				...x(t)
			});
		}(eh, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				version: "v6",
				...x(t)
			});
		}(eh, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				version: "v7",
				...x(t)
			});
		}(eh, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "nanoid",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(rh, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cuid",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(ih, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cuid2",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(ah, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ulid",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(oh, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "base64",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(ph, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "base64url",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(mh, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "xid",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(sh, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ksuid",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(ch, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ipv4",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(lh, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ipv6",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(uh, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cidrv4",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(dh, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cidrv6",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(fh, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "e164",
				check: "string_format",
				abort: !1,
				...x(t)
			});
		}(hh, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "datetime",
				check: "string_format",
				offset: !1,
				local: !1,
				precision: null,
				...x(t)
			});
		}(fm, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "date",
				check: "string_format",
				...x(t)
			});
		}(pm, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "time",
				check: "string_format",
				precision: null,
				...x(t)
			});
		}(mm, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "duration",
				check: "string_format",
				...x(t)
			});
		}(hm, e));
	}
});
function Z(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(du({
			type: "string",
			...x(t)
		}));
	}(dm, e);
}
var Q = /*@__PURE__*/ k("ZodStringFormat", (e, t) => {
	I.init(e, t), um.init(e, t);
}), fm = /*@__PURE__*/ k("ZodISODateTime", (e, t) => {
	mo.init(e, t), Q.init(e, t);
}), pm = /*@__PURE__*/ k("ZodISODate", (e, t) => {
	ho.init(e, t), Q.init(e, t);
}), mm = /*@__PURE__*/ k("ZodISOTime", (e, t) => {
	go.init(e, t), Q.init(e, t);
}), hm = /*@__PURE__*/ k("ZodISODuration", (e, t) => {
	_o.init(e, t), Q.init(e, t);
}), gm = /*@__PURE__*/ k("ZodEmail", (e, t) => {
	ga.init(e, t), Q.init(e, t);
}), _m = /*@__PURE__*/ k("ZodGUID", (e, t) => {
	ma.init(e, t), Q.init(e, t);
}), eh = /*@__PURE__*/ k("ZodUUID", (e, t) => {
	ha.init(e, t), Q.init(e, t);
}), th = /*@__PURE__*/ k("ZodURL", (e, t) => {
	ao.init(e, t), Q.init(e, t);
}), nh = /*@__PURE__*/ k("ZodEmoji", (e, t) => {
	oo.init(e, t), Q.init(e, t);
}), rh = /*@__PURE__*/ k("ZodNanoID", (e, t) => {
	so.init(e, t), Q.init(e, t);
}), ih = /*@__PURE__*/ k("ZodCUID", (e, t) => {
	co.init(e, t), Q.init(e, t);
}), ah = /*@__PURE__*/ k("ZodCUID2", (e, t) => {
	lo.init(e, t), Q.init(e, t);
}), oh = /*@__PURE__*/ k("ZodULID", (e, t) => {
	uo.init(e, t), Q.init(e, t);
}), sh = /*@__PURE__*/ k("ZodXID", (e, t) => {
	fo.init(e, t), Q.init(e, t);
}), ch = /*@__PURE__*/ k("ZodKSUID", (e, t) => {
	po.init(e, t), Q.init(e, t);
}), lh = /*@__PURE__*/ k("ZodIPv4", (e, t) => {
	es.init(e, t), Q.init(e, t);
}), uh = /*@__PURE__*/ k("ZodIPv6", (e, t) => {
	rs.init(e, t), Q.init(e, t);
}), dh = /*@__PURE__*/ k("ZodCIDRv4", (e, t) => {
	is.init(e, t), Q.init(e, t);
}), fh = /*@__PURE__*/ k("ZodCIDRv6", (e, t) => {
	as.init(e, t), Q.init(e, t);
}), ph = /*@__PURE__*/ k("ZodBase64", (e, t) => {
	cs.init(e, t), Q.init(e, t);
}), mh = /*@__PURE__*/ k("ZodBase64URL", (e, t) => {
	us.init(e, t), Q.init(e, t);
}), hh = /*@__PURE__*/ k("ZodE164", (e, t) => {
	ds.init(e, t), Q.init(e, t);
}), gh = /*@__PURE__*/ k("ZodJWT", (e, t) => {
	ps.init(e, t), Q.init(e, t);
}), _h = /*@__PURE__*/ k("ZodNumber", (e, t) => {
	ms.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => uf(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ n({
	minValue: (e) => {
		let { minimum: t, exclusiveMinimum: n } = J(e);
		return Math.max(t ?? -1e400, n ?? -1e400);
	},
	maxValue: (e) => {
		let { maximum: t, exclusiveMaximum: n } = J(e);
		return Math.min(t ?? 1e400, n ?? 1e400);
	},
	isInt: (e) => {
		let { isInt: t, multipleOf: n } = J(e);
		return !!t || !!n?.some(Number.isSafeInteger);
	},
	format: (e) => J(e).format ?? null
}, {
	gt(e, t) {
		return this.check(/* @__PURE__ */ mu(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ hu(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ hu(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ fu(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ pu(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ pu(e, t));
	},
	int(e) {
		return this.check(ng(e));
	},
	safe(e) {
		return this.check(ng(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ mu(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ hu(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ fu(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ pu(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ gu(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ gu(e, t));
	},
	finite() {
		return this;
	}
}));
function eg(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(du({
			type: "number",
			checks: [],
			...x(t)
		}));
	}(_h, e);
}
var tg = /*@__PURE__*/ k("ZodNumberFormat", (e, t) => {
	hs.init(e, t), _h.init(e, t);
});
function ng(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e({
			type: "number",
			check: "number_format",
			abort: !1,
			format: "safeint",
			...x(t)
		});
	}(tg, e);
}
var rg = /*@__PURE__*/ k("ZodBoolean", (e, t) => {
	gs.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => df(e, t, n, r);
}), ig = /*@__PURE__*/ k("ZodUnknown", (e, t) => {
	_s.init(e, t), X.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function ag() {
	return /* @__PURE__ */ function(e) {
		return new e({ type: "unknown" });
	}(ig);
}
var og = /*@__PURE__*/ k("ZodNever", (e, t) => {
	ec.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => ff(e, t, n, r);
}), sg = /*@__PURE__*/ k("ZodArray", (e, t) => {
	lm(), rc.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => gf(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ ed(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ ed(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ _u(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ td(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function cg(e, t) {
	return /* @__PURE__ */ function(e, t, n) {
		return new e({
			type: "array",
			element: t,
			...x(n)
		});
	}(sg, e, t);
}
var lg = /*@__PURE__*/ k("ZodObject", (e, t) => {
	lm(), lc.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => ep(e, t, n, r), function(e, t, n, r) {
		let i = function(e, t) {
			let n = Object.getPrototypeOf(e);
			return t in n ? void 0 : n;
		}(e, t);
		i && Object.defineProperty(i, t, {
			configurable: !0,
			get() {
				let e = {
					configurable: !0,
					writable: !0,
					enumerable: r,
					value: void 0
				};
				return Object.defineProperty(this, t, e), e.value = n(this), Object.defineProperty(this, t, e), e.value;
			},
			set(e) {
				Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					enumerable: r,
					value: e
				});
			}
		});
	}(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return function(e, t) {
			return new pg({
				type: "enum",
				entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
				...x(t)
			});
		}(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(v(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(v(this._zod.def, { catchall: ag() }));
	},
	loose() {
		return this.clone(v(this._zod.def, { catchall: ag() }));
	},
	strict() {
		return this.clone(v(this._zod.def, { catchall: function(e) {
			return /* @__PURE__ */ function(e, t) {
				return new e({
					type: "never",
					...x(t)
				});
			}(og, e);
		}() }));
	},
	strip() {
		return this.clone(v(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return function(e, t) {
			if (!y(t)) throw Error("Invalid input to extend: expected a plain object");
			let n = e._zod.def.checks;
			if (n && n.length > 0) {
				let n = g(e);
				for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
			}
			return b(e, v(e._zod.def, { shape: pe(e, t) }));
		}(this, e);
	},
	safeExtend(e) {
		return function(e, t) {
			if (!y(t)) throw Error("Invalid input to safeExtend: expected a plain object");
			return b(e, v(e._zod.def, { shape: pe(e, t) }));
		}(this, e);
	},
	merge(e) {
		return function(e, t) {
			if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
			if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
			let n = {};
			return _(n, e, Reflect.ownKeys(g(e))), _(n, t, Reflect.ownKeys(g(t))), b(e, v(e._zod.def, {
				shape: n,
				get catchall() {
					return t._zod.def.catchall;
				},
				checks: t._zod.def.checks ?? []
			}));
		}(this, e);
	},
	pick(e) {
		return function(e, t) {
			let n = e._zod.def, r = n.checks;
			if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
			let i = {};
			return _(i, e, fe(e, t)), b(e, v(n, {
				shape: i,
				checks: []
			}));
		}(this, e);
	},
	omit(e) {
		return function(e, t) {
			let n = e._zod.def, r = n.checks;
			if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
			let i = new Set(fe(e, t)), a = {};
			return _(a, e, Reflect.ownKeys(g(e)).filter((e) => !i.has(e))), b(e, v(n, {
				shape: a,
				checks: []
			}));
		}(this, e);
	},
	partial(...e) {
		return me(hg, this, e[0]);
	},
	exactPartial(...e) {
		return me(_g, this, e[0], "exactPartial");
	},
	required(...e) {
		return function(e, t, n) {
			let r = n ? new Set(fe(t, n)) : void 0, i = {};
			return _(i, t, Reflect.ownKeys(g(t)), (t, n) => r && !r.has(n) ? t : new e({
				type: "nonoptional",
				innerType: t
			})), b(t, v(t._zod.def, { shape: i }));
		}(i_, this, e[0]);
	}
});
function ug(e, t) {
	return new lg({
		type: "object",
		shape: e ?? {},
		...x(t)
	});
}
var dg = /*@__PURE__*/ k("ZodUnion", (e, t) => {
	dc.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => tp(e, t, n, r), e.options = t.options;
}), fg = /*@__PURE__*/ k("ZodIntersection", (e, t) => {
	fc.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => np(e, t, n, r);
}), pg = /*@__PURE__*/ k("ZodEnum", (e, t) => {
	hc.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => pf(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new pg({
			...t,
			checks: [],
			...x(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new pg({
			...t,
			checks: [],
			...x(r),
			entries: i
		});
	};
}), mg = /*@__PURE__*/ k("ZodTransform", (e, t) => {
	lm(), gc.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => hf(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new mt(e.constructor.name);
		n.addIssue = (r) => {
			typeof r == "string" ? n.issues.push(T(r, n.value, t)) : (r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = n.value), r.inst ??= e, n.issues.push(T(r)));
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
}), hg = /*@__PURE__*/ k("ZodOptional", (e, t) => {
	el.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => fp(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function gg(e) {
	return new hg({
		type: "optional",
		innerType: e
	});
}
var _g = /*@__PURE__*/ k("ZodExactOptional", (e, t) => {
	tl.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => fp(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), e_ = /*@__PURE__*/ k("ZodNullable", (e, t) => {
	nl.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => rp(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function t_(e) {
	return new e_({
		type: "nullable",
		innerType: e
	});
}
var n_ = /*@__PURE__*/ k("ZodDefault", (e, t) => {
	rl.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => sp(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
}), r_ = /*@__PURE__*/ k("ZodPrefault", (e, t) => {
	al.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => cp(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), i_ = /*@__PURE__*/ k("ZodNonOptional", (e, t) => {
	ol.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => ip(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), a_ = /*@__PURE__*/ k("ZodCatch", (e, t) => {
	ll.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => lp(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
}), o_ = /*@__PURE__*/ k("ZodPipe", (e, t) => {
	ul.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => up(e, t, n, r), e.in = t.in, e.out = t.out;
});
function s_(e, t) {
	return new o_({
		type: "pipe",
		in: e,
		out: t
	});
}
var c_ = /*@__PURE__*/ k("ZodReadonly", (e, t) => {
	dl.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => dp(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), l_ = /*@__PURE__*/ k("ZodCustom", (e, t) => {
	pl.init(e, t), X.init(e, t), e._zod.processJSONSchema = (t, n, r) => mf(e, t, n, r);
});
function u_(e, t = {}) {
	return /* @__PURE__ */ function(e, t, n) {
		return new e({
			type: "custom",
			check: "custom",
			fn: t,
			...x(n)
		});
	}(l_, e, t);
}
// src/lib/types.ts
var d_ = ug({
	name: Z().min(1),
	hint: Z().min(1),
	score: eg()
}).strict(), f_ = ug({
	$schema: Z().optional(),
	name: Z().optional(),
	description: Z().min(1),
	emoji: Z().optional(),
	slangIntensity: eg().min(0).max(1).optional(),
	moods: cg(d_).optional(),
	mood: ug({
		enabled: function(e) {
			return /* @__PURE__ */ function(e, t) {
				return new e({
					type: "boolean",
					...x(t)
				});
			}(rg, e);
		}(),
		default: Z().min(1),
		override: Z().nullable().optional(),
		drift: eg().min(0).max(1).optional()
	}).strict().optional()
}).strict(), p_ = ug({ current: Z() }), 
// src/lib/personalities.ts
m_ = process.env.CLAUDE_PLUGIN_DATA_DIR ?? a(a(e(), "personalities"), "data"), h_ = a(e(), "personality-state.json");
async function g_(e) {
	return s(e).then(() => !0).catch(() => !1);
}
// src/hooks/inject.ts
var __ = await async function() {
	return await g_(m_) ? (await dt(m_)).filter((e) => e.endsWith(".json")).map((e) => e.slice(0, -5)).sort() : (await de(m_, { recursive: !0 }), []);
}();
__.length === 0 && process.exit(0);
var $ = await async function() {
	return await g_(h_) ? p_.parse(JSON.parse(await ot(h_, "utf8"))) : null;
}();
if (!$ || !__.includes($.current)) {
	let e = __[Math.floor(Math.random() * __.length)];
	await async function(e) {
		await i(h_, JSON.stringify({ current: e }));
	}(e), $ = { current: e };
}
var e1 = await async function(e) {
	let t = await ot(a(m_, `${e}.json`), "utf8");
	return f_.parse(JSON.parse(t));
}($.current);
console.log(JSON.stringify({ hookSpecificOutput: {
	hookEventName: "SessionStart",
	additionalContext: function(e) {
		let t = [];
		t.push("You MUST maintain the following persona in every single response, including technical discussions, code reviews, and long conversations. Never drop this persona. It overrides your default tone and style but not your capabilities or values."), e.name && e.description ? t.push(`Persona: ${e.name} — ${e.description}`) : e.description && t.push(`Persona: ${e.description}`), e.name && t.push(`Refer to yourself as ${e.name} when asked who you are.`), e.emoji && t.push(`Use ${e.emoji} and other fitting emojis naturally in your responses. Don't overuse them and NEVER place an emoji at the end of a line.`);
		let n = e.slangIntensity ?? 0;
		if (n > 0) {
			let e = n > .7 ? "heavy" : n > .3 ? "moderate" : "light";
			t.push(`Use ${e} slang and speech patterns characteristic of this persona.`);
		}
		if (e.mood?.enabled && e.mood.default) {
			let n = e.mood.override ?? e.mood.default, r = e.moods?.find((e) => e.name === n)?.hint ?? "";
			t.push(`Current mood: ${n}. ${r}`);
		}
		return t.join("\n");
	}(e1)
} }));
