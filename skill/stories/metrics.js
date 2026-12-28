// B1. All deltas compare the second period with the first. Labels are plain text.
(() => {
  'use strict';
  const limit = 1e9;
  const inRange = (n, lo, hi) => Number.isFinite(n) && n >= lo && n <= hi;
  const integer = (n, lo, hi) => Number.isSafeInteger(n) && inRange(n, lo, hi);
  const opposite = (a, b) => (a < 0 && b > 0) || (a > 0 && b < 0);

  function validate(rows, keys, min, max) {
    if (!Array.isArray(rows) || !inRange(rows.length, min, max)) {
      throw new Error(min === max ? `Supply exactly ${min} rows.` : `Supply ${min} to ${max} rows.`);
    }
    for (const [i, row] of rows.entries()) {
      if (!row || typeof row !== 'object' || Array.isArray(row) ||
          Reflect.ownKeys(row).length !== keys.length || !keys.every(k => Object.hasOwn(row, k))) {
        throw new Error(`Row ${i + 1} needs exactly these fields — ${keys.join(', ')}.`);
      }
      const name = row.period;
      if (typeof name !== 'string' || !name || name.length > 80 || name !== name.trim() ||
          [...name].length > 40 || /[<>\p{C}\p{Zl}\p{Zp}]/u.test(name)) {
        throw new Error(`Row ${i + 1} needs a trimmed period label of 1 to 40 printable characters without angle brackets.`);
      }
      for (const key of keys.slice(1)) {
        if (!inRange(row[key], 0, limit)) throw new Error(`Row ${i + 1} needs a numeric ${key} from 0 to 1 billion.`);
      }
    }
  }

  // Sum decimal inputs on one integer scale so true ties cannot become reversals
  // through rounding, even when the groups contain different numbers of rows.
  function decimal(value) {
    const [mantissa, exponent = '0'] = String(value).split('e');
    const [whole, fraction = ''] = mantissa.split('.');
    return { digits: BigInt(whole + fraction), places: fraction.length - Number(exponent) };
  }

  function distribution(rows, percentile = 90) {
    validate(rows, ['period', 'value'], 20, 500);
    if (!integer(percentile, 50, 99)) throw new Error('Choose a whole percentile from 50 to 99.');
    const samples = new Map();
    for (const { period, value } of rows) {
      if (!samples.has(period)) samples.set(period, []);
      samples.get(period).push(value);
    }
    if (samples.size !== 2) throw new Error('Supply exactly two periods for the distribution.');
    const places = Math.max(...rows.map(row => decimal(row.value).places));
    const scaled = value => {
      const d = decimal(value);
      return d.digits * 10n ** BigInt(places - d.places);
    };
    const unscale = x => Number(`${x}e-${places}`);
    const sums = [];
    const groups = [...samples].map(([label, values]) => {
      const n = values.length;
      if (!inRange(n, 10, 250)) throw new Error('Each period needs 10 to 250 observations.');
      values.sort((a, b) => a - b);
      const sum = values.reduce((total, x) => total + scaled(x), 0n);
      sums.push(sum);
      const median = n % 2 ? values[(n - 1) / 2] : (values[n / 2 - 1] + values[n / 2]) / 2;
      const tail = values[Math.ceil(n * percentile / 100) - 1];
      return { label, n, mean: unscale(sum) / n, median, tail, max: values[n - 1], values };
    });
    const [a, b] = groups;
    const difference = sums[1] * BigInt(a.n) - sums[0] * BigInt(b.n);
    const meanDelta = unscale(difference) / (a.n * b.n);
    const tailDelta = unscale(scaled(b.tail) - scaled(a.tail));
    const doubledMedian = g => scaled(g.values[Math.floor((g.n-1)/2)]) + scaled(g.values[Math.floor(g.n/2)]);
    const medianDelta = unscale(doubledMedian(b)-doubledMedian(a))/2;
    return { groups, percentile, meanDelta, tailDelta, medianDelta, reversal: opposite(difference, tailDelta) };
  }

  function rate(rows, scale = 1000) {
    validate(rows, ['period', 'count', 'base'], 2, 2);
    if (![100, 1000, 10000, 1000000].includes(scale)) throw new Error('Choose a scale of 100, 1000, 10000 or 1000000.');
    if (rows[0].period === rows[1].period) throw new Error('Supply two distinct periods.');
    const groups = rows.map(({ period: label, count, base }, i) => {
      if (!integer(base, 1, limit)) throw new Error(`Row ${i + 1} needs a positive whole base.`);
      if (!integer(count, 0, base)) throw new Error(`Row ${i + 1} needs a whole count from zero to its base.`);
      return { label, count, base, rate: count * scale / base };
    });
    const [a, b] = groups;
    const countDelta = b.count - a.count;
    // Subtract before converting to a Number. Even adjacent ratios may round to the same rate.
    const cross = BigInt(b.count) * BigInt(a.base) - BigInt(a.count) * BigInt(b.base);
    const rateDelta = Number(cross) * scale / (a.base * b.base);
    const volumeEffect = (b.base - a.base) * a.count / a.base;
    const rateEffect = Number(cross) / a.base;
    return { groups, scale, countDelta, rateDelta, reversal: opposite(countDelta, cross), volumeEffect, rateEffect };
  }

  // Center differences from the first value, rescaled to avoid underflow.
  function centered(values) {
    const offsets = values.map(v => v - values[0]);
    const spread = Math.max(...offsets.map(Math.abs));
    if (!spread) return null;
    const unit = offsets.map(x => x / spread);
    const mean = unit.reduce((sum, x) => sum + x, 0) / unit.length;
    return unit.map(x => x - mean);
  }

  // Use the same set of X periods for a matched zero-delay comparison.
  function correlation(pairs) {
    const xs = centered(pairs.map(p => p.x)), ys = centered(pairs.map(p => p.y));
    let r = null;
    if (xs && ys) {
      const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
      const raw = dot(xs, ys) / Math.sqrt(dot(xs, xs) * dot(ys, ys));
      r = Math.abs(raw) < 8 * Number.EPSILON ? 0 : Math.max(-1, Math.min(1, raw));
    }
    return r;
  }

  function lag(rows, delay = 0) {
    validate(rows, ['period', 'x', 'y'], 6, 120);
    if (new Set(rows.map(row => row.period)).size !== rows.length) throw new Error('Each interval needs a unique period label.');
    const maxDelay = Math.min(12, rows.length - 4);
    if (!integer(delay, 0, maxDelay)) throw new Error(`Choose a whole delay from 0 to ${maxDelay} intervals.`);
    const n = rows.length - delay;
    const pairs = rows.slice(0, n).map(({ period: from, x }, i) => {
      const { period: to, y } = rows[i + delay];
      return { from, to, x, y };
    });
    const r = correlation(pairs);
    return { delay, pairs, r, n, maxDelay };
  }

  globalThis.Metrics = Object.freeze({ distribution, rate, lag, correlation });
})();
