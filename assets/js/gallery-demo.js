// Chart-Craft Gallery Live Mounting Script
// Uses toolkit renderers (window.renderChart, window.renderBoundChart, window.renderAnalyticalChart)

document.addEventListener('DOMContentLoaded', () => {
  // Theme toggle
  const themeBtn = document.getElementById('toggle-theme-btn');
  themeBtn?.addEventListener('click', () => {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';
    document.body.setAttribute('data-theme', nextTheme);
    themeBtn.querySelector('span').textContent = isDark ? 'Switch to Dark Theme' : 'Switch to Light Theme';
    // Re-render all charts with new theme
    renderAll();
  });

  const entityColors = {
    Enterprise: '#3b82f6',
    SelfServe: '#10b981',
    'enterprise-long': '#3b82f6',
    'midmarket-long': '#f59e0b',
    'smb-long': '#10b981',
    smb: '#10b981',
    midmarket: '#f59e0b',
    enterprise: '#3b82f6',
    q1_2025: '#3b82f6',
    q2_2025: '#6366f1',
    q3_2025: '#8b5cf6',
    q4_2025: '#ec4899',
    c_normal: '#3b82f6',
    c_diff: '#f59e0b'
  };

  function renderAll() {
    renderBarsNormal();
    renderBarsDifficult();
    renderLineNormal();
    renderLineDifficult();
    renderScatterNormal();
    renderScatterDifficult();
    renderCohortNormal();
    renderCohortDifficult();
  }

  // --- 1. Ranked Bars: Normal Case ---
  function renderBarsNormal() {
    const container = document.getElementById('chart-bars-normal');
    if (!container || !window.renderChart) return;
    const story = {
      id: 'bars-normal',
      version: '1',
      schemaVersion: '0.4.0',
      title: 'Conversion Rates by Segment',
      summary: 'Baseline vs Comparison period breakdown',
      synthetic: true,
      review: { numerical: 'verified', analytical: 'reviewed' },
      entityColors,
      evidence: [],
      datasets: [{
        id: 'sub-funnel',
        version: '1',
        metric: { definition: 'Conversion rate', unit: 'rate' },
        scope: { periods: ['Period 1', 'Period 2'], population: 'Visitors', filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' },
        columns: [{ name: 'segment' }, { name: 'period' }, { name: 'paid' }, { name: 'visitors' }],
        rows: [
          { segment: 'Enterprise', period: 'Period 1', paid: 1600, visitors: 20000 },
          { segment: 'Enterprise', period: 'Period 2', paid: 800, visitors: 10000 },
          { segment: 'SelfServe', period: 'Period 1', paid: 4000, visitors: 80000 },
          { segment: 'SelfServe', period: 'Period 2', paid: 4500, visitors: 90000 }
        ]
      }],
      scenes: []
    };
    const scene = {
      id: 's1',
      title: 'Segment Rates',
      alt: 'Enterprise 8.0%, SelfServe 5.0%',
      question: 'Why did overall conversion decline despite every segment holding steady?',
      takeaway: 'Overall conversion fell 0.3 pp (5.6% to 5.3%) purely due to mix shift toward self-serve (-0.3 pp drag); Enterprise (8.0%) and Self-Serve (5.0%) segment rates held constant.',
      narration: 'Rates are consistent within segments.',
      caveats: [],
      claimIds: [],
      durationMs: 3000,
      visual: { family: 'segments', datasetId: 'sub-funnel', entityField: 'segment', periodField: 'period', numeratorField: 'paid', denominatorField: 'visitors', evidenceIds: [] }
    };
    window.renderChart(container, story, scene, { selectedEntityIds: [], compositionProgress: 1, id: 'bars-norm' });
  }

  // --- 1. Ranked Bars: Difficult Case ---
  function renderBarsDifficult() {
    const container = document.getElementById('chart-bars-difficult');
    if (!container || !window.renderChart) return;
    const story = {
      id: 'bars-difficult',
      version: '1',
      schemaVersion: '0.4.0',
      title: 'Difficult Categorical Data',
      summary: 'Stress testing labels and scales',
      synthetic: true,
      review: { numerical: 'verified', analytical: 'reviewed' },
      entityColors,
      evidence: [],
      datasets: [{
        id: 'diff-bars',
        version: '1',
        metric: { definition: 'Trial conversion rate', unit: 'rate' },
        scope: { periods: ['Q1', 'Q2'], population: 'Global Inbound Trials', filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' },
        columns: [{ name: 'segment' }, { name: 'period' }, { name: 'paid' }, { name: 'visitors' }],
        rows: [
          { segment: 'Enterprise Tier (Global Accounts & Strategic Partnerships)', period: 'Q1', paid: 50, visitors: 100000 },
          { segment: 'Enterprise Tier (Global Accounts & Strategic Partnerships)', period: 'Q2', paid: 70, visitors: 100000 },
          { segment: 'Mid-Market Accounts (Automated Self-Serve)', period: 'Q1', paid: 0, visitors: 50000 },
          { segment: 'Mid-Market Accounts (Automated Self-Serve)', period: 'Q2', paid: 25, visitors: 50000 },
          { segment: 'SMB Inbound Trial Users', period: 'Q1', paid: 4000, visitors: 80000 },
          { segment: 'SMB Inbound Trial Users', period: 'Q2', paid: 4800, visitors: 80000 }
        ]
      }],
      scenes: []
    };
    const scene = {
      id: 's2',
      title: 'Difficult Bar Stress Test',
      alt: 'Stress testing long labels and near-zero rates',
      question: 'Can the layout handle long labels and tiny rates?',
      takeaway: 'Layout adjusts cleanly without text overlap.',
      narration: 'Handles extreme variance gracefully.',
      caveats: [],
      claimIds: [],
      durationMs: 3000,
      visual: { family: 'segments', datasetId: 'diff-bars', entityField: 'segment', periodField: 'period', numeratorField: 'paid', denominatorField: 'visitors', evidenceIds: [] }
    };
    window.renderChart(container, story, scene, { selectedEntityIds: [], compositionProgress: 1, id: 'bars-diff' });
  }

  // --- 2. Line Chart: Normal Case ---
  function renderLineNormal() {
    const container = document.getElementById('chart-line-normal');
    if (!container || !window.renderBoundChart) return;
    const periods = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const rates = [0.048, 0.051, 0.054, 0.052, 0.058, 0.062];
    const evidence = periods.map((p, i) => ({
      id: `ev-line-norm-${i}`,
      value: rates[i],
      unit: 'rate',
      status: 'verified',
      type: 'supplied',
      scope: { periods: [p], population: 'Visitors', filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' },
      sourceIds: [],
      caveats: [],
      assumptions: [],
      method: { operation: 'supplied', formula: 'Calculated monthly conversion rate', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Ratio of outcomes to visitors' }
    }));
    const story = {
      id: 'line-normal',
      version: '1',
      schemaVersion: '0.4.0',
      title: '6-Month Conversion Trend',
      summary: 'Observed monthly rates from 4.8% to 6.2%',
      synthetic: true,
      review: { numerical: 'verified', analytical: 'reviewed' },
      entityColors,
      evidence,
      datasets: [],
      scenes: []
    };
    const scene = {
      id: 's-line-norm',
      title: 'Monthly Conversion Trend',
      alt: 'Steady expansion from 4.8% to 6.2%',
      question: 'How did conversion rates evolve across H1 2026?',
      takeaway: 'Conversion expanded by 1.4 pp from Jan (4.8%) to Jun (6.2%), with steady month-over-month acceleration.',
      narration: 'Positive momentum across product funnels.',
      caveats: [],
      claimIds: [],
      durationMs: 3000,
      visual: {
        source: 'evidence',
        family: 'line',
        context: 'Monthly conversion rate (%)',
        rows: periods.map((p, i) => ({
          entityId: `m-${i}`,
          label: p,
          period: `2026-${String(i+1).padStart(2, '0')}`,
          role: 'value',
          valueId: `ev-line-norm-${i}`
        }))
      }
    };
    window.renderBoundChart(container, story, scene, { selectedEntityIds: [], id: 'line-norm' });
  }

  // --- 2. Line Chart: Difficult Case (Negatives & Gaps) ---
  function renderLineDifficult() {
    const container = document.getElementById('chart-line-difficult');
    if (!container || !window.renderBoundChart) return;
    const periods = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const margins = [0.12, 0.04, null, -0.08, -0.14, 0.02];
    const evidence = periods.map((p, i) => ({
      id: `ev-line-diff-${i}`,
      value: margins[i],
      unit: 'relative_change',
      status: margins[i] !== null ? 'verified' : 'missing',
      type: 'supplied',
      scope: { periods: [p], population: 'Accounts', filters: [], exclusions: [], completeness: 'partial', timezone: 'UTC' },
      sourceIds: [],
      caveats: margins[i] === null ? ['March telemetry offline during migration'] : [],
      assumptions: [],
      method: { operation: 'supplied', formula: 'Operating margin rate', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Standard margin convention' },
      ...(margins[i] === null ? { reason: 'Telemetry pipeline outage during database cutover' } : {})
    }));
    const story = {
      id: 'line-difficult',
      version: '1',
      schemaVersion: '0.4.0',
      title: 'Volatile Margin with Gap',
      summary: 'Negative swings and missing observation',
      synthetic: true,
      review: { numerical: 'verified', analytical: 'reviewed' },
      entityColors,
      evidence,
      datasets: [],
      scenes: []
    };
    const scene = {
      id: 's-line-diff',
      title: 'Volatile Margin with March Gap',
      alt: 'Operating margin swings from +12% to -14%, with March unobserved',
      question: 'What was operating margin performance across volatile periods, and how is the missing reporting month handled?',
      takeaway: 'Operating margin troughed in May (-14%) before rebounding to +2% in June; March remains an unobserved break rather than straight-line interpolation.',
      narration: 'March remains explicitly unobserved.',
      caveats: ['March telemetry offline.'],
      claimIds: [],
      durationMs: 3000,
      visual: {
        source: 'evidence',
        family: 'line',
        context: 'Operating margin swing (%)',
        rows: periods.map((p, i) => ({
          entityId: `mdiff-${i}`,
          label: p,
          period: `2026-${String(i+1).padStart(2, '0')}`,
          role: 'value',
          valueId: `ev-line-diff-${i}`
        }))
      }
    };
    window.renderBoundChart(container, story, scene, { selectedEntityIds: [], id: 'line-diff' });
  }

  // --- 3. Scatterplot: Normal Case ---
  function renderScatterNormal() {
    const container = document.getElementById('chart-scatter-normal');
    if (!container || !window.renderAnalyticalChart) return;
    const tiers = ['smb', 'midmarket', 'enterprise'];
    const pointsData = [
      { id: 'p1', tier: 'smb', label: 'Acme SaaS', x: 0.032, y: 140 },
      { id: 'p2', tier: 'smb', label: 'Bolt CRM', x: 0.041, y: 165 },
      { id: 'p3', tier: 'smb', label: 'Clap App', x: 0.028, y: 120 },
      { id: 'p4', tier: 'smb', label: 'DataDock', x: 0.045, y: 190 },
      { id: 'p5', tier: 'midmarket', label: 'Echo Global', x: 0.052, y: 480 },
      { id: 'p6', tier: 'midmarket', label: 'FoxMetrics', x: 0.061, y: 520 },
      { id: 'p7', tier: 'midmarket', label: 'GridScale', x: 0.058, y: 450 },
      { id: 'p8', tier: 'midmarket', label: 'HyperLink', x: 0.065, y: 610 },
      { id: 'p9', tier: 'enterprise', label: 'IronPeak Corp', x: 0.082, y: 1250 },
      { id: 'p10', tier: 'enterprise', label: 'Jupiter Holdings', x: 0.078, y: 1100 },
      { id: 'p11', tier: 'enterprise', label: 'Krypton Bank', x: 0.091, y: 1420 },
      { id: 'p12', tier: 'enterprise', label: 'Lunar Systems', x: 0.085, y: 1350 }
    ];
    const evidence = [
      { id: 'ev-sc-comp', value: 12, unit: 'count', status: 'verified', type: 'supplied', scope: { periods: ['2026'], population: 'B2B Cohort', filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'Complete paired observations count', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Paired' } },
      { id: 'ev-sc-miss', value: 0, unit: 'count', status: 'verified', type: 'supplied', scope: { periods: ['2026'], population: 'B2B Cohort', filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'Missing count', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Paired' } },
      ...pointsData.flatMap(p => [
        { id: `ev-x-${p.id}`, value: p.x, unit: 'rate', status: 'verified', type: 'supplied', scope: { periods: ['2026'], population: p.label, filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'Conversion rate', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Ratio' } },
        { id: `ev-y-${p.id}`, value: p.y, unit: 'USD', status: 'verified', type: 'supplied', scope: { periods: ['2026'], population: p.label, filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'Average order value', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Currency' } }
      ])
    ];
    const story = {
      id: 'scatter-norm',
      version: '1',
      schemaVersion: '0.4.0',
      title: 'Conversion vs Order Value',
      summary: 'Paired observations across account tiers',
      synthetic: true,
      review: { numerical: 'verified', analytical: 'reviewed' },
      entityColors,
      evidence,
      datasets: [],
      scenes: []
    };
    const scene = {
      id: 's-sc-norm',
      title: 'B2B Account Tiers',
      alt: 'Scatterplot comparing Conversion Rate to Order Value',
      question: 'How do conversion rates correlate with average contract size across account segments?',
      takeaway: 'Enterprise accounts combine highest conversion (7.8%–9.1%) with highest contract value ($1,100–$1,420), whereas SMB accounts cluster tightly around 2.8%–4.5% conversion and $120–$190 AOV.',
      narration: 'Clear separation between SMB, Mid-Market, and Enterprise.',
      caveats: [],
      claimIds: [],
      durationMs: 3000,
      visual: {
        source: 'evidence',
        representation: 'analytical',
        family: 'scatter',
        sourceId: 'src-b2b',
        context: 'Paired account observations (H1 2026)',
        xLabel: 'Conversion Rate',
        yLabel: 'Average Order Value',
        xUnit: 'rate',
        yUnit: 'USD',
        completePairsId: 'ev-sc-comp',
        missingPairsId: 'ev-sc-miss',
        points: pointsData.map(p => ({
          entityId: p.tier,
          label: p.label,
          xId: `ev-x-${p.id}`,
          yId: `ev-y-${p.id}`
        }))
      }
    };
    window.renderAnalyticalChart(container, story, scene, { selectedEntityIds: [], id: 'sc-norm' });
  }

  // --- 3. Scatterplot: Difficult Case ---
  function renderScatterDifficult() {
    const container = document.getElementById('chart-scatter-difficult');
    if (!container || !window.renderAnalyticalChart) return;
    const pointsData = [
      { id: 'd1', tier: 'smb', label: 'Standard Shop A', x: 0.035, y: 150 },
      { id: 'd2', tier: 'smb', label: 'Coincident Shop B (Identical)', x: 0.035, y: 150 },
      { id: 'd3', tier: 'midmarket', label: 'Average MidMarket', x: 0.055, y: 400 },
      { id: 'd4', tier: 'enterprise', label: 'Extreme Outlier Megacorp', x: 0.145, y: 1850 },
      { id: 'd5', tier: 'smb', label: 'Incomplete Account (Missing Y)', x: 0.040, y: null }
    ];
    const evidence = [
      { id: 'ev-sc-diff-comp', value: 4, unit: 'count', status: 'verified', type: 'supplied', scope: { periods: ['2026'], population: 'Difficult Cohort', filters: [], exclusions: [], completeness: 'partial', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'Complete count', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Paired' } },
      { id: 'ev-sc-diff-miss', value: 1, unit: 'count', status: 'verified', type: 'supplied', scope: { periods: ['2026'], population: 'Difficult Cohort', filters: [], exclusions: [], completeness: 'partial', timezone: 'UTC' }, sourceIds: [], caveats: ['One observation lacks AOV record.'], assumptions: [], method: { operation: 'supplied', formula: 'Missing count', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Paired' } },
      ...pointsData.flatMap(p => [
        { id: `ev-xd-${p.id}`, value: p.x, unit: 'rate', status: 'verified', type: 'supplied', scope: { periods: ['2026'], population: p.label, filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'X', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Ratio' } },
        { id: `ev-yd-${p.id}`, value: p.y, unit: 'USD', status: p.y !== null ? 'verified' : 'missing', type: 'supplied', scope: { periods: ['2026'], population: p.label, filters: [], exclusions: [], completeness: p.y !== null ? 'complete' : 'missing', timezone: 'UTC' }, sourceIds: [], caveats: p.y === null ? ['No billing history.'] : [], assumptions: [], method: { operation: 'supplied', formula: 'Y', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Currency' }, ...(p.y === null ? { reason: 'No contract value recorded.' } : {}) }
      ])
    ];
    const story = {
      id: 'scatter-diff',
      version: '1',
      schemaVersion: '0.4.0',
      title: 'Difficult Scatter Observations',
      summary: 'Testing coincident marks, extreme outliers, and missing pairs',
      synthetic: true,
      review: { numerical: 'verified', analytical: 'reviewed' },
      entityColors,
      evidence,
      datasets: [],
      scenes: []
    };
    const scene = {
      id: 's-sc-diff',
      title: 'Coincident Points & Outliers',
      alt: 'Scatterplot with coincident coordinates and outliers',
      question: 'How does the visual handle identical points and outliers?',
      takeaway: '4 complete pairs rendered; 1 incomplete pair transparently audited in header.',
      narration: 'No synthetic jittering or dropped records.',
      caveats: ['One pair incomplete.'],
      claimIds: [],
      durationMs: 3000,
      visual: {
        source: 'evidence',
        representation: 'analytical',
        family: 'scatter',
        sourceId: 'src-diff',
        context: 'Stress testing bivariate distributions',
        xLabel: 'Conversion Rate',
        yLabel: 'Average Order Value',
        xUnit: 'rate',
        yUnit: 'USD',
        completePairsId: 'ev-sc-diff-comp',
        missingPairsId: 'ev-sc-diff-miss',
        points: pointsData.map(p => ({
          entityId: p.tier,
          label: p.label,
          xId: `ev-xd-${p.id}`,
          yId: `ev-yd-${p.id}`
        }))
      }
    };
    window.renderAnalyticalChart(container, story, scene, { selectedEntityIds: [], id: 'sc-diff' });
  }

  // --- 4. Cohort Heatmap: Normal Case ---
  function renderCohortNormal() {
    const container = document.getElementById('chart-cohort-normal');
    if (!container || !window.renderAnalyticalChart) return;
    const cohorts = [
      { id: 'q1_2025', label: 'Q1-2025 Cohort', entry: '2025-01', base: 1000, rates: [1.0, 0.65, 0.48, 0.38] },
      { id: 'q2_2025', label: 'Q2-2025 Cohort', entry: '2025-04', base: 1200, rates: [1.0, 0.70, 0.52, 0.42] },
      { id: 'q3_2025', label: 'Q3-2025 Cohort', entry: '2025-07', base: 1500, rates: [1.0, 0.75, 0.58, 0.46] },
      { id: 'q4_2025', label: 'Q4-2025 Cohort', entry: '2025-10', base: 1800, rates: [1.0, 0.82, 0.64, 0.51] }
    ];
    const evidence = [
      ...cohorts.flatMap((c, ci) => [
        { id: `ev-base-${c.id}`, value: c.base, unit: 'count', status: 'verified', type: 'supplied', scope: { periods: [c.entry], population: c.label, filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'Initial cohort base', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Fixed base' } },
        ...c.rates.flatMap((r, age) => [
          { id: `ev-rate-${c.id}-${age}`, value: r, unit: 'rate', status: 'verified', type: 'supplied', scope: { periods: [c.entry], population: c.label, filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'Active / base', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Retention' } },
          { id: `ev-cnt-${c.id}-${age}`, value: Math.round(c.base * r), unit: 'count', status: 'verified', type: 'supplied', scope: { periods: [c.entry], population: c.label, filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'Active users', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Count' } },
          { id: `ev-av-${c.id}-${age}`, value: 'observed', unit: 'text', status: 'verified', type: 'supplied', scope: { periods: [c.entry], population: c.label, filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'Availability state', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'State' } }
        ])
      ])
    ];
    const story = {
      id: 'cohort-norm',
      version: '1',
      schemaVersion: '0.4.0',
      title: 'Quarterly Cohort Retention',
      summary: '4 cohorts tracked across Ages 0-3 with perceptual ramp',
      synthetic: true,
      review: { numerical: 'verified', analytical: 'reviewed' },
      entityColors,
      evidence,
      datasets: [],
      scenes: []
    };
    const scene = {
      id: 's-co-norm',
      title: 'Quarterly Cohort Retention Grid',
      alt: 'Cohort retention matrix across ages 0-3',
      question: 'How has customer retention evolved across quarterly cohorts, and how do maturing cohorts compare at Month 3?',
      takeaway: 'Retention shows sustained improvement: Q4 cohort achieves 51% retention at Age 3 (up from 38% for Q1), reflecting onboarding enhancements implemented in mid-2025.',
      narration: 'Smooth sequential color ramp highlights cohort gains.',
      caveats: [],
      claimIds: [],
      durationMs: 3000,
      visual: {
        source: 'evidence',
        representation: 'analytical',
        family: 'cohort_matrix',
        sourceId: 'src-co-norm',
        context: 'Active users at calendar age / initial cohort base',
        metricDefinition: 'Active users divided by fixed initial base',
        asOfClosedMonth: '2026-03',
        maxAge: 3,
        retentionDefinition: 'active_at_age',
        rows: cohorts.map(c => ({
          entityId: c.id,
          label: c.label,
          entryMonth: c.entry,
          initialId: `ev-base-${c.id}`,
          cells: [0, 1, 2, 3].map(age => ({
            age,
            observationMonth: `2025-${String(Number(c.entry.slice(5, 7)) + age * 3).padStart(2, '0')}`,
            countId: `ev-cnt-${c.id}-${age}`,
            rateId: `ev-rate-${c.id}-${age}`,
            availabilityId: `ev-av-${c.id}-${age}`
          }))
        }))
      }
    };
    window.renderAnalyticalChart(container, story, scene, { selectedEntityIds: [], id: 'co-norm' });
  }

  // --- 4. Cohort Heatmap: Difficult Case (Immature & Missing) ---
  function renderCohortDifficult() {
    const container = document.getElementById('chart-cohort-difficult');
    if (!container || !window.renderAnalyticalChart) return;
    const cohorts = [
      { id: 'c_normal', label: 'Mature Cohort', entry: '2025-01', base: 1000, rates: [1.0, 0.65, null, 0.38], states: ['observed', 'observed', 'missing_data', 'observed'] },
      { id: 'c_diff', label: 'Zero-Base Cohort', entry: '2025-04', base: 0, rates: [null, null, null, null], states: ['zero_denominator', 'zero_denominator', 'zero_denominator', 'zero_denominator'] },
      { id: 'q4_2025', label: 'Recent Q4 Cohort', entry: '2025-10', base: 1200, rates: [1.0, 0.80, null, null], states: ['observed', 'observed', 'not_mature', 'not_mature'] }
    ];
    const evidence = [
      ...cohorts.flatMap((c) => [
        { id: `ev-based-${c.id}`, value: c.base, unit: 'count', status: c.base > 0 ? 'verified' : 'verified', type: 'supplied', scope: { periods: [c.entry], population: c.label, filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'Base', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Base' } },
        ...c.states.flatMap((state, age) => [
          { id: `ev-rated-${c.id}-${age}`, value: c.rates[age], unit: 'rate', status: state === 'observed' ? 'verified' : 'missing', type: 'supplied', scope: { periods: [c.entry], population: c.label, filters: [], exclusions: [], completeness: state === 'observed' ? 'complete' : 'missing', timezone: 'UTC' }, sourceIds: [], caveats: state !== 'observed' ? ['Unobserved cohort cell'] : [], assumptions: [], method: { operation: 'supplied', formula: 'Rate', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Rate' }, ...(state !== 'observed' ? { reason: state.replace(/_/g, ' ') } : {}) },
          { id: `ev-cntd-${c.id}-${age}`, value: c.rates[age] !== null ? Math.round(c.base * c.rates[age]) : null, unit: 'count', status: state === 'observed' ? 'verified' : 'missing', type: 'supplied', scope: { periods: [c.entry], population: c.label, filters: [], exclusions: [], completeness: state === 'observed' ? 'complete' : 'missing', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'Count', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'Count' } },
          { id: `ev-avd-${c.id}-${age}`, value: state, unit: 'text', status: 'verified', type: 'supplied', scope: { periods: [c.entry], population: c.label, filters: [], exclusions: [], completeness: 'complete', timezone: 'UTC' }, sourceIds: [], caveats: [], assumptions: [], method: { operation: 'supplied', formula: 'State', inputs: [], transformVersion: '0.1.0', tolerance: 1e-12, convention: 'State' } }
        ])
      ])
    ];
    const story = {
      id: 'cohort-diff',
      version: '1',
      schemaVersion: '0.4.0',
      title: 'Immature and Missing Cohort Grid',
      summary: 'Testing honest non-observed states',
      synthetic: true,
      review: { numerical: 'verified', analytical: 'reviewed' },
      entityColors,
      evidence,
      datasets: [],
      scenes: []
    };
    const scene = {
      id: 's-co-diff',
      title: 'Difficult Cohort Cases',
      alt: 'Cohort matrix displaying missing, immature, and zero-base states',
      question: 'How does the matrix differentiate between zero retention, immature future months, unobserved data, and cohorts with no starting users?',
      takeaway: 'Matrix prevents false alarms: recent Q4 cohort shows dashed borders for unobserved future months (immature), unobserved data shows hatched amber, and zero-base cohort shows No Base rather than misleading 0% drops.',
      narration: 'Never default unobserved cells to zero.',
      caveats: ['Multiple unobserved states.'],
      claimIds: [],
      durationMs: 3000,
      visual: {
        source: 'evidence',
        representation: 'analytical',
        family: 'cohort_matrix',
        sourceId: 'src-co-diff',
        context: 'Honest availability handling in retention grid',
        metricDefinition: 'Active users divided by fixed initial base',
        asOfClosedMonth: '2026-03',
        maxAge: 3,
        retentionDefinition: 'active_at_age',
        rows: cohorts.map(c => ({
          entityId: c.id,
          label: c.label,
          entryMonth: c.entry,
          initialId: `ev-based-${c.id}`,
          cells: [0, 1, 2, 3].map(age => ({
            age,
            observationMonth: `2025-${String(Number(c.entry.slice(5, 7)) + age * 3).padStart(2, '0')}`,
            countId: `ev-cntd-${c.id}-${age}`,
            rateId: `ev-rated-${c.id}-${age}`,
            availabilityId: `ev-avd-${c.id}-${age}`
          }))
        }))
      }
    };
    window.renderAnalyticalChart(container, story, scene, { selectedEntityIds: [], id: 'co-diff' });
  }

  // Initial render
  renderAll();
});
