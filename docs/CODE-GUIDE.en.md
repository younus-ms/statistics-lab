# Code guide — Statistics Lab

This explains every file and every part, and how to add a new station. The source itself carries Arabic
comments above each function and each formula.

## 1) The files

| File | What it does |
|------|--------------|
| `template.html` | Page shell with four build-time placeholders (`{{STYLES}}`, `{{CORE}}`, `{{MATH}}`, `{{STATIONS}}`). No external references at all. |
| `styles.css` | All styling: colours, grid, cards, control panel, station rail. |
| `core.js` | Engine: station registry, language, hash routing, controls (slider/segmented/toggle/select/button), canvas stage, metric tiles, index page. |
| `stats-math.js` | Mathematics: distributions, critical values, tests, regression, time series, seeded RNG. |
| `draw.js` | Canvas plotting: axes, grid, bars, lines, areas, text, legend. |
| `stations/station-NN-*.js` | One station per file. |
| `build.mjs` | Inlines everything into `Statistics-Lab.html`. |
| `test/reference-checks.mjs` | Checks the maths against published tables. |
| `selftest.sh` | Opens every station in headless Chrome and reads back a summary (was the canvas drawn? any JS error?). |

## 2) How a station works

```js
LAB.define({
  id, num, category, icon, title, subtitle, card, fact, tryThis, source,
  init: function (api) { /* build the UI and the drawing */ }
});
```

`init` receives an `api` object:

| Member | Use |
|--------|-----|
| `api.stage({ratio})` | Creates the canvas and handles device pixel ratio and resizing. Returns `{ctx, w, h}`. |
| `api.metric({label, unit})` | A tile in the "real numbers" strip. Returns `.set(value)` and `.tone(color)`. |
| `api.ui.slider/segmented/toggle/select/button/text` | Control-panel widgets, each returning a handle. |
| `api.setTakeaway(html)` | The one-line conclusion under the station. |
| `api.onRedraw(fn)` | **Required:** registers the draw function; it is called whenever the canvas is resized (resizing clears a canvas). |
| `api.anim(fn)` | Continuous animation loop, `fn(dt, t)`. |
| `api.S` / `api.D` | The maths library and the drawing helpers. |
| `api.t(ar, en)` / `api.pick({ar, en})` | Bilingual strings. |

## 3) Formulas ↔ functions

| Formula | Function in `stats-math.js` |
|---------|------------------------------|
| Mean, median, variance (n−1) | `S.mean` · `S.median` · `S.variance` / `S.sd` |
| Quantiles, IQR | `S.quantile` · `S.iqr` |
| Skewness, kurtosis | `S.skew` · `S.kurt` |
| Φ(z), critical z | `S.normalCdf` · `S.normalInv` |
| t, χ², F (cdf and inverse) | `S.tCdf`/`S.tInv` · `S.chi2Cdf`/`S.chi2Inv` · `S.fCdf`/`S.fInv` |
| Binomial, Poisson | `S.binomPmf`/`S.binomCdf` · `S.poissonPmf`/`S.poissonCdf` |
| t tests (one sample, two sample, paired) | `S.tTest1` · `S.tTest2` · `S.tTestPaired` |
| ANOVA, Kruskal–Wallis | `S.anova1` · `S.kruskal` |
| Mann–Whitney, Wilcoxon, sign test | `S.mannWhitney` · `S.wilcoxon` · `S.signTest` |
| Pearson, Spearman, regression | `S.pearson` · `S.spearman` · `S.linreg` |
| Moving average, exponential smoothing, ACF | `S.movingAvg` · `S.expSmooth` · `S.acf` |
| Seeded randomness | `S.rng(seed)` with `.normal()`, `.exp()`, `.int()` |

## 4) Adding a station

1. Create `stations/station-101-short-name.js` starting with `LAB.define({...})` and `num: 101`.
2. Pick a `category` from `LAB.CATS` in `core.js` (or add one there).
3. Write `title`, `card`, `fact`, `tryThis` in both languages and a real `source`.
4. In `init`: build `api.stage`, register `api.onRedraw(draw)`, call `draw()` at the end.
5. Any new numeric constant needs its source in the comment and in `SOURCES.md`, plus a check in
   `test/reference-checks.mjs`.
6. Run `node build.mjs` then `./selftest.sh 101` — `drawn=` must be above zero and `err=` empty.

## 5) Build and test

```bash
node build.mjs                     # → Statistics-Lab.html
node test/reference-checks.mjs     # 33 reference values
./selftest.sh 10                   # summary of stations 1..10
./shot.sh 9 ar shots/s9.png 1080   # screenshot one station
```

## 6) Deliberate design decisions

- **One offline file:** no web fonts, no libraries; every icon is inline SVG.
- **Numbers are computed, not copied:** critical values come from the distribution function itself, so no
  table goes stale and every figure can be re-derived.
- **Seeded randomness:** each station produces the same numbers on every run, which is what makes the
  automated check possible.
- **Each station registers its draw function:** resizing a canvas clears it, and without the registration
  the stage would stay blank after a resize.
- **Language persists on the device:** `localStorage` key `stl.lang`, Arabic by default, overridable with
  `?lang=en`.
