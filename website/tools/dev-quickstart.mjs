// The Registration mockup uses the same values as the explorer, in the
// order of the host's actual parameters. Only registration and visibility
// are interactive. The other fields show what to enter in TouchDesigner.
function hostPanel(name, view, registration, esc) {
  const values = new Map(view.fields.map(field => [field.name, field.value]));
  const labels = new Map(registration.map(p => [p.name, esc(p.label)]));
  const canonical = values.get('Canonicalname');
  const extra = ['Displayed', 'Regstatus'];
  if (view.key === 'toolbar') extra.push('Callback', 'Barwidth');
  if (view.key.startsWith('hub-')) extra.push('Tabparams');
  const rows = registration.filter(p => values.has(p.name) || extra.includes(p.name)).map(p => {
    const label = labels.get(p.name);
    if (p.name === 'Regstatus') {
      return `<div class="dev-par-row">${label} <output>Registered: ${esc(canonical)}</output></div>`;
    }
    if (p.name === 'Autoregister' || p.name === 'Displayed') {
      return `<label class="dev-par-row"><span>${label}</span><input name="${p.name}" type="checkbox" role="switch" checked disabled><span class="dev-switch" aria-hidden="true"></span></label>`;
    }
    return `<div class="dev-par-row">${label} <code>${esc(values.get(p.name) ?? String(p.default ?? ''))}</code></div>`;
  });
  const panel = `<div class="dev-pars">
    <div class="dev-par-title">COMP <code>${esc(name)}</code></div>
    <div class="dev-par-tabs"><strong>Registration</strong> <span>About</span> <span>Common</span></div>
    ${rows.join('\n    ')}
  </div>`;
  const publish = labels.get('Autoregister');
  const display = labels.get('Displayed');
  const hint = display
    ? `Switch off <strong>${display}</strong> to hide it, or <strong>${publish}</strong> to remove its registration.`
    : `Turn off <strong>${publish}</strong> to remove this registration. The tool stays in your project.`;
  return { panel, publish, hint, target: labels.get('Comp'), canonical: esc(canonical) };
}

// These two examples publish from an extension method. Reuse the call from
// the explorer and supply its argument relative to the owning component.
function extensionMethod(name, view) {
  const { method, panel } = view.quickStart;
  const child = panel ? `\n    panel = tool.opex('${panel}')` : '';
  return `def ${method}(self):
    key = '${name.toUpperCase()}'
    reg = getattr(op, key, None)
    if reg is None:
        return
    tool = self.ownerComp${child}
    return reg.${view.call.replaceAll('\n', '\n    ')}`;
}

export function quickStart({ id, name, view, registration, esc, md, snippet }) {
  const { key, quickStart: start, callback } = view;
  const host = view.fields.length > 0;
  if (!start?.title || !start.prepare || !start.check || !/^\d+ \d+ \d+ \d+$/.test(start.crop) ||
      (!callback && !start.configure) || (!host && (!start.method || (view.inputs === 'panel' && !start.panel)))) {
    throw new Error(`Incomplete quick start for ${key}`);
  }
  const tool = esc(start.tool || 'my_tool');
  const file = `<code>${esc(name)}.tox</code>`;
  const method = callback ? 'Python callback' : host ? 'No Python required' : 'Python API';
  const drop = id === 'command'
    ? `Drop ${file} into the project. Commands have no Registration page.`
    : `Drop ${file} inside <code>${tool}</code>. This host starts the shared registry if needed.`;
  const config = host ? hostPanel(name, view, registration, esc) : null;
  let configure = md.renderInline(start.configure || '');
  if (config) {
    if (callback) {
      configure = 'Pulse <strong>Create Callbacks</strong>. In <code>opmenu_callbacks</code>, replace the matching functions with the code below.';
    }
    configure = `Open the host’s <strong>Registration</strong> page. Keep <strong>${config.target}</strong> at <code>..</code> for the parent. Use a unique <strong>Canonical Name</strong> such as <code>${config.canonical}</code>. ${configure} Enable <strong>${config.publish}</strong>.`;
  }
  const code = callback ? `<details class="dev-more">
    <summary>Callback code</summary>
    ${snippet('start-' + key, 'opmenu_callbacks', callback)}
  </details>` : '';
  const instructions = config ? config.panel
    : snippet('start-' + key, 'Python extension', extensionMethod(name, view));
  const note = id === 'toolbar'
    ? '<p class="dev-kit-note"><strong>Full toolkit only</strong> · FNSTools Hub lets you <a href="/docs/fns-hub/#drop-to-register">drop a panel on the FNS button</a> to add the host for you. The DevKit works without Hub or the button.</p>'
    : '';
  const intro = id === 'hub'
    ? 'The DevKit can register a tab on its own. You need <a href="/docs/fns-hub/">Hub from the full toolkit</a> to see it.'
    : host ? 'You can start in an empty project.' : 'The code goes in your tool’s <a href="https://derivative.ca/UserGuide/Extensions">extension class</a>.';
  const meter = key === 'toolbar-meter';
  return `<article id="quickstart-${key}" class="dev-walkthrough">
    <p class="dev-kicker">Quick start · ${method}</p>
    <h2>${esc(start.title)}</h2>
    <p class="dev-start-intro">Unzip the latest DevKit and open TouchDesigner 2025.33070 or newer. ${intro}</p>
    <div class="dev-recipe">
      <ol class="dev-steps">
        <li>
          <h3>Prepare your tool</h3>
          <p>${md.renderInline(start.prepare)} ${drop}</p>
        </li>
        <li>
          <h3>${callback ? 'Connect the callback DAT' : host ? 'Set the host’s parameters' : 'Register from your extension'}</h3>
          <p>${configure}</p>${code}
        </li>
        <li>
          <h3>Check the result</h3>
          <p>${md.renderInline(start.check)}${host ? ' Save the parent COMP as a <code>.tox</code> with the host inside.' : ''}</p>
        </li>
      </ol>
      <figure class="dev-host-demo">
        <figcaption>TouchDesigner UI mockup <span>Inside <code>${tool}</code></span></figcaption>
        ${instructions}
        <svg class="dev-screen" viewBox="${start.crop}" role="img" aria-label="${esc(view.illustration)}">
          <use href="#dev-editor"/>
          ${meter ? '<use href="#td-bar-button"/>' : ''}
          <use class="dev-example" href="#${meter ? 'td-bar-meter' : 'example-' + key}"/>
        </svg>
        ${config ? `<p>${config.hint}</p>` : ''}
      </figure>
      <a class="dev-detail-link" href="#${key}">Registry details ↓</a>
    </div>
    ${note}
  </article>`;
}
