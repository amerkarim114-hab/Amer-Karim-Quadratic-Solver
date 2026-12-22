(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.QuadLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  function clean(x) { return Object.is(x, -0) ? 0 : x; }
  function solve(a, b, c) {
    if (!fin(a) || !fin(b) || !fin(c)) return { ok: false, reason: 'a, b and c must be numbers.' };
    if (a === 0) {
      if (b === 0) return { ok: false, reason: c === 0 ? 'Every x works: 0 = 0.' : 'No equation: the constant ' + c + ' is not 0.' };
      return { ok: true, kind: 'linear', roots: [clean(-c / b)], disc: null, type: 'linear' };
    }
    var D = b * b - 4 * a * c;
    var out = { ok: true, kind: 'quadratic', disc: clean(D), a: a, b: b, c: c };
    var axis = clean(-b / (2 * a));
    out.vertex = { x: axis, y: clean(a * axis * axis + b * axis + c) };
    out.sum = clean(-b / a); out.product = clean(c / a);
    out.opens = a > 0 ? 'up' : 'down';
    if (D > 0) {
      var q = -0.5 * (b + (b >= 0 ? 1 : -1) * Math.sqrt(D)); // stable form
      var r1 = q / a, r2 = c / q;
      out.type = 'two real roots';
      out.roots = [clean(Math.min(r1, r2)), clean(Math.max(r1, r2))];
    } else if (D === 0) {
      out.type = 'one repeated real root'; out.roots = [clean(-b / (2 * a))];
    } else {
      out.type = 'two complex roots';
      out.complex = [{ re: clean(-b / (2 * a)), im: Math.sqrt(-D) / (2 * Math.abs(a)) }, { re: clean(-b / (2 * a)), im: -Math.sqrt(-D) / (2 * Math.abs(a)) }];
      out.roots = [];
    }
    return out;
  }
  // factor form a(x - r1)(x - r2) text for real roots
  function factorForm(a, roots) {
    function term(r) { return r === 0 ? 'x' : '(x ' + (r < 0 ? '+ ' : '− ') + Math.abs(round(r, 4)) + ')'; }
    var head = a === 1 ? '' : (a === -1 ? '−' : round(a, 4) + ' ');
    // A repeated root must be squared. Two equal roots (including the double root at 0, which used
    // to print as "xx") went through the product branch and produced invalid text.
    if (roots.length === 1 || (roots.length === 2 && roots[0] === roots[1])) return head + term(roots[0]) + '²';
    return head + term(roots[0]) + term(roots[1]);
  }
  function round(x, dp) { var p = Math.pow(10, dp); var r = Math.round(x * p) / p; return Object.is(r, -0) ? 0 : r; }
  // solution set of a x^2 + b x + c  (>|>=|<|<=)  0, as a text string and intervals
  function inequality(a, b, c, op) {
    if (!['>', '>=', '<', '<='].includes(op)) return { ok: false, reason: 'Invalid inequality operator.' };
    if (fin(a) && fin(b) && fin(c) && a === 0 && b === 0) {
      var holds = op === '>' ? c > 0 : op === '>=' ? c >= 0 : op === '<' ? c < 0 : c <= 0;
      return { ok: true, text: holds ? 'all real x' : 'no real x' };
    }
    var s = solve(a, b, c);
    if (!s.ok) return s;
    var strict = op === '>' || op === '<', wantPos = op === '>' || op === '>=';
    if (s.kind === 'linear') {
      var r = s.roots[0];
      return { ok: true, text: 'x ' + (((b > 0) === wantPos) ? (strict ? '> ' : '≥ ') : (strict ? '< ' : '≤ ')) + round(r, 4) };
    }
    var up = a > 0;
    if (s.type === 'two real roots') {
      var r1 = s.roots[0], r2 = s.roots[1], outside = (up === wantPos);
      if (outside) return { ok: true, text: 'x ' + (strict ? '< ' : '≤ ') + round(r1, 4) + '  or  x ' + (strict ? '> ' : '≥ ') + round(r2, 4) };
      return { ok: true, text: round(r1, 4) + (strict ? ' < x < ' : ' ≤ x ≤ ') + round(r2, 4) };
    }
    if (s.type === 'one repeated real root') {
      var rr = round(s.roots[0], 4);
      if (up === wantPos) return { ok: true, text: strict ? 'all x except x = ' + rr : 'all real x' };
      return { ok: true, text: strict ? 'no real x' : 'x = ' + rr };
    }
    // complex roots: sign is that of a everywhere
    return { ok: true, text: (up === wantPos) ? 'all real x' : 'no real x' };
  }
  function evalAt(a, b, c, x) { return a * x * x + b * x + c; }
  // equation from two real roots (monic, or scaled by a)
  function fromRoots(r1, r2, a) {
    if (!fin(r1) || !fin(r2)) return null;
    a = fin(a) && a !== 0 ? a : 1;
    return { a: a, b: clean(-a * (r1 + r2)), c: clean(a * r1 * r2) };
  }
  return { solve: solve, factorForm: factorForm, inequality: inequality, evalAt: evalAt, fromRoots: fromRoots, round: round };
});
