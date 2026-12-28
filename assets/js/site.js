/**
 * Data Storytelling Toolkit — Product Website Interactive Features
 * Pure vanilla JavaScript (ES2022) for client browsers.
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initDemoTabs();
  initExampleFilters();
  initStoryLaunchers();
});

// Mobile Navigation Drawer Toggle
function initMobileNav() {
  const toggleBtn = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (!toggleBtn || !navLinks) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('mobile-open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });
}

// Interactive Demonstration Tabs on Home Page
let demoPlayerInstance = null;

function initDemoTabs() {
  const tabs = document.querySelectorAll('.demo-tab');
  const panes = document.querySelectorAll('.demo-pane');
  if (!tabs.length || !panes.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-target');
      if (!targetId) return;

      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      panes.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const activePane = document.getElementById(targetId);
      if (activePane) {
        activePane.classList.add('active');
      }

      // If opening tab 3 (interactive player), ensure the player is mounted
      if (targetId === 'pane-story') {
        mountDemoPlayer();
      }
    });
  });

  // Story selector within the demo player tab (Mix Shift vs Starbucks vs NVIDIA)
  const selector = document.getElementById('demo-story-select');
  if (selector) {
    selector.addEventListener('change', (e) => {
      const storyKey = e.target.value;
      loadDemoStory(storyKey);
    });
  }
}

async function mountDemoPlayer(storyKey = 'subscription-funnel-mix') {
  const container = document.getElementById('demo-player-container');
  if (!container) return;

  // If already mounted with the same story, don't re-mount
  if (container.dataset.mountedStory === storyKey && demoPlayerInstance) {
    return;
  }

  container.innerHTML = '<div style="padding: 40px; text-align: center; color: var(--text-muted);"><span class="pill pill-cyan">Loading offline story player...</span></div>';

  try {
    const res = await fetch(`assets/data/${storyKey}.json`);
    if (!res.ok) throw new Error(`Could not load story file: ${res.statusText}`);
    const storyData = await res.json();

    if (demoPlayerInstance && typeof demoPlayerInstance.destroy === 'function') {
      try { demoPlayerInstance.destroy(); } catch (_) {}
    }

    container.innerHTML = '';
    const mountFn = window.mountPlayer;
    if (typeof mountFn === 'function') {
      demoPlayerInstance = mountFn(container, storyData, { theme: 'dark' });
      window.demoPlayerInstance = demoPlayerInstance;
      container.dataset.mountedStory = storyKey;
    } else {
      container.innerHTML = '<div class="callout-box boundary"><h4>Player Runtime Pending</h4><p>Player runtime bundle not loaded on this view. Run <code>npm run build</code> to generate <code>website/assets/vendor/player.js</code>.</p></div>';
    }
  } catch (err) {
    container.innerHTML = `<div class="callout-box boundary"><h4>Notice</h4><p>Could not mount demo: ${err && err.message ? err.message : String(err)}</p></div>`;
  }
}

async function loadDemoStory(storyKey) {
  await mountDemoPlayer(storyKey);
}

// Filter buttons on EXAMPLES page
function initExampleFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.example-card');
  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'grid';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

// Story launch helpers (inline preview drawer if requested)
function initStoryLaunchers() {
  const previewButtons = document.querySelectorAll('[data-preview-story]');
  previewButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const storyId = btn.getAttribute('data-preview-story');
      const drawer = document.getElementById(`preview-${storyId}`);
      if (!drawer) return;

      const isHidden = drawer.hidden;
      drawer.hidden = !isHidden;
      btn.textContent = isHidden ? 'Hide Embedded Player' : 'Open Embedded Player';

      if (isHidden) {
        const frameContainer = drawer.querySelector('.preview-frame-container');
        if (frameContainer && !frameContainer.hasChildNodes()) {
          const iframe = document.createElement('iframe');
          iframe.src = `examples/${storyId}.html`;
          iframe.style.width = '100%';
          iframe.style.height = '680px';
          iframe.style.border = '1px solid var(--border-medium)';
          iframe.style.borderRadius = 'var(--radius-md)';
          iframe.setAttribute('title', `Interactive story player for ${storyId}`);
          frameContainer.appendChild(iframe);
        }
      }
    });
  });
}
