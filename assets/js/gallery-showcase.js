(() => {
  const exhibit = document.getElementById('gallery-exhibit');
  const host = document.getElementById('gallery-player');
  const status = document.getElementById('gallery-player-message');
  const type = document.getElementById('gallery-exhibit-type');
  const title = document.getElementById('gallery-exhibit-title');
  const scope = document.getElementById('gallery-exhibit-scope');
  const storyLink = document.getElementById('gallery-story-link');
  const cases = [...document.querySelectorAll('[data-gallery-case]')];
  let player;
  let pending;
  let active;

  async function selectCase(button) {
    if (active === button && (player || pending)) return;

    pending?.abort();
    player?.destroy();
    player = undefined;
    active = button;
    const { galleryCase, question, scope: caseScope, scene } = button.dataset;
    const request = new AbortController();
    pending = request;

    cases.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    type.textContent = button.querySelector('.gallery-case-name').textContent;
    title.textContent = question;
    scope.textContent = caseScope;
    storyLink.href = `examples/gallery-${galleryCase}.html`;
    host.hidden = true;
    status.classList.remove('sr-only');
    status.textContent = 'Loading the interactive chart…';
    exhibit.setAttribute('aria-busy', 'true');

    try {
      if (typeof window.mountPlayer !== 'function') throw new Error('Player bundle unavailable');
      const response = await fetch(`assets/data/gallery-${galleryCase}.json`, { signal: request.signal });
      if (!response.ok) throw new Error('Story data unavailable');
      const story = await response.json();
      if (request.signal.aborted) return;

      host.hidden = false;
      player = window.mountPlayer(host, story, { history: false, theme: 'light' });
      host.querySelector('.story-header').remove();
      const stage = host.querySelector('.chart-stage');
      host.querySelector('.scene-copy').after(stage, host.querySelector('.scene-nav'));
      if (scene) {
        const sceneIndex = story.narrative.mainPath.indexOf(scene);
        host.querySelectorAll('.scene-nav button')[sceneIndex]?.click();
      }
      status.classList.add('sr-only');
      status.textContent = `${type.textContent} loaded.`;
    } catch {
      if (request.signal.aborted) return;
      player?.destroy();
      player = undefined;
      host.hidden = true;
      status.textContent = 'The chart preview could not load. Open the full story to continue.';
    } finally {
      if (pending === request) {
        pending = undefined;
        exhibit.removeAttribute('aria-busy');
      }
    }
  }

  cases.forEach(button => button.addEventListener('click', () => selectCase(button)));
  const requestedCase = new URLSearchParams(window.location.search).get('example');
  selectCase(cases.find(button => button.dataset.galleryCase === requestedCase) ?? cases[0]);
})();
