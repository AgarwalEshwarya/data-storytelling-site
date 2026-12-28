// B3 v1. Cohort names are plain text. Render them with textContent.
(() => {
  'use strict';
  const keys = ['cohort', 'age', 'base', 'count'];
  const mappingKeys = ['cohortColumn', 'ageColumn', 'baseColumn', 'countColumn'];
  const integer = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;

  function indexRows(rows) {
    if (!Array.isArray(rows) || rows.length > 242) throw new Error('Supply up to 242 cohort rows.');
    const groups = new Map();
    const ages = new Set();
    for (const [i, row] of rows.entries()) {
      const at = `Row ${i + 1}`;
      if (row === null || typeof row !== 'object' || Array.isArray(row) ||
          !keys.every(key => Object.hasOwn(row, key)) || Object.keys(row).length !== 4) {
        throw new Error(`${at} needs cohort, age, base and count.`);
      }
      const { cohort, age, base, count } = row;
      if (typeof cohort !== 'string' || !cohort || cohort.length > 100 || cohort !== cohort.trim() ||
          [...cohort].length > 50 || /[\p{C}\p{Zl}\p{Zp}]/u.test(cohort)) {
        throw new Error(`${at} needs a trimmed cohort name of 1 to 50 printable characters.`);
      }
      if (!integer(age, 0, 120)) throw new Error(`${at} needs a whole age from 0 to 120.`);
      if (!integer(base, 1, 1e8)) throw new Error(`${at} needs a whole base from 1 to 100,000,000.`);
      if (count !== null && !integer(count, 0, base)) {
        throw new Error(`${at} needs a whole count from zero to the base, or a blank for unknown.`);
      }
      if (!groups.has(cohort)) groups.set(cohort, { base, byAge: new Map(), latest: null });
      const group = groups.get(cohort);
      if (base !== group.base) throw new Error(`${at} changes the base within a cohort.`);
      if (group.byAge.has(age)) throw new Error(`${at} duplicates a cohort and age.`);
      group.byAge.set(age, row);
      ages.add(age);
      if (count !== null && (!group.latest || group.latest.age < age)) group.latest = row;
    }
    if (groups.size !== 2) throw new Error('Supply exactly two named cohorts.');
    return { groups, ages: [...ages].sort((a, b) => a - b) };
  }

  // Cross products can exceed the safe integer limit even when both bases are valid.
  function gap(left, right) {
    const a = BigInt(left.base), b = BigInt(right.base);
    return [100n * (BigInt(right.count) * a - BigInt(left.count) * b), a * b];
  }

  function classify(pair, threshold) {
    if (!pair) return 'missing';
    const [num, den] = gap(pair.left, pair.right);
    if (!num) return 'tie';
    // Interpret the supplied decimal threshold in percentage points, including scientific notation.
    const [mantissa, exponent = '0'] = String(threshold).split('e');
    const [whole, fraction = ''] = mantissa.split('.');
    const scale = 10n ** BigInt(fraction.length - Number(exponent));
    if ((num < 0n ? -num : num) * scale < BigInt(whole + fraction) * den) return 'small';
    return num > 0n ? 'up' : 'down';
  }

  // Conditional target only. Reuse the exact comparator for the smallest qualifying count.
  function minimumAbove(left, base, threshold) {
    if (!integer(base, 1, 1e8) || !integer(left?.base, 1, 1e8) || !integer(left.count, 0, left.base)
        || !Number.isFinite(threshold) || threshold <= 0 || threshold > 100) throw Error('Supply a reference and a positive threshold.');
    const qualifies = count => classify({left, right:{base, count}}, threshold) === 'up';
    if (!qualifies(base)) return null;
    let lo = 1, hi = base;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (qualifies(mid)) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  }

  function analyze(rows, { age = null, threshold = 0 } = {}) {
    if (age !== null && !integer(age, 0, 120)) throw new Error('Choose a whole age from 0 to 120.');
    if (!Number.isFinite(threshold) || threshold < 0 || threshold > 100) {
      throw new Error('Use a threshold from 0 to 100 percentage points.');
    }
    const { groups, ages } = indexRows(rows);
    const [a, b] = groups.values();
    const pairs = [];
    for (const t of ages) {
      const left = a.byAge.get(t), right = b.byAge.get(t);
      if (left?.count == null || right?.count == null) continue;
      const [num, den] = gap(left, right);
      pairs.push({ age: t, left, right, delta: Number(num) / Number(den) });
    }
    // No substitution when a specific age was requested. Never rank by size of gap.
    const ranked = pairs.filter(p => p.age > 0 || p.age === age).sort((x, y) =>
      Number(y.age === age) - Number(x.age === age) || y.age - x.age);
    const selected = (age === null ? ranked[0] : ranked.find(p => p.age === age)) ?? null;
    return {
      names: [...groups.keys()], ages, latest: [a.latest, b.latest], pairs, selected,
      status: classify(selected, threshold), ranked
    };
  }

  function parseLine(line, lineNumber, expectedCount) {
    const fields = [];
    const field = /(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y;
    for (;;) {
      const match = field.exec(line);
      if (!match) throw new Error(`Line ${lineNumber} has invalid CSV quotes. Use one record per line.`);
      fields.push(match[1]?.replaceAll('""', '"') ?? match[2]);
      if (!match[3] || (expectedCount !== null && fields.length > expectedCount)) break;
    }
    if (expectedCount !== null && fields.length !== expectedCount) {
      throw new Error(expectedCount === 4
        ? `Line ${lineNumber} needs four fields. Leave unknown counts blank.`
        : `Line ${lineNumber} needs ${expectedCount} fields to match the header.`);
    }
    return fields;
  }

  function validateMapping(mapping) {
    if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping)) {
      throw new Error(`Invalid mapping: expected an object with keys ${mappingKeys.join(', ')}.`);
    }
    const provided = Object.keys(mapping);
    const missing = mappingKeys.filter(k => !Object.hasOwn(mapping, k));
    const unknown = provided.filter(k => !mappingKeys.includes(k));
    if (missing.length || unknown.length) {
      throw new Error(`Invalid mapping keys. Expected exactly ${mappingKeys.join(', ')}${missing.length ? `; missing: ${missing.join(', ')}` : ''}${unknown.length ? `; unexpected: ${unknown.join(', ')}` : ''}.`);
    }
    const resolved = {};
    const seen = new Set();
    for (const key of mappingKeys) {
      const value = mapping[key];
      if (typeof value !== 'string' || !value.trim() || value !== value.trim()) {
        throw new Error(`Invalid mapping: ${key} must be a non-empty trimmed column name.`);
      }
      if (seen.has(value)) {
        throw new Error(`Ambiguous mapping: column '${value}' is mapped more than once.`);
      }
      seen.add(value);
      resolved[key] = value;
    }
    return resolved;
  }

  function parse(csv, mapping = null) {
    if (typeof csv !== 'string' || csv.length > 65536) throw new Error('Use CSV text up to 65,536 characters.');
    const lines = csv.replace(/^\uFEFF/, '').split(/\r\n?|\n/);
    if (lines.at(-1) === '') lines.pop();
    const headerLine = lines.shift();
    if (headerLine === undefined) throw new Error('Use the exact header cohort,age,base,count (or supply --mapping with cohortColumn, ageColumn, baseColumn, countColumn).');
    const numeric = s => /^\d+$/.test(s) ? Number(s) : NaN;
    let rows;
    if (mapping === null || mapping === undefined) {
      if (headerLine !== keys.join(',')) throw new Error('Use the exact header cohort,age,base,count (or supply --mapping with cohortColumn, ageColumn, baseColumn, countColumn).');
      rows = lines.map((line, i) => {
        const [cohort, age, base, count] = parseLine(line, i + 2, 4);
        return { cohort, age: numeric(age), base: numeric(base), count: count === '' ? null : numeric(count) };
      });
    } else {
      const map = validateMapping(mapping);
      const headers = parseLine(headerLine, 1, null);
      if (new Set(headers).size !== headers.length) {
        throw new Error(`CSV headers contain duplicates: ${headers.join(', ')}.`);
      }
      const indexByName = new Map(headers.map((name, idx) => [name, idx]));
      const missingCols = mappingKeys.filter(k => !indexByName.has(map[k])).map(k => `${k}='${map[k]}'`);
      if (missingCols.length) {
        throw new Error(`Mapped column(s) not found in CSV headers [${headers.join(', ')}]: ${missingCols.join(', ')}. Expected mapping keys: ${mappingKeys.join(', ')}.`);
      }
      const cIdx = indexByName.get(map.cohortColumn);
      const aIdx = indexByName.get(map.ageColumn);
      const bIdx = indexByName.get(map.baseColumn);
      const nIdx = indexByName.get(map.countColumn);
      rows = lines.map((line, i) => {
        const fields = parseLine(line, i + 2, headers.length);
        const cohort = fields[cIdx], age = fields[aIdx], base = fields[bIdx], count = fields[nIdx];
        return { cohort, age: numeric(age), base: numeric(base), count: count === '' ? null : numeric(count) };
      });
    }
    indexRows(rows);
    return rows;
  }

  globalThis.Match = Object.freeze({ analyze, parse, minimumAbove });
})();
