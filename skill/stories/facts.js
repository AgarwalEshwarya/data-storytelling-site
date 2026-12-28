// Offline adapter for the two-period preview. Keep parity with website/skill/evidence.js.
(()=>{
const columns = ['period', 'segment', 'visitors', 'conversions'];

// Synthetic counts for the standalone two-segment illustration.
const sample = `period,segment,visitors,conversions
2026-01,Enterprise,20000,1600
2026-01,SelfServe,80000,4000
2026-02,Enterprise,10000,800
2026-02,SelfServe,90000,4500
`;

// One record per line. Quoted fields may contain commas and doubled quotes.
function readRow(line, number) {
  const fields = [];
  const field = /(?:"((?:[^"]|"")*)"|([^",]*))(?:,|$)/y;
  for (;;) {
    const match = field.exec(line);
    if (!match) throw new Error(`Line ${number} has invalid quotes. Keep each record on one line and double embedded quotes.`);
    fields.push((match[1]?.replaceAll('""', '"') ?? match[2]).trim());
    if (!match[0].endsWith(',') || fields.length > columns.length) break;
  }
  if (fields.length !== columns.length) throw new Error(`Line ${number} needs four fields. Quote labels that contain commas.`);
  return fields;
}

function count(value, field, line) {
  const n = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(n) || (field === 'visitors' && !n)) {
    const minimum = field === 'visitors' ? 1 : 0;
    throw new Error(`Line ${line} needs a whole number of ${field} from ${minimum} to ${Number.MAX_SAFE_INTEGER}.`);
  }
  return n;
}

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

// Labels remain plain text. Render them with textContent.
function analyze(csv) {
  if (typeof csv !== 'string' || !csv) throw new Error('Paste the CSV header and four data rows.');
  if (csv.length > 16384) throw new Error('Limit the CSV to 16,384 characters.');
  const panel = new Map();
  let hasHeader = false;
  for (const [index, line] of csv.replace(/^\uFEFF/, '').split(/\r\n?|\n/).entries()) {
    if (!line.trim()) continue;
    const number = index + 1;
    const row = readRow(line, number);
    if (!hasHeader) {
      if (columns.some((key, i) => row[i] !== key)) {
        throw new Error(`Use this header in the first row — ${columns.join(',')}`);
      }
      hasHeader = true;
      continue;
    }
    const [period, name, visits, converted] = row;
    for (const [i, label] of [period, name].entries()) {
      if (!label || label.length > 80 || /[\x00-\x1F\x7F-\x9F\u2028-\u202E\u2066-\u2069]/.test(label)) {
        throw new Error(`Line ${number} needs a ${columns[i]} label of 1 to 80 printable characters.`);
      }
    }
    const visitors = count(visits, 'visitors', number);
    const conversions = count(converted, 'conversions', number);
    if (conversions > visitors) throw new Error(`Line ${number} has more conversions than visitors.`);
    if (!panel.has(period)) panel.set(period, new Map());
    const group = panel.get(period);
    if (group.has(name)) throw new Error(`Line ${number} duplicates a period and segment. Use one row per pair.`);
    group.set(name, { visitors, conversions });
    if (panel.size > 2 || group.size > 2) throw new Error(`Line ${number} exceeds the limit of two periods and two segments.`);
  }
  const periods = [...panel.keys()];
  const groups = [...panel.values()];
  if (periods.length !== 2 || groups.some(group => group.size !== 2)) {
    throw new Error('Include two periods with two segments each. Supply all four rows, even when conversions are zero.');
  }
  const names = [...groups[0].keys()];
  if (names.some(name => !groups[1].has(name))) throw new Error('Use the same two segment names in both periods.');
  const p0 = parseIsoPeriod(periods[0]), p1 = parseIsoPeriod(periods[1]);
  if (p0 && p1 && p0.kind === p1.kind && p0.key > p1.key) {
    periods.reverse();
    groups.reverse();
  }

  const totals = groups.map(group => {
    const [a, b] = group.values();
    const visitors = a.visitors + b.visitors;
    if (!Number.isSafeInteger(visitors)) throw new Error('Total visitors in each period must be at most 9007199254740991.');
    return { visitors, rate: (a.conversions + b.conversions) / visitors };
  });
  const segments = names.map(name => {
    const pair = groups.map(group => group.get(name));
    return {
      name,
      rates: pair.map(row => row.conversions / row.visitors),
      shares: pair.map((row, i) => row.visitors / totals[i].visitors),
      visitors: pair.map(row => row.visitors),
      conversions: pair.map(row => row.conversions)
    };
  });
  const rates = totals.map(total => total.rate);
  // A07 baseline-rate convention. Comparison shares weight the within effect.
  const mix = segments.reduce((sum, s) => sum + (s.shares[1] - s.shares[0]) * s.rates[0], 0);
  const within = segments.reduce((sum, s) => sum + (s.rates[1] - s.rates[0]) * s.shares[1], 0);
  return { periods, segments, rates, mix, within, delta: rates[1] - rates[0] };
}

function scenario({ segments: [a, b] }, share) {
  if (!Number.isFinite(share) || share < 0 || share > 1) throw new RangeError('The first segment share must be between 0 and 1.');
  return share * a.rates[1] + (1 - share) * b.rates[1];
}

globalThis.Facts={analyze,sample,scenario};
})();
