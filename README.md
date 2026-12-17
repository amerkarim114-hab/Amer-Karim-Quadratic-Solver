<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim - Quadratic Solver

Quadratic equations and inequalities for Thanawiya algebra: roots (real, repeated or complex), the
discriminant, the vertex, the sum and product of the roots, the factor form, and the solution set of
an inequality. Every answer on the page comes from `lib.js`, the file the test suite runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Quadratic-Solver/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Quadratic-Solver

## Worked examples the tests assert

- **x² − 5x + 6:** discriminant 1, roots **2 and 3**, sum 5, product 6, vertex **(2.5, −0.25)**,
  opens up, factor form `(x − 2)(x − 3)`.
- **2x² + 3x − 2:** roots **−2 and 0.5**.
- **x² − 4x + 4:** one repeated root, **2**, discriminant 0.
- **x² + 1:** two complex roots, **±i**.
- **0x² + 2x − 4:** recognised as linear, root **2**.
- **x² − 10⁸x + 1:** roots about **10⁸** and **10⁻⁸**. The small root survives because the solver uses
  the numerically stable form, not the naive formula that loses it to cancellation.
- Inequalities for x² − 5x + 6: `> 0` gives **x < 2 or x > 3**, `< 0` gives **2 < x < 3**, and the
  non-strict versions use ≤ and ≥. With −x² + 5x − 6 the two regions swap, as they must.
- x² > 0 gives **all x except x = 0**; x² ≥ 0 gives **all real x**; x² < 0 gives **no real x**;
  x² + 1 > 0 gives **all real x**.

## A real bug this pass found and fixed

The factor form was built from the roots one factor at a time, so a double root at zero printed as
**`xx`** instead of `x²`, and two equal roots printed as `(x − 2)(x − 2)` instead of `(x − 2)²`. The
repeated root is now squared, including with a leading coefficient (`2 x²`). A regression test pins
all three cases.

## Tests

```bash
npm test          # node --test, 13 groups
```

Covered: two real roots with discriminant, sum, product, vertex and direction; a leading coefficient
other than 1; the repeated root; complex roots and their conjugates; the linear and degenerate cases
(no equation, every x, non-numbers); the stable formula on the 10⁸ case; factor form including the
regression; inequalities with two roots, with a negative leading coefficient, with no real roots,
with a repeated root, and the ones that are really linear; `evalAt`; rebuilding from roots with and
without a scale; and 300 seeded random quadratics where every root is checked by substituting it back
and the sum and product are checked against −b/a and c/a.

## Layout

```
index.html   the page: equation inputs, roots, vertex, factor form, inequality solver
lib.js       the library (UMD: browser global QuadLib, or require in Node)
test/        node:test suite against lib.js
```

## Limits

- Real coefficients only; complex answers are reported as a conjugate pair, not as a full complex
  arithmetic.
- Inequalities are solved exactly at the roots; the text uses four decimal places.
- Factor form is printed for real roots only.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).
