(() => {
  // These descriptions explain the visual forms. All plotted values and chart
  // interactions come from the canonical composed gallery and shared player.
  const exhibits = [
    {
      title: 'Compare the gap. Follow the change.',
      description: 'Dumbbell and slope charts pair store conversion rates across two quarters. Synthetic data; focus a store to inspect its values.',
    },
    {
      title: 'Read retention across cohorts and ages.',
      description: 'A cohort matrix and retention curves show the share active at each age. Synthetic data; inspect a cell or point for its value and observation status.',
    },
    {
      title: 'Trace the relationship. Check the distribution.',
      description: 'A connected scatterplot follows monthly order value and conversion; a histogram shows the order-value distribution. Synthetic data; association does not establish cause.',
    },
    {
      title: 'Follow the trend against the plan.',
      description: 'A line chart places monthly active users against a target corridor, alongside a KPI scorecard. Synthetic data; move across the line to inspect the nearest observation.',
    },
  ];
  let mounted;

  window.mountShowcaseGallery = function mountShowcaseGallery() {
    if (mounted) return mounted;
    mounted = mount().catch(error => {
      mounted = undefined;
      throw error;
    });
    return mounted;
  };

  async function mount() {
    const host = document.getElementById('variety-player');
    const tablist = document.getElementById('variety-tabs');
    const panel = document.getElementById('variety-panel');
    const title = document.getElementById('variety-title');
    const description = document.getElementById('variety-description');
    const link = document.getElementById('variety-link');
    const tabs = tablist ? [...tablist.querySelectorAll('[role="tab"][data-variety-index]')] : [];
    const story = window.showcaseData?.gallery;
    if (!host || !tablist || !panel || !title || !description || !link || tabs.length !== exhibits.length || !story) {
      throw new Error('The composed gallery needs its host markup and canonical story data.');
    }

    let player;
    let destroyed = false;
    let activeIndex = 0;
    let navigation = [];
    const listeners = [];
    const listen = (element, event, handler) => {
      element.addEventListener(event, handler);
      listeners.push(() => element.removeEventListener(event, handler));
    };
    function updateExhibit(index) {
      activeIndex = index;
      tabs.forEach(tab => {
        const selected = Number(tab.dataset.varietyIndex) === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected) panel.setAttribute('aria-labelledby', tab.id);
      });
      title.textContent = exhibits[index].title;
      description.textContent = exhibits[index].description;
      panel.dataset.varietyIndex = String(index);
    }
    function select(index) {
      updateExhibit(index);
      // Use the player's own scene navigation to settle transitions correctly.
      // Programmatic click does not move focus away from the external tab.
      navigation[index]?.click();
    }

    tabs.forEach((tab, index) => {
      tab.id ||= `variety-tab-${index}`;
      tab.setAttribute('aria-controls', panel.id);
      listen(tab, 'click', () => select(Number(tab.dataset.varietyIndex)));
      listen(tab, 'keydown', event => {
        const current = Number(tab.dataset.varietyIndex);
        const destination = event.key === 'ArrowRight' ? (current + 1) % tabs.length
          : event.key === 'ArrowLeft' ? (current + tabs.length - 1) % tabs.length
            : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
        if (destination === null) return;
        event.preventDefault();
        event.stopPropagation();
        select(destination);
        tabs.find(option => Number(option.dataset.varietyIndex) === destination)?.focus();
      });
    });
    link.setAttribute('href', 'examples/composed-gallery.html');
    updateExhibit(0);
    panel.setAttribute('aria-busy', 'true');

    // Keep external tabs in sync if shared player controls change the scene.
    const observer = new MutationObserver(() => {
      if (destroyed) return;
      const index = navigation.findIndex(button => button.getAttribute('aria-current') === 'step');
      if (index >= 0 && index !== activeIndex) updateExhibit(index);
    });

    try {
      await window.ensureShowcasePlayer();
      player = window.mountPlayer(host, story, {
        history: false,
        theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
      });
      navigation = [...host.querySelectorAll('.scene-nav button')];
      if (navigation.length !== exhibits.length) throw new Error('The composed gallery requires four canonical scenes.');
      observer.observe(host.querySelector('.scene-nav'), { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
      select(activeIndex);
      host.dataset.galleryReady = 'true';
    } catch (error) {
      observer.disconnect();
      listeners.forEach(remove => remove());
      player?.destroy();
      const fallback = document.createElement('p');
      fallback.className = 'variety-load-message';
      fallback.setAttribute('role', 'status');
      fallback.textContent = 'The live preview could not load. Open the full story to explore these charts.';
      host.replaceChildren(fallback);
      throw error;
    } finally {
      panel.removeAttribute('aria-busy');
    }

    return {
      setTheme(theme) { if (!destroyed) player.setTheme(theme); },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        observer.disconnect();
        listeners.forEach(remove => remove());
        player.destroy();
        delete host.dataset.galleryReady;
        mounted = undefined;
      },
    };
  }
})();
