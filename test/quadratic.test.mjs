import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Q = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("two real roots: x squared - 5x + 6", () => {
  const s = Q.solve(1, -5, 6);
  assert.equal(s.ok, true);
  assert.equal(s.type, "two real roots");
  assert.deepEqual(s.roots, [2, 3]);
  close(s.disc, 1, 1e-12, "discriminant");
  close(s.sum, 5, 1e-12, "sum of roots");
  close(s.product, 6, 1e-12, "product of roots");
  assert.deepEqual(s.vertex, { x: 2.5, y: -0.25 });
  assert.equal(s.opens, "up");
});

test("a leading coefficient that is not 1: 2x squared + 3x - 2", () => {
  const s = Q.solve(2, 3, -2);
  assert.deepEqual(s.roots, [-2, 0.5]);
  close(s.sum, -1.5, 1e-12, "sum");
  close(s.product, -1, 1e-12, "product");
  assert.equal(s.opens, "up");
  assert.equal(Q.solve(-1, 5, -6).opens, "down");
});

test("one repeated root: x squared - 4x + 4", () => {
  const s = Q.solve(1, -4, 4);
  assert.equal(s.type, "one repeated real root");
  assert.deepEqual(s.roots, [2]);
  close(s.disc, 0, 1e-12, "discriminant is zero");
});

test("complex roots: x squared + 1", () => {
  const s = Q.solve(1, 0, 1);
  assert.equal(s.type, "two complex roots");
  assert.deepEqual(s.roots, []);
  close(s.complex[0].re, 0, 1e-12, "real part");
  close(s.complex[0].im, 1, 1e-12, "imaginary part");
  close(s.complex[1].im, -1, 1e-12, "conjugate");
});

test("linear and degenerate cases", () => {
  const lin = Q.solve(0, 2, -4);
  assert.equal(lin.kind, "linear");
  assert.deepEqual(lin.roots, [2]);
  assert.equal(Q.solve(0, 0, 0).ok, false);
  assert.equal(Q.solve(0, 0, 5).ok, false);
  assert.equal(Q.solve(NaN, 1, 1).ok, false);
});

test("the stable formula keeps the small root when the big one is huge", () => {
  const s = Q.solve(1, -1e8, 1);
  assert.equal(s.type, "two real roots");
  close(s.roots[1], 1e8, 1, "large root");
  assert.ok(s.roots[0] > 0 && s.roots[0] < 1e-6, `small root should be near 1e-8, got ${s.roots[0]}`);
  close(s.roots[0] * s.roots[1], 1, 1e-6, "product of roots is c/a");
});

test("factor form", () => {
  assert.equal(Q.factorForm(1, [2, 3]), "(x − 2)(x − 3)");
  assert.equal(Q.factorForm(1, [-2, 0.5]), "(x + 2)(x − 0.5)");
  assert.equal(Q.factorForm(2, [1, -1]), "2 (x − 1)(x + 1)");
  assert.equal(Q.factorForm(1, [2]), "(x − 2)²");
  assert.equal(Q.factorForm(1, [0, 0]), "x²");
  assert.equal(Q.factorForm(2, [0, 0]), "2 x²", "a double root at zero with a coefficient");
  assert.equal(Q.factorForm(1, [2, 2]), "(x − 2)²", "two equal roots are a square");
});

test("inequalities with two roots", () => {
  assert.match(Q.inequality(1, -5, 6, ">").text, /x < 2.*or.*x > 3/);
  assert.match(Q.inequality(1, -5, 6, "<").text, /2 < x < 3/);
  assert.match(Q.inequality(1, -5, 6, ">=").text, /x ≤ 2.*or.*x ≥ 3/);
  assert.match(Q.inequality(1, -5, 6, "<=").text, /2 ≤ x ≤ 3/);
});

test("inequalities with a negative leading coefficient flip the regions", () => {
  assert.match(Q.inequality(-1, 5, -6, ">").text, /2 < x < 3/);
  assert.match(Q.inequality(-1, 5, -6, "<").text, /x < 2.*or.*x > 3/);
});

test("inequalities with no real roots and with a repeated root", () => {
  assert.equal(Q.inequality(1, 0, 1, ">").text, "all real x");
  assert.equal(Q.inequality(1, 0, 1, "<").text, "no real x");
  assert.equal(Q.inequality(-1, 0, -1, ">").text, "no real x");
  assert.equal(Q.inequality(1, 0, 0, ">").text, "all x except x = 0");
  assert.equal(Q.inequality(1, 0, 0, ">=").text, "all real x");
  assert.equal(Q.inequality(1, 0, 0, "<").text, "no real x");
  assert.equal(Q.inequality(1, 0, 0, "<=").text, "x = 0");
});

test("inequalities that are really linear", () => {
  assert.equal(Q.inequality(0, 2, -4, ">").text, "x > 2");
  assert.equal(Q.inequality(0, -2, 4, ">").text, "x < 2");
});

test("evaluating and rebuilding from roots", () => {
  close(Q.evalAt(1, -5, 6, 4), 2, 1e-12, "at x = 4");
  const rebuilt = Q.fromRoots(2, 3);
  assert.deepEqual(rebuilt, { a: 1, b: -5, c: 6 });
  assert.deepEqual(Q.solve(rebuilt.a, rebuilt.b, rebuilt.c).roots, [2, 3]);
  const scaled = Q.fromRoots(2, 3, 4);
  assert.deepEqual(scaled, { a: 4, b: -20, c: 24 });
  assert.equal(Q.fromRoots(NaN, 3), null);
});

test("every solved root really zeroes the expression", () => {
  let seed = 424242;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 300; i += 1) {
    const a = 0.5 + rnd() * 9;
    const b = -10 + rnd() * 20;
    const c = -10 + rnd() * 20;
    const s = Q.solve(a, b, c);
    if (s.type === "two real roots" || s.type === "one repeated real root") {
      for (const r of s.roots) {
        const residual = Math.abs(Q.evalAt(a, b, c, r));
        const scale = Math.abs(a * r * r) + Math.abs(b * r) + Math.abs(c) + 1;
        assert.ok(residual / scale < 1e-9, `root ${r} residual ${residual} for a=${a} b=${b} c=${c}`);
      }
      close(s.roots.reduce((x, y) => x + y, 0), -b / a, 1e-9, "sum of roots");
      close(s.roots.reduce((x, y) => x * y, 1), c / a, 1e-9, "product of roots");
    }
  }
});
