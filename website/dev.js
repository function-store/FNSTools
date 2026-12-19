// Without script the links jump to twelve complete, readable articles.
(() => {
  const explorer = document.querySelector('.dev-explorer');
  const list = explorer.querySelector('.dev-list');
  const tabs = Array.from(list.querySelectorAll('a'));
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  const narrow = matchMedia('(max-width: 720px)');

  // The host may be registered but hidden. Each mockup keeps its own
  // switches, including the differently labelled Hub and Palette controls.
  const start = document.getElementById('quickstart');
  const startChoice = start.querySelector('.dev-start-choice');
  const walkthroughs = start.querySelectorAll('.dev-walkthrough');
  for (const host of start.querySelectorAll('.dev-pars')) {
    const auto = host.querySelector('[name="Autoregister"]');
    const display = host.querySelector('[name="Displayed"]');
    const status = host.querySelector('output');
    const result = host.parentElement.querySelector('.dev-example');
    function showHost() {
      status.value = auto.checked ? status.defaultValue : 'Idle';
      // The settings belong to the tool even when it stops syncing.
      if (host.closest('#quickstart-config')) return;
      const visible = auto.checked && (!display || display.checked);
      result.style.display = visible ? '' : 'none';
      result.ownerSVGElement.setAttribute('aria-hidden', String(!visible));
    }
    auto.disabled = false;
    if (display) display.disabled = false;
    host.addEventListener('change', showHost);
    showHost();
  }

  // Both pickers and the explorer follow the same example, without
  // navigating away when someone steps through the drawings.
  const frame = document.querySelector('.dev-map-frame');
  const single = frame.querySelector('.dev-single');
  const setupLink = document.querySelector('.dev-map-setup');
  const startLink = document.querySelector('.dev-jump[href="#quickstart"]');
  const picker = document.querySelector('.dev-mod-picker');
  const choice = picker.querySelector('select');
  const position = picker.querySelector('output');
  const [previous, next] = picker.querySelectorAll('button');
  function previewMod(key) {
    choice.value = key;
    const caption = document.querySelector(`.dev-mockup[data-view="${key}"] .dev-highlight`).textContent;
    single.querySelector('.dev-example').setAttribute('href', '#example-' + key);
    single.setAttribute('href', '#' + key);
    single.setAttribute('aria-label', 'Registry details for ' + caption);
    position.value = `${choice.selectedIndex + 1} / ${choice.length}`;
    position.setAttribute('aria-label', caption);
    startChoice.value = key;
    const guideId = 'quickstart-' + key;
    for (const guide of walkthroughs) guide.hidden = guide.id !== guideId;
    startLink.setAttribute('href', '#' + guideId);
    setupLink.setAttribute('href', '#' + guideId);
  }
  function chooseFromHero(key) {
    chooseMod(key);
    // A previous deep link would reselect the old example on a pending
    // hashchange. Keep the URL on the workspace while browsing in place.
    if (location.hash && location.hash !== '#workspace') history.replaceState(null, '', '#workspace');
  }
  function step(direction) {
    const index = (choice.selectedIndex + direction + choice.length) % choice.length;
    chooseFromHero(choice.options[index].value);
  }
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  choice.addEventListener('change', () => chooseFromHero(choice.value));
  startChoice.addEventListener('change', () => {
    chooseMod(startChoice.value);
    history.replaceState(null, '', setupLink.hash);
  });

  // A single selection controls the drawing, explanation and Python code.
  // Each example also works as an ordinary fragment link without JavaScript.
  function showExample(panel, key) {
    for (const part of panel.querySelectorAll('[data-view]')) {
      part.hidden = part.dataset.view !== key;
    }
    for (const option of panel.querySelectorAll('.dev-options a')) {
      if (option.hash === '#' + key) option.setAttribute('aria-current', 'true');
      else option.removeAttribute('aria-current');
    }
  }
  for (const panel of panels) {
    showExample(panel, panel.id);
    for (const option of panel.querySelectorAll('.dev-options a')) {
      option.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        chooseMod(option.hash.slice(1));
        history.replaceState(null, '', option.hash);
      });
    }
  }

  function select(index) {
    tabs.forEach((tab, i) => {
      const current = i === index;
      tab.tabIndex = current ? 0 : -1;
      tab.setAttribute('aria-selected', String(current));
      panels[i].hidden = !current;
    });
    const example = panels[index].querySelector('.dev-options a[aria-current]') || tabs[index];
    previewMod(example.hash.slice(1));
    return example.hash;
  }

  function activate(index) {
    const hash = select(index);
    history.replaceState(null, '', hash);
    tabs[index].focus({ preventScroll: true });
    const bounds = explorer.getBoundingClientRect();
    if (bounds.top < 74 || bounds.bottom > innerHeight) {
      explorer.scrollIntoView({ block: 'start' });
    }
  }

  list.setAttribute('role', 'tablist');
  function orient() {
    list.setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical');
  }
  orient();
  narrow.addEventListener('change', orient);
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.id = 'select-' + panel.id;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      activate(index);
    });
    tab.addEventListener('keydown', event => {
      const row = narrow.matches ? 3 : 1;
      const next = {
        ArrowDown: index + row, ArrowUp: index - row,
        ArrowRight: index + 1, ArrowLeft: index - 1,
        Home: 0, End: tabs.length - 1, ' ': index,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      activate((next + tabs.length) % tabs.length);
    });
  });

  function chooseMod(key) {
    const target = document.getElementById(key);
    const panel = target?.closest('.dev-entry');
    const index = panels.indexOf(panel);
    if (index < 0) return;
    showExample(panel, target.closest('[data-view]')?.dataset.view || panel.id);
    select(index);
    return true;
  }

  // #quickstart still works for the general guide. Each mod also has
  // a direct link to its walkthrough, e.g. #quickstart-timeline-transport.
  function selectHash() {
    const key = location.hash.slice(1);
    const guide = key.startsWith('quickstart-');
    if (chooseMod(guide ? key.slice('quickstart-'.length) : key)) return guide ? start : explorer;
  }
  const destination = selectHash();
  if (!destination) select(0);
  startChoice.hidden = false;
  picker.hidden = false;
  // Reloading after a selection change can restore a scroll position
  // measured against the old walkthrough or tab's height.
  if (location.hash === '#managers' || destination === start) {
    const initialHash = location.hash;
    window.addEventListener('pageshow', () => {
      if (location.hash !== initialHash) return;
      (destination || document.getElementById('managers')).scrollIntoView({ behavior: 'instant' });
    }, { once: true });
  }
  window.addEventListener('hashchange', event => {
    if (event.newURL === location.href) selectHash()?.scrollIntoView({ block: 'start' });
  });

  // The hero is a map of native fragment links. Keep its label close to
  // the highlighted control on pointer hover and on keyboard focus.
  const network = frame.querySelector('.dev-network');
  const tip = network.querySelector('.dev-map-tip');
  function showTip(link) {
    const area = link.querySelector('.ws-hit').getBoundingClientRect();
    const bounds = network.getBoundingClientRect();
    tip.textContent = link.getAttribute('aria-label');
    tip.style.setProperty('--mark', getComputedStyle(link).getPropertyValue('--mark'));
    tip.hidden = false;
    const left = Math.max(bounds.left, 0) + 4;
    const right = Math.min(bounds.right, innerWidth) - tip.offsetWidth - 4;
    const x = Math.max(left, Math.min(area.left + (area.width - tip.offsetWidth) / 2, right));
    const above = area.top - tip.offsetHeight - 8;
    tip.style.left = x - bounds.left + 'px';
    tip.style.top = (above > Math.max(75, bounds.top) ? above : area.bottom + 8) - bounds.top + 'px';
  }
  function hideTip() { tip.hidden = true; }
  for (const link of network.querySelectorAll('a')) {
    link.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') showTip(link); });
    link.addEventListener('pointerleave', hideTip);
    link.addEventListener('focus', () => { if (link.matches(':focus-visible')) showTip(link); });
    link.addEventListener('blur', hideTip);
  }
  network.addEventListener('keydown', event => { if (event.key === 'Escape') hideTip(); });
  network.addEventListener('click', hideTip);
  window.addEventListener('resize', hideTip);

  // docs.js handles the clipboard and its fallback for all site copy buttons.
  document.querySelectorAll('.dev .copy-btn').forEach(button => { button.hidden = false; });

  // Show just the call for the widget the reader changed. The other tool
  // keeps its own visibility setting, even when both share the same bar.
  const demo = document.querySelector('.dev-manager-demo');
  const controls = demo.querySelector('.dev-manager-inputs');
  const [button, meter] = controls.querySelectorAll('input');
  const bar = demo.querySelector('svg');
  function showWidgets(changed) {
    const names = [];
    if (button.checked) names.push('My Tool button');
    if (meter.checked) names.push('Out level meter');
    bar.setAttribute('aria-label', 'TouchDesigner toolbar with ' + (names.join(' and ') || 'no added controls'));
    bar.querySelector('#dev-button').style.display = button.checked ? '' : 'none';
    const levels = bar.querySelector('#dev-meter');
    levels.style.display = meter.checked ? '' : 'none';
    levels.setAttribute('x', button.checked ? 0 : -124); // move into the button's slot
    demo.querySelector('output').textContent = `show_widget('${changed.value}', ${changed.checked ? 'True' : 'False'})`;
  }
  controls.addEventListener('change', event => showWidgets(event.target));
  showWidgets(meter);
  controls.hidden = false;

  // Keep the whole window in the overview. At reading size a phone can pan
  // across the drawing, starting at the actual control highlighted in art.svg.
  const zoom = document.querySelector('.dev-zoom');
  if (typeof zoom.showModal !== 'function') return;
  const view = zoom.querySelector('.dev-zoom-view');
  function focusExample(screen) {
    const example = screen.querySelector('.dev-example').getAttribute('href');
    const { x, y, width, height } = document.querySelector(example + ' [data-focus]').getBBox();
    const scale = screen.clientWidth / screen.viewBox.baseVal.width;
    // Wide contributions such as a command result have their label on the left.
    view.scrollLeft = scale * x - Math.max(12, (view.clientWidth - scale * width) / 2);
    view.scrollTop = scale * (y + height / 2) - view.clientHeight / 2;
  }
  // Move just the visible, clickable drawing so the SVG IDs stay unique.
  const expand = document.querySelector('.dev-map-expand');
  const allMods = document.querySelector('.dev-map-mode [value="all"]');
  expand.hidden = false;
  expand.addEventListener('click', () => {
    hideTip();
    const all = allMods.checked;
    zoom.querySelector('strong').textContent = all
      ? (narrow.matches ? 'Swipe to explore. Tap a highlighted mod.' : 'Pick a highlighted mod to see its setup')
      : single.getAttribute('aria-label');
    view.replaceChildren(all ? network : single);
    zoom.showModal();
    if (all) view.scrollTo(0, 0);
    else focusExample(single.querySelector('.dev-screen'));
  });
  zoom.addEventListener('close', () => {
    if (view.contains(network)) frame.append(network);
    if (view.contains(single)) frame.prepend(single);
  });
  view.addEventListener('click', event => {
    if (!event.target.closest('a') || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    zoom.close();
  });
  for (const button of explorer.querySelectorAll('.dev-enlarge')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const figure = button.closest('figure');
      const screen = figure.querySelector('.dev-screen').cloneNode(true);
      zoom.querySelector('strong').textContent = figure.querySelector('.dev-highlight').textContent;
      view.replaceChildren(screen);
      zoom.showModal();
      focusExample(screen);
    });
  }
  zoom.addEventListener('click', event => {
    if (event.target === zoom) zoom.close();
  });
})();
