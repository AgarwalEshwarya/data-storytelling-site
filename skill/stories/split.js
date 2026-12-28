// Two-period rate accounting. Render labels as text. Rates and shares are fractions.
(() => {
  'use strict';
  const fields = ['period', 'segment', 'count', 'base'];
  const validLabel = s => typeof s === 'string' && s.length > 0 && s.length <= 80 &&
    s === s.trim() && [...s].length <= 40 && !/[<>\p{C}\p{Zl}\p{Zp}]/u.test(s);

  function parseIsoPeriod(label) {
    const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(label);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    if (year < 1 || month < 1 || month > 12) return null;
    if (match[3] === undefined) return { kind: 'month', key: year * 10000 + month * 100 };
    const day = Number(match[3]);
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    const maxDay = month === 2 ? (leap ? 29 : 28) : [4, 6, 9, 11].includes(month) ? 30 : 31;
    if (day < 1 || day > maxDay) return null;
    return { kind: 'day', key: year * 10000 + month * 100 + day };
  }

  function index(rows) {
    if (!Array.isArray(rows) || rows.length < 4 || rows.length > 60) {
      throw new Error('Supply two periods with 2 to 30 segments each.');
    }
    const periods = new Map();
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i], at = `Row ${i + 1}`;
      if (!row || typeof row !== 'object' || Array.isArray(row) ||
          Reflect.ownKeys(row).length !== fields.length ||
          !fields.every(key => Object.hasOwn(row, key))) {
        throw new Error(`${at} needs exactly period, segment, count and base.`);
      }
      const { period, segment, count, base } = row;
      if (!validLabel(period) || !validLabel(segment)) {
        throw new Error(`${at} needs trimmed period and segment names of 1 to 40 printable characters without angle brackets.`);
      }
      if (!Number.isSafeInteger(base) || base < 1 || base > 1e9) {
        throw new Error(`${at} needs a whole base from 1 to 1 billion.`);
      }
      if (!Number.isSafeInteger(count) || count < 0 || count > base) {
        throw new Error(`${at} needs a whole count from zero to the base.`);
      }
      if (!periods.has(period)) periods.set(period, { label: period, count: 0, base: 0, cells: new Map() });
      const group = periods.get(period);
      if (group.cells.has(segment)) throw new Error(`${at} duplicates a period and segment. Supply one row per pair.`);
      group.cells.set(segment, { count, base });
      group.count += count;
      group.base += base;
    }
    if (periods.size !== 2) throw new Error('Supply exactly two distinct periods.');
    const [first, second] = periods.values();
    if (first.cells.size !== second.cells.size || [...first.cells.keys()].some(k => !second.cells.has(k))) {
      throw new Error('Supply the same set of segments in both periods. Missing rows cannot be treated as zero.');
    }
    const p0 = parseIsoPeriod(first.label), p1 = parseIsoPeriod(second.label);
    return p0 && p1 && p0.kind === p1.kind && p0.key > p1.key ? [second, first] : [first, second];
  }

  const ratio = (n, d) => Number(n) / Number(d);
  const cell = ({ count, base }, total) => ({ count, base, rate: count / base, share: base / total });

  function analyse(rows) {
    const periods = index(rows);
    const [first, second] = periods;
    const groups = periods.map(({ label, count, base }) => ({ label, count, base, rate: count / base }));
    const B0 = BigInt(first.base), B1 = BigInt(second.base);
    const C0 = BigInt(first.count), C1 = BigInt(second.count);
    const change = C1 * B0 - C0 * B1;

    // Keep the counterfactual count sum(b1 * c0 / b0) exact across segments.
    // With at most 30 bases <= 1e9 the common denominator is at most 1e270.
    let expected = 0n, denominator = 1n;
    const segments = [];
    for (const [label, left] of first.cells) {
      const right = second.cells.get(label);
      const b0 = BigInt(left.base), b1 = BigInt(right.base);
      const c0 = BigInt(left.count), c1 = BigInt(right.count);
      expected = expected * b0 + b1 * c0 * denominator;
      denominator *= b0;
      const gap = c1 * b0 - c0 * b1;
      segments.push({
        label, before: cell(left, first.base), after: cell(right, second.base),
        delta: ratio(gap, b0 * b1),
        within: ratio(gap, b0 * B1),
        mix: ratio((b1 * B0 - b0 * B1) * c0, B0 * B1 * b0),
        countDelta: right.count - left.count
      });
    }
    const withinNumerator = C1 * denominator - expected;
    const baseDelta = second.base - first.base;
    return {
      groups, segments, countDelta: second.count - first.count,
      rateDelta: ratio(change, B0 * B1), baseDelta,
      volumeEffect: ratio(BigInt(baseDelta) * C0, B0),
      rateEffect: ratio(change, B0),
      within: ratio(withinNumerator, B1 * denominator),
      mix: ratio(expected * B0 - C0 * B1 * denominator, B0 * B1 * denominator),
      adjusted: ratio(expected, B1 * denominator),
      reversal: change * withinNumerator < 0n
    };
  }

  globalThis.Split = Object.freeze({ analyse });
})();
