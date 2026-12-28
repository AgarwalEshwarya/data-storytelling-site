(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const payload = window.showcaseData;
  const percent = value => new Intl.NumberFormat('en', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(value);
  const points = value => `${Math.abs(value) < 1e-9 ? '' : value < 0 ? '−' : '+'}${new Intl.NumberFormat('en', { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(Math.abs(value) < 1e-9 ? 0 : Math.abs(value))} pp`;
  const number = value => new Intl.NumberFormat('en', { maximumFractionDigits: 2 }).format(value);
  let flagshipPlayer;
  let galleryController;
  let theme = 'light';
  let storyTheme = 'light';
  try { theme = localStorage.getItem('storytelling-showcase-theme') === 'dark' ? 'dark' : 'light'; } catch { /* Storage is optional. */ }
  function applyTheme(next) {
    theme = next;
    storyTheme = next;
    document.documentElement.dataset.theme = next;
    document.body.dataset.theme = next;
    byId('theme-toggle').setAttribute('aria-pressed', String(next === 'dark'));
    byId('theme-toggle').setAttribute('aria-label', `Switch to ${next === 'dark' ? 'light' : 'dark'} theme`);
    byId('theme-toggle').querySelector('.theme-label').textContent = next === 'dark' ? 'Light' : 'Dark';
    byId('story-theme').setAttribute('aria-label', `Switch story to ${next === 'dark' ? 'light' : 'dark'} theme`);
    flagshipPlayer?.setTheme(next);
    galleryController?.setTheme(next);
    try { localStorage.setItem('storytelling-showcase-theme', next); } catch { /* File/locked browser still works. */ }
  }
  applyTheme(theme);
  byId('theme-toggle').addEventListener('click', () => applyTheme(theme === 'light' ? 'dark' : 'light'));
  byId('story-theme').addEventListener('click', () => {
    storyTheme = storyTheme === 'light' ? 'dark' : 'light';
    flagshipPlayer?.setTheme(storyTheme);
    byId('story-theme').setAttribute('aria-label', `Switch story to ${storyTheme === 'dark' ? 'light' : 'dark'} theme`);
  });
  const navToggle = document.querySelector('.nav-toggle');
  const navigation = byId('home-navigation');
  const closeNav = () => { navigation.classList.remove('mobile-open'); navToggle.setAttribute('aria-expanded', 'false'); };
  navToggle.addEventListener('click', () => navToggle.setAttribute('aria-expanded', String(navigation.classList.toggle('mobile-open'))));
  navigation.addEventListener('click', e => { if (e.target.closest('a')) closeNav(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeNav(); });
  // The shared runtime supports a standalone body shortcut. An embedded page with
  // two players reserves shortcuts for the focused player and ordinary page scroll.
  document.addEventListener('keydown', event => {
    if (event.target === document.body && [' ', 'ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) event.stopImmediatePropagation();
  }, true);

  const proof = byId('proof-dialog');
  byId('inspect-proof').addEventListener('click', () => { flagshipPlayer?.pause(); proof.showModal(); });
  byId('close-proof').addEventListener('click', () => proof.close());
  proof.addEventListener('click', event => { if (event.target === proof) { const box = proof.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) proof.close(); } });

  let playerBundle;
  window.ensureShowcasePlayer = () => {
    if (typeof window.mountPlayer === 'function') return Promise.resolve();
    if (!playerBundle) playerBundle = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/vendor/player.js';
      script.onload = () => typeof window.mountPlayer === 'function' ? resolve() : reject(new Error('Player API unavailable'));
      script.onerror = () => { script.remove(); playerBundle = undefined; reject(new Error('Player unavailable')); };
      document.head.append(script);
    });
    return playerBundle;
  };

  function bindLab(story) {
    const evidence = new Map(story.evidence.map(record => [record.id, record]));
    const value = id => { const v = evidence.get(id)?.value; if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`Incomplete evidence: ${id}`); return v; };
    const enterprise = value('segment0.baseline.rate');
    const selfServe = value('segment1.baseline.rate');
    const baseShare = value('segment0.baseline.share') * 100;
    const comparisonShare = value('segment0.comparison.share') * 100;
    const baselineRate = value('baseline.rate');
    // This bounded lab represents this exact checked case; changed source data must
    // not silently leave a stale title, assumption or static proof in place.
    const expected = { 'baseline.rate': .056, 'comparison.rate': .053, 'change.mix': -.003, 'change.within': 0, 'change.residual': 0, 'segment0.baseline.rate': .08, 'segment0.comparison.rate': .08, 'segment1.baseline.rate': .05, 'segment1.comparison.rate': .05, 'segment0.baseline.share': .2, 'segment0.comparison.share': .1 };
    for (const [id, answer] of Object.entries(expected)) if (Math.abs(value(id) - answer) > 1e-12) throw new Error('The supplied story no longer matches this lab');
    byId('enterprise-rate').textContent = percent(enterprise);
    byId('self-rate').textContent = percent(selfServe);
    const slider = byId('mix-share');
    const jan = byId('mix-january');
    const feb = byId('mix-february');
    function render(share, announce = false) {
      const january = share === baseShare;
      const february = share === comparisonShare;
      const period = january ? 'January' : february ? 'February' : 'Scenario';
      const rate = january ? baselineRate : february ? value('comparison.rate') : share / 100 * enterprise + (1 - share / 100) * selfServe;
      const delta = (rate - baselineRate) * 100;
      const mix = (share - baseShare) * (enterprise - selfServe);
      const within = value('change.within') * 100;
      slider.value = String(share);
      slider.setAttribute('aria-valuetext', `${share} percent enterprise visitors; ${period.toLowerCase()}; ${percent(rate)} conversion`);
      byId('result-context').textContent = `${period} · ${period === 'Scenario' ? 'fixed segment rates' : 'observed'}`;
      byId('mix-rate').textContent = percent(rate);
      byId('mix-delta').textContent = points(delta);
      byId('mix-effect').textContent = points(mix);
      byId('within-effect').textContent = points(within);
      byId('residual-effect').textContent = points(delta - mix - within);
      byId('share-label').textContent = `${share}%`;
      byId('current-share').textContent = `${share}% enterprise`;
      byId('current-period').textContent = period;
      byId('current-strip').style.setProperty('--enterprise-share', `${share}%`);
      byId('current-strip').setAttribute('aria-label', `${period}: ${share} percent enterprise, ${100 - share} percent self-serve`);
      jan.setAttribute('aria-pressed', String(january));
      feb.setAttribute('aria-pressed', String(february));
      byId('mix-formula').textContent = `${period}: ${share}% × ${percent(enterprise)} + ${100 - share}% × ${percent(selfServe)} = ${percent(rate)}.`;
      if (announce) byId('mix-status').textContent = `${period}. Conversion ${percent(rate)}; ${points(delta)} versus January. Mix effect ${points(mix)}.`;
    }
    slider.addEventListener('input', () => render(slider.valueAsNumber));
    slider.addEventListener('change', () => render(slider.valueAsNumber, true));
    jan.addEventListener('click', () => render(baseShare, true));
    feb.addEventListener('click', () => render(comparisonShare, true));
    render(comparisonShare);
    [slider, jan, feb].forEach(control => { control.disabled = false; });
    const rows = story.datasets[0].rows;
    byId('proof-rows').replaceChildren(...rows.map(row => {
      const tr = document.createElement('tr');
      [row.period === '2026-01' ? 'January' : 'February', row.segment === 'SelfServe' ? 'Self-serve' : row.segment, number(row.visitors), number(row.conversions), percent(row.conversions / row.visitors)].forEach((text, index) => {
        const cell = document.createElement(index === 0 ? 'th' : 'td');
        if (index === 0) cell.scope = 'row';
        cell.textContent = text; tr.append(cell);
      });
      return tr;
    }));
    return evidence;
  }

  function bindInspector(story, evidence) {
    const choices = { 'aggregate-change': 'aggregate-change', mix: 'composition-effect', segments: 'segment-rates' };
    const readableType = { observation: 'Observation', arithmetic_contribution: 'Arithmetic contribution' };
    function resolved(text) { return text.replace(/\{\{([^|}]+)\|([^}]+)\}\}/g, (_, id, format) => { const v = evidence.get(id)?.value; return format === 'percent' ? percent(v) : format === 'pp' ? points(v * 100) : String(v ?? 'Unavailable'); }); }
    function select(key) {
      const claim = story.claims.find(item => item.id === choices[key]);
      if (!claim) return;
      document.querySelectorAll('[data-inspect-claim]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.inspectClaim === key)));
      byId('claim-type').textContent = readableType[claim.type] || claim.type;
      byId('claim-text').textContent = resolved(claim.text);
      byId('evidence-records').replaceChildren(...claim.evidenceIds.map(id => {
        const record = evidence.get(id);
        const row = document.createElement('div'); row.className = 'evidence-record'; row.dataset.evidenceId = id;
        const name = document.createElement('code'); name.textContent = id;
        const measure = document.createElement('strong'); measure.textContent = record.unit === 'rate' ? percent(record.value) : record.unit === 'rate_change' ? points(record.value * 100) : String(record.value);
        const method = document.createElement('small'); method.textContent = `${record.type === 'derived' ? 'Calculated' : 'Supplied'} · ${record.method?.formula || 'source observation'}`;
        row.append(name, measure, method); return row;
      }));
    }
    document.querySelectorAll('[data-inspect-claim]').forEach(button => button.addEventListener('click', () => select(button.dataset.inspectClaim)));
    byId('source-hash').textContent = payload.exports.sourceSha256;
    byId('source-uri').textContent = story.datasets[0].source.uri;
    select('mix');
  }

  function rovingTabs(buttons, activate) {
    buttons.forEach((button, i) => {
      const choose = index => {
        const selected = buttons[index];
        buttons.forEach(item => { item.setAttribute('aria-selected', String(item === selected)); item.tabIndex = item === selected ? 0 : -1; });
        activate(selected);
      };
      button.addEventListener('click', () => choose(i));
      button.addEventListener('keydown', e => {
        const index = e.key === 'ArrowRight' ? (i + 1) % buttons.length : e.key === 'ArrowLeft' ? (i + buttons.length - 1) % buttons.length : e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : null;
        if (index === null) return;
        e.preventDefault(); e.stopPropagation(); choose(index); buttons[index].focus();
      });
    });
  }
  function bindExports() {
    const labels = { pdf: 'PDF', pptx: 'PowerPoint', html: 'HTML', readout: 'Markdown' };
    let previewToken = 0;
    async function preview(button) {
      const token = ++previewToken;
      const format = button.dataset.exportPreview;
      byId('export-preview').setAttribute('aria-labelledby', button.id);
      byId('preview-label').textContent = `ACTUAL EXPORT / ${labels[format].toUpperCase()}`;
      byId('export-download').textContent = `Download ${labels[format]} ↓`;
      byId('export-download').href = payload.exports.files[format];
      const content = byId('export-preview-content');
      content.replaceChildren();
      if (format === 'pdf' || format === 'pptx') {
        const imagePath = payload.exports.previews?.[format];
        if (imagePath) { const img = document.createElement('img'); img.src = imagePath; img.alt = format === 'pdf' ? 'First page of the generated flagship PDF' : 'Actual chart slide rendered from the generated PowerPoint'; img.loading = 'lazy'; content.append(img); }
        else { const p = document.createElement('p'); p.textContent = 'Preview rendering is unavailable on this machine. The generated file is available to download.'; content.append(p); }
      } else if (format === 'html') {
        const frame = document.createElement('iframe'); frame.title = 'Exported standalone flagship story'; frame.src = payload.exports.files.html; frame.loading = 'lazy'; content.append(frame);
      } else {
        const pre = document.createElement('pre'); pre.textContent = 'Loading the canonical readout…'; content.append(pre);
        try { const text = payload.readout || await fetch(payload.exports.files.readout).then(r => { if (!r.ok) throw new Error(); return r.text(); }); if (token === previewToken) pre.textContent = text; }
        catch { if (token === previewToken) pre.textContent = 'Open the Markdown download to read the complete executive readout.'; }
      }
    }
    const buttons = [...document.querySelectorAll('[data-export-preview]')];
    rovingTabs(buttons, preview);
    byId('story-hash').textContent = `SHA-256 ${payload.exports.storySha256}`;
    preview(buttons[0]);
  }

  const steps = [
    ['Start with the decision', 'Who needs to understand what?', 'Establish the audience, the question and the decision. A good story begins with intent—not a chart picker.', 'story preview data.csv', 'Start with a local file. Use the skill to establish its grain, definitions and scope.'],
    ['Inspect the source', 'Know what each row represents.', 'Profile columns and missingness. Confirm units, periods and denominators before drawing conclusions.', 'story preview data.csv', 'Profiling suggests column types; the analyst confirms business meaning.'],
    ['Check the boundaries', 'What can the evidence support?', 'Separate reported observations, arithmetic relationships and hypotheses. Keep the unanswered questions visible.', 'story validate my-story/story.json', 'Validate a saved story. Passing arithmetic checks does not establish causality.'],
    ['Choose the argument', 'Find the thread worth following.', 'Select the findings that answer the decision. Keep material counterevidence and explain what remains uncertain.', 'story readout my-story/story.json', 'Review the saved narrative alongside its evidence and limitations.'],
    ['Shape the sequence', 'Make every scene earn its place.', 'Move from the result to its explanation. Add a deeper view only when it answers a distinct question.', 'story author --workflow mix_shift \\\n  --data data.csv --mapping mapping.json \\\n  --meta metadata.json --brief brief.md \\\n  --out my-story --synthetic', 'Example for synthetic input. Prepare mappings and metric definitions with the skill; use --real for real data.'],
    ['Render the story', 'One source. Several ways to read.', 'Create the interactive story and supporting readout, then export the saved evidence to the medium you need.', 'story pdf my-story/story.json \\\n  --out my-story/story.pdf\nstory pptx my-story/story.json \\\n  --out my-story/story.pptx', 'PDF and PowerPoint require local Chromium. The toolkit does not download it implicitly.'],
    ['Refine with intent', 'Change the emphasis. Keep the evidence.', 'Revise the wording or sequence, validate the result and inspect the actual output. Keep analytical review explicit.', 'story studio', 'Open the local visual workspace at localhost:4173 after installation. Load your file, review the storyboard and preview the story.'],
  ];
  function step(button) {
    const index = Number(button.dataset.workflow); const item = steps[index];
    byId('workflow-panel').setAttribute('aria-labelledby', button.id);
    byId('workflow-stage').textContent = `${String(index + 1).padStart(2, '0')} / ${item[0]}`;
    byId('workflow-heading').textContent = item[1]; byId('workflow-copy').textContent = item[2];
    byId('workflow-command').textContent = item[3]; byId('workflow-note').textContent = item[4];
    byId('copy-command').textContent = 'Copy';
  }
  const workflowButtons = [...document.querySelectorAll('[data-workflow]')];
  rovingTabs(workflowButtons, step); step(workflowButtons[0]);
  byId('copy-command').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(byId('workflow-command').textContent); byId('copy-command').textContent = 'Copied'; }
    catch { byId('copy-command').textContent = 'Select to copy'; const selection = window.getSelection(); const range = document.createRange(); range.selectNodeContents(byId('workflow-command')); selection.removeAllRanges(); selection.addRange(range); }
  });

  async function start() {
    try {
      if (!payload?.flagship || !payload?.exports) throw new Error('Showcase evidence unavailable');
      const evidence = bindLab(payload.flagship);
      bindInspector(payload.flagship, evidence); bindExports();
      await window.ensureShowcasePlayer();
      flagshipPlayer = window.mountPlayer(byId('demo-player-container'), payload.flagship, { history: false, theme });
      window.demoPlayerInstance = flagshipPlayer;
      byId('demo-player-container').dataset.ready = 'true';
      galleryController = await window.mountShowcaseGallery();
      galleryController.setTheme(theme);
    } catch (error) {
      byId('mix-help').textContent = 'The interactive controls could not load. The observed synthetic figures remain above; use the standalone downloads for the full story.';
      if (!flagshipPlayer) byId('demo-player-container').textContent = 'The live player could not load. Open the standalone story linked above.';
      if (!payload?.gallery) byId('variety-player').textContent = 'The gallery could not load. Visit the chart gallery for the individual studies.';
      console.warn('Showcase initialization:', error.message);
    }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) flagshipPlayer?.pause(); });
  window.addEventListener('pagehide', () => { flagshipPlayer?.destroy(); galleryController?.destroy(); });
  start();
})();
