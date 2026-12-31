// Ten-second Marimekko centerpiece: Conversion jumped 8% -> 15%; fixed mix reveals 6% (60 vs 80 purchases).
const DATA = {
  visits: 1000,
  prev: [
    { id: 'ret', label: 'Returning', share: 0.2, rate: 0.20, purchases: 40, color: '#0c5c4b' },
    { id: 'new', label: 'New', share: 0.8, rate: 0.05, purchases: 40, color: '#d45d2a' },
  ],
  curr: [
    { id: 'ret', label: 'Returning', share: 0.8, rate: 0.18, purchases: 144, color: '#0c5c4b' },
    { id: 'new', label: 'New', share: 0.2, rate: 0.03, purchases: 6, color: '#d45d2a' },
  ],
  fixed: [
    { id: 'ret', label: 'Returning', share: 0.2, rate: 0.18, purchases: 36, color: '#0c5c4b' },
    { id: 'new', label: 'New', share: 0.8, rate: 0.03, purchases: 24, color: '#d45d2a' },
  ],
};

const MAX_RATE = 0.25;
const SVG_W = 360;
const SVG_H = 228;
const ML = 36;
const MR = 10;
const MT = 24;
const MB = 50;
const CW = SVG_W - ML - MR;
const CH = SVG_H - MT - MB;
const yRate = (r) => MT + CH - (r / MAX_RATE) * CH;

function el(tag, attrs = {}, text = null) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (text !== null) n.textContent = text;
  return n;
}

function drawChart(svg, segs, options = {}) {
  const { fixedMode = false, title = '' } = options;
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${SVG_W} ${SVG_H}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', title);

  for (const tick of [0, 0.05, 0.10, 0.15, 0.20, 0.25]) {
    const yy = yRate(tick);
    svg.append(el('line', { x1: ML, x2: SVG_W - MR, y1: yy, y2: yy, stroke: tick === 0 ? '#183029' : '#d5dfd8', 'stroke-width': tick === 0 ? 1.2 : 1 }));
    svg.append(el('text', { x: ML - 6, y: yy + 3.5, 'text-anchor': 'end', 'font-size': 10, fill: '#4f625b' }, `${Math.round(tick * 100)}%`));
  }

  let cx = ML;
  const baseY = yRate(0);
  segs.forEach((seg, idx) => {
    const pw = seg.share * CW;
    const xPad = idx === 0 ? 1 : 2;
    const rectW = Math.max(4, pw - 3);
    const barTop = yRate(seg.rate);
    const barH = Math.max(2, baseY - barTop);
    const mid = cx + pw / 2;

    // Background frame showing total 100% traffic bucket width up to 25% scale
    svg.append(el('rect', {
      x: cx + xPad, y: MT, width: rectW, height: CH,
      fill: '#f1f4ef', 'fill-opacity': 0.7, rx: 3,
    }));

    // Filled conversion area (width = traffic share, height = conversion rate, area = purchases)
    svg.append(el('rect', {
      x: cx + xPad, y: barTop, width: rectW, height: barH,
      fill: fixedMode ? 'none' : seg.color,
      'fill-opacity': fixedMode ? 0 : 0.9,
      stroke: seg.color,
      'stroke-width': fixedMode ? 2.4 : 0,
      'stroke-dasharray': fixedMode ? '6 3' : 'none',
      rx: 3,
      class: 'mk-bar',
    }));

    // Subtle tinted interior in fixed-mix outlined scenario so area remains legible
    if (fixedMode) {
      svg.append(el('rect', {
        x: cx + xPad + 1, y: barTop + 1, width: Math.max(2, rectW - 2), height: Math.max(1, barH - 2),
        fill: seg.color, 'fill-opacity': 0.16, rx: 2,
      }));
    }

    // Conversion % label right above the filled bar
    const rateTxt = `${Math.round(seg.rate * 100)}%`;
    const rateY = Math.max(MT + 11, barTop - 6);
    svg.append(el('text', {
      x: mid, y: rateY, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: seg.color,
    }, rateTxt));

    // Purchase count label inside tall/wide bars, or neatly stacked above if short
    const countTxt = `${seg.purchases}`;
    if (barH >= 24 && rectW >= 34) {
      svg.append(el('text', {
        x: mid, y: barTop + barH / 2 + 4, 'text-anchor': 'middle',
        'font-size': 12.5, 'font-weight': 800, fill: fixedMode ? '#142723' : '#ffffff',
      }, countTxt));
    } else {
      svg.append(el('text', {
        x: mid, y: rateY - 12, 'text-anchor': 'middle',
        'font-size': 10.5, 'font-weight': 800, fill: '#142723',
      }, countTxt));
    }

    // X-axis segment label & traffic share below baseline
    svg.append(el('text', {
      x: mid, y: baseY + 17, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#142723',
    }, seg.label));
    svg.append(el('text', {
      x: mid, y: baseY + 32, 'text-anchor': 'middle', 'font-size': 10, fill: '#4f625b',
    }, `${Math.round(seg.share * 100)}% (${Math.round(seg.share * DATA.visits)})`));

    cx += pw;
  });
}

function initHeroReveal() {
  const prevSvg = document.getElementById('mk-prev');
  const currSvg = document.getElementById('mk-curr');
  const toggleBtn = document.getElementById('mk-toggle');
  const currTotal = document.getElementById('mk-curr-total');
  const currTag = document.getElementById('mk-curr-tag');
  const pinnedBadge = document.getElementById('mk-pinned');
  const verdict = document.getElementById('mk-verdict');
  const live = document.getElementById('mk-live');
  if (!prevSvg || !currSvg || !toggleBtn) return;

  let fixed = false;

  const render = () => {
    drawChart(prevSvg, DATA.prev, {
      fixedMode: false,
      title: 'Last month: Returning 20% share at 20% conversion gives 40 purchases; New 80% share at 5% conversion gives 40 purchases; total 80 of 1,000 (8%).',
    });
    if (fixed) {
      drawChart(currSvg, DATA.fixed, {
        fixedMode: true,
        title: 'This month at last month traffic mix: Returning 20% share at 18% conversion gives 36 purchases; New 80% share at 3% conversion gives 24 purchases; total 60 of 1,000 (6%), versus 150 observed and 80 last month.',
      });
      currTag.textContent = 'At last month’s mix (scenario)';
      currTotal.innerHTML = '<strong>60</strong> purchases · <strong>6.0%</strong>';
      currTotal.classList.add('is-revealed');
      pinnedBadge.hidden = false;
      toggleBtn.textContent = 'Reset to observed mix';
      toggleBtn.setAttribute('aria-pressed', 'true');
      verdict.innerHTML = '<strong>Both groups got worse (−2 pp each)</strong> while the headline jumped +7 pp. At last month’s traffic mix, purchases fall to <strong>60</strong> against last month’s <strong>80</strong> — not the <strong>150</strong> observed. The evidence cannot establish what checkout caused.';
      verdict.classList.add('is-revealed');
      live.textContent = 'Revealed: 60 purchases (6.0%) at last month’s traffic mix, down from 80 last month, while 150 observed stays pinned.';
    } else {
      drawChart(currSvg, DATA.curr, {
        fixedMode: false,
        title: 'This month observed: Returning 80% share at 18% conversion gives 144 purchases; New 20% share at 3% conversion gives 6 purchases; total 150 of 1,000 (15%).',
      });
      currTag.textContent = 'This month (observed)';
      currTotal.innerHTML = '<strong>150</strong> purchases · <strong>15.0%</strong>';
      currTotal.classList.remove('is-revealed');
      pinnedBadge.hidden = true;
      toggleBtn.textContent = 'Keep last month’s traffic mix';
      toggleBtn.setAttribute('aria-pressed', 'false');
      verdict.innerHTML = 'Width = traffic share · Height = conversion rate · <strong>Area = purchases</strong>. Two synthetic periods of 1,000 visits each.';
      verdict.classList.remove('is-revealed');
      live.textContent = 'Observed view: 80 purchases (8.0%) last month, 150 purchases (15.0%) this month.';
    }
  };

  toggleBtn.addEventListener('click', () => {
    fixed = !fixed;
    render();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fixed) {
      fixed = false;
      render();
      toggleBtn.focus();
    }
  });

  render();
}

initHeroReveal();
