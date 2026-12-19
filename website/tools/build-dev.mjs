// Static first: the links, examples and drawings are all in the HTML.
// dev.js turns the same list of anchors and articles into a switcher.
import fs from 'node:fs';
import { quickStart } from './dev-quickstart.mjs';

const read = file => fs.readFileSync(new URL(`../content/dev/${file}`, import.meta.url), 'utf8');
const artwork = read('art.svg');
const entries = JSON.parse(read('registries.json'));
export const registryIds = new Map(entries.map(({ name }) => [
  name, name.replace(/^FNS_|Registry$/g, '').toLowerCase(),
]));

const icon = id => `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-${id}"/></svg>`;
const stamp = `master = root.opex('FNS_ToolbarRegistry')
master.StampHost(root.opex('my_tool'))`;
const manage = `def show_widget(name, visible):
    key = 'FNS_TOOLBARREGISTRY'
    reg = getattr(op, key, None)
    if reg is not None:
        reg.SetWidgetDisplay(
            name, visible
        )`;

export function devPage({ pages, bucket, esc, md, highlight, featuresOf, parameters = {} }) {
  const zip = `${bucket}/latest/FNSTools-DevKit.zip`;
  const download = `<a class="btn btn-primary dev-download" href="${zip}" download>${icon('download')}Download latest DevKit <span>.zip</span></a>`;
  const snippet = (id, label, code, call = '') => `<div class="dev-code docs-body">
    <div><span>${label}</span><button hidden class="copy-btn" type="button" data-copy-from="${id}" aria-live="polite">Copy</button></div>
    <pre><code id="${id}" class="language-python">${highlight(code, 'python')}${call ? `\n\n<output>${esc(call)}</output>` : ''}</code></pre>
  </div>`;

  // Use the same feature records and heading anchors as /features/ and the
  // individual package docs. Lead with the features tagged for tool authors.
  function featureList(page) {
    const features = featuresOf(page);
    if (!features.length) throw new Error(`${page.name} has no documented features for /dev/`);
    const authors = features.filter(f => f.authors);
    const group = (title, items) => items.length ? `
      <h4>${title}</h4>
      <ul>${items.map(f => `
        <li>
          <a href="/docs/${page.slug}/${f.anchor ? `#${esc(f.anchor)}` : ''}">${esc(f.name)} <span aria-hidden="true">↗</span></a>
          <p>${md.renderInline(f.does)}${f.platform ? ` <em>${esc(f.platform)}</em>` : ''}</p>
        </li>`).join('')}
      </ul>` : '';
    return `<details class="dev-features">
      <summary>${icon('features')}All ${features.length} features${authors.length ? ` <span>${authors.length} for tool authors</span>` : ''}</summary>
      <p class="dev-feature-note">The DevKit includes the registries. The FNS button, Hub and Console come with the <a href="/docs/fns-hub/">full toolkit</a>. Other tools are <a href="/#tools">separate packages</a>.</p>
      ${group('For tool authors', authors)}
      ${group('Using the registry', features.filter(f => !f.authors))}
      <a class="dev-return" href="#registries">Back to registries ↑</a>
    </details>`;
  }

  if (new Set(registryIds.values()).size !== entries.length) {
    throw new Error('Duplicate registry in content/dev/registries.json');
  }
  const nav = [];
  const starts = [];
  const modLinks = new Map();
  const modOptions = [];
  const index = [];
  const articles = entries.map(({ name, label, title, description, examples, anchor = 'for-tool-authors' }) => {
    const id = registryIds.get(name);
    const page = pages.find(p => p.name === name);
    if (!page || !examples?.length || !artwork.includes(`id="icon-${id}"`)) {
      throw new Error(`${name} needs a published docs page, an icon and examples for /dev/`);
    }
    nav.push(`<a href="#${id}" title="${esc(name)}.tox">${icon(id)}${esc(label)}</a>`);
    const shortcut = name.toUpperCase();
    const multiple = examples.length > 1;
    // Both views use TouchDesigner's exported labels and menu values.
    const registration = parameters[name]?.filter(p => p.page === 'Registration') || [];
    function fieldsFor(example) {
      if (!example.parameters) return [];
      const settings = { Comp: '..', Canonicalname: 'my_tool', ...example.parameters, Autoregister: true };
      return Object.entries(settings).map(([field, value]) => {
        const par = registration.find(p => p.name === field);
        if (!par) throw new Error(`${name} has no Registration parameter ${field}`);
        const display = par.menu ? par.menu.find(m => m.name === value)?.label
          : typeof value === 'boolean' ? (value ? 'On' : 'Off') : value;
        if (display == null) throw new Error(`Invalid ${field} on ${name}: ${value}`);
        return { name: field, label: par.label, value: String(display) };
      });
    }
    const views = examples.map((example, i) => {
      // The first illustration is the registry's existing permalink.
      const key = i ? `${id}-${example.id}` : id;
      if ((i && !/^[a-z][a-z0-9]*$/.test(example.id || '')) || modLinks.has(key)
          || (multiple && !example.label) || !example.illustration || !artwork.includes(`id="example-${key}"`)) {
        throw new Error(`${name} needs a unique captioned illustration for ${key}`);
      }
      modLinks.set(key, `${label} · ${example.label || example.illustration}`);
      const option = example.label ? `${label} · ${example.label}` : label;
      modOptions.push(`<option value="${key}">${esc(option)}</option>`);
      const view = { ...example, key, fields: fieldsFor(example) };
      starts.push(quickStart({ id, name, view, registration, esc, md, snippet }));
      return view;
    });
    index.push(`<li><strong>${icon(id)}${esc(label)}</strong>${views.map(v =>
      `<a href="#${v.key}">${esc(v.label || v.illustration)} <span aria-hidden="true">↗</span></a>`).join('')}</li>`);
    const picker = multiple ? `<nav class="dev-options" aria-label="${esc(label)} examples">
      <span>Examples</span>
      ${views.map(v => `<a href="#${v.key}">${esc(v.label)}</a>`).join('\n      ')}
    </nav>` : '';
    const drawing = v => `<figure class="dev-mockup" data-view="${v.key}"${v.key === id ? '' : ` id="${v.key}"`}>
      <svg class="dev-screen" viewBox="0 0 640 314" role="img" aria-label="TouchDesigner UI mockup. ${esc(v.illustration)} highlighted in yellow.">
        <use href="#dev-editor"/>
        <use class="dev-example" href="#example-${v.key}"/>
      </svg>
      <figcaption>
        <span>TouchDesigner UI mockup</span>
        <span class="dev-highlight">${esc(v.illustration)}</span>
        <button hidden type="button" class="dev-enlarge" aria-label="Enlarge ${esc(v.label || label)} mockup" aria-haspopup="dialog" title="Enlarge mockup">${icon('enlarge')}</button>
      </figcaption>
    </figure>`;
    const fallbackLabel = v => multiple ? `<strong class="dev-view-name">${esc(v.label)}</strong> ` : '';
    function setup(v) {
      const start = `<a class="dev-start-link" href="#quickstart-${v.key}">Quick start ↑</a>`;
      if (!v.fields.length) return start;
      const fields = v.fields.map(field =>
        `<div><dt>${esc(field.label)}</dt><dd><code>${esc(field.value)}</code></dd></div>`);
      return `<div class="dev-fields">
        <h4>Registration ${start}</h4>
        <p>Drop the <code>.tox</code> inside your tool COMP and set these custom parameters. <code>..</code> points to the parent.${v.callback ? ' Pulse <strong>Create Callbacks</strong> to make the DAT, then add the callback below.' : ''}</p>
        <dl>${fields.join('')}</dl>
      </div>`;
    }
    function guidance(v) {
      const callback = v.callback ? `<details class="dev-more">
        <summary>Callback DAT for ${esc(v.label)}</summary>
        <p>Replace the matching functions in <code>opmenu_callbacks</code> with this code.</p>
        ${snippet(`callback-${v.key}`, 'opmenu_callbacks', v.callback)}
      </details>` : '';
      return `<div data-view="${v.key}">
        <p>${fallbackLabel(v)}${md.renderInline(v.tip)}</p>
        ${setup(v)}${callback}
      </div>`;
    }
    function python(v) {
      const fn = `add_${v.key.replaceAll('-', '_')}`;
      const code = `def ${fn}(${v.inputs}):
    key = '${shortcut}'
    reg = getattr(op, key, None)
    if reg is None:
        return
    return reg.${v.call.replaceAll('\n', '\n    ')}`;
      const how = id === 'command'
        ? 'On each project open, call <code>add_command(tool)</code> once the registry is ready. The COMP needs a promoted <code>ResetView()</code> method. Search for Reset View in <a href="/docs/fns-commandpalette/">CommandPalette</a> to run it.'
        : `${v.parameters ? 'Skip this call if the host already registers your tool. ' : ''}To register from Python, call <code>${fn}(${esc(v.inputs)})</code> on each project open once the registry is ready.`;
      return `<div data-view="${v.key}">
        ${fallbackLabel(v)}
        <p>${how}</p>
        ${snippet(`code-${v.key}`, `op.${shortcut}`, code)}
      </div>`;
    }
    return `<article class="dev-entry" id="${id}" aria-labelledby="${id}-title">
      ${picker}
      ${views.map(drawing).join('\n      ')}
      <div class="dev-info">
        <div class="dev-entry-heading"><code class="dev-file">${esc(name)}.tox</code><a href="#workspace">Back to mockup ↑</a></div>
        <h3 id="${id}-title">${esc(title)}</h3>
        <p>${md.renderInline(description)}</p>
        <div aria-live="polite">
          ${views.map(guidance).join('\n          ')}
        </div>
        <div class="dev-api">
          <a href="/docs/${page.slug}/#${anchor}">Author guide <span aria-hidden="true">→</span></a>
          <details>
            <summary><span aria-hidden="true">&lt;/&gt;</span> Python API</summary>
            ${views.map(python).join('\n            ')}
          </details>
        </div>
        ${featureList(page)}
      </div>
    </article>`;
  });

  const explorer = `<nav class="dev-list" aria-label="Registries">
    ${nav.join('\n    ')}
  </nav>
  <div class="dev-entries">
    ${articles.join('\n    ')}
  </div>`;
  // The drawing owns the shape and position of each link. The example
  // records own its destination and accessible name, including variants.
  const [firstMod, firstLabel] = modLinks.entries().next().value;
  const modIndex = `<details class="dev-mod-index">
    <summary>Mod index (${modLinks.size})</summary>
    <ul>${index.join('\n    ')}</ul>
  </details>`;
  // Two parts of the surrounding UI demonstrate concepts across examples.
  modLinks.set('quickstart', 'Quick start · Put the registry inside your tool');
  modLinks.set('managers', 'FNSTools Hub · Visual managers');
  const workspace = read('workspace.svg').replace(/<a href="#([^"]+)"/g, (link, key) => {
    const label = modLinks.get(key);
    if (!label) throw new Error(`Unknown or duplicate workspace link #${key}`);
    modLinks.delete(key);
    return `${link} aria-label="${esc(label)}"`;
  });
  if (modLinks.size) throw new Error(`Missing workspace links for ${[...modLinks.keys()].join(', ')}`);
  const blocks = {
    ARTWORK: artwork, DOWNLOAD: download, QUICKSTART: starts.join('\n      '), REGISTRIES: explorer,
    WORKSPACE: workspace, ENLARGE: icon('enlarge'), MOD_INDEX: modIndex,
    MOD_OPTIONS: modOptions.join(''), FIRST_MOD: firstMod, FIRST_LABEL: esc(firstLabel),
    STAMP: snippet('stamp-host', 'Python Textport', stamp),
    MANAGE: snippet('manage-toolbar', 'Python Textport', manage, "show_widget('audio_meter', True)"),
  };
  let body = read('page.html');
  for (const [key, html] of Object.entries(blocks)) {
    const marker = `<!-- ${key} -->`;
    if (!body.includes(marker)) throw new Error(`content/dev/page.html is missing ${marker}`);
    body = body.replaceAll(marker, () => html);
  }
  return body;
}
