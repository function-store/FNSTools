---
package: FNS_OpMenuRegistry
summary: 'Add a panel to OP Create from the Registration page. Add search words, row decorations, right-click items, filters and alternatives with callbacks.'
features:
  - name: Why use it
    anchor: why-use-it
  - name: How to use it
    anchor: how-to-use-it
  - name: What tools contribute
    anchor: what-tools-contribute
  - name: For tool authors
    anchor: for-tool-authors
feature_list:
  - name: Shared OP Create dialog surface
    anchor: why-use-it
    does: 'Arbitrates between the tools that change the OP Create dialog, and the dialog goes back to stock when those tools are removed.'
  - name: Arrange contributions in Hub
    anchor: how-to-use-it
    does: 'The full toolkit adds an OpMenu tab in Hub to reorder or hide contributions. In the DevKit, set Contribution Order and Displayed on the host.'
  - name: Replace a stock operator with an alternative
    anchor: how-to-use-it
    does: 'Create a stock operator type with the alternatives shortcut held and installed alternatives are offered; one is placed with its wiring restored, several open a picker.'
  - name: Alternatives from the store
    anchor: how-to-use-it
    does: 'Alternatives from tools downloaded to your store but not in the project are offered below a divider and placed from disk; >> marks such types.'
  - name: Search word contributions
    anchor: what-tools-contribute
    does: 'Tools add extra words that match an operator type, so searching music finds Audio File In.'
    authors: true
  - name: Row decorations
    anchor: what-tools-contribute
    does: 'Tools relabel rows in the operator list, such as the >>> OpTemplates puts beside every type you have a template for.'
    authors: true
  - name: Right-click menu items
    anchor: what-tools-contribute
    does: 'Tools add entries after TouchDesigner''s own three in the dialog''s right-click menu, such as OpTemplates'' Edit Templates.'
    authors: true
  - name: Filter-chain stages
    anchor: what-tools-contribute
    does: 'Tools splice Script DATs into the operator list''s filter chain to filter or rewrite the list itself.'
    authors: true
  - name: Panel injection
    anchor: what-tools-contribute
    does: 'Set Panel and Panel Anchor on the Registration page to add a panel COMP to the dialog without writing callbacks.'
    authors: true
  - name: Callbacks DAT inside each tool
    anchor: for-tool-authors
    does: 'For scripted contributions, one opmenu_callbacks DAT inside the tool carries its menu behaviour with the .tox.'
    authors: true
---

## Why use it

The OP Create dialog, where you pick every operator you add to a network, is a
single piece of TouchDesigner's UI that several tools want to change at once.
[OpMenuMods](/docs/fns-opmenumods/) adds search words and Greg Hermanovic's IO
filters to it, [OpTemplates](/docs/fns-optemplates/) marks the operator types
you have a template for and adds an *Edit Templates...* item, and any tool can
offer itself as an alternative to a stock operator. If each of them patched
the dialog on its own, they would overwrite each other's changes, the last one
installed would win, and removing a tool would leave its patches behind.

OpMenuRegistry is where those changes meet. Each tool contributes, the
registry combines the contributions and applies them, and when the tools are
removed the dialog goes back to stock.

## How to use it

With the [DevKit](/dev/#opmenu), [add a panel](#for-tool-authors) using the
host's **Panel** and **Panel Anchor** parameters. The full toolkit installs
the registry automatically. Depending on your tools, you may also see search
aliases, the `>>>` beside types with a template, IO filter buttons at the
top right of the dialog or extra items when you right-click a row.

- **To reorder or switch off a contribution**, use **Contribution Order**
  and **Displayed** on its host. The full FNSTools toolkit also has an
  **OpMenu** tab in [Hub](/docs/fns-hub/), opened from the **FNS** button.
- **To use an alternative**, create a stock operator type with the
  alternatives shortcut held: `Ctrl+Alt` by default (`Cmd+Ctrl` on macOS), set
  by **Alternatives Shortcut** on the registry's Alternatives page. Without the
  keys the operator is created as normal. With them, every alternative any
  installed tool declared for that type is offered: a single one is placed in
  the fresh operator's spot with its wiring restored, several open a picker.
- **Tools you have downloaded but not added to the project** are offered too,
  below a divider, and placed from disk when you pick them. In the operator
  list, `>>>` marks a type with an alternative in the project and `>>` one
  whose only alternatives are in the store.

## What tools contribute

The registry combines six kinds of contribution. A panel can be set up
entirely through custom parameters. For scripted behaviour the tool carries
a callbacks DAT inside its own `.tox`.

- **Search words**: extra words that match an operator type, so `music` finds
  Audio File In. OpMenuMods' custom search keywords work this way.
- **Row decorations**: relabel a row, such as the `>>>` that OpTemplates puts
  beside every type you have a template for.
- **Right-click menu items**: entries appended after TouchDesigner's own three
  (Help, Python Help, Operator Snippets), such as OpTemplates' *Edit
  Templates...*.
- **Filter-chain stages**: Script DATs spliced into the operator list's filter
  chain to filter or rewrite the list itself. Greg Hermanovic's IO filters in
  OpMenuMods are the worked example.
- **Panels**: Panel COMPs wired into the dialog at a named anchor.
- **Alternatives**: a tool, or a library of chains, that stands in for a stock
  operator type. OpTemplates is the first contributor.

## For tool authors

**With the [DevKit](/dev/#opmenu)**, drop `FNS_OpMenuRegistry.tox` inside
your tool and open the host's **Registration** page. Leave **Widget COMP**
at `..` for the parent tool, then set a unique **Canonical Name**. The host
sets up the shared registry on load if needed.

**For a panel**, point **Panel** to a panel COMP in the tool, keep
**Panel Anchor** at `searchpanel` to place it by the search field and
turn on **Auto-register**. You can leave **Callback DAT** empty.

**For callbacks**, pulse **Create Callbacks**. This creates
`opmenu_callbacks` inside the tool and sets **Callback DAT**. Pressing it
again reuses the DAT without overwriting it. Edit the hooks you need and
turn on **Auto-register**. You can combine a panel and callbacks in one
host. Save the tool with the host and its contributions inside.

**With the full FNSTools toolkit**, you can automate host creation using
`op.FNS.op('FNS_OpMenuRegistry').StampHost(tool, canonical_name='MyTool')`.

Every hook is optional. The registry checks which ones the DAT defines and
uses those; as the template ships, each returns empty and the tool contributes
nothing. `me.parent()` is your tool, so resolve everything from there, never
by absolute path.

| Hook | Returns | When |
|---|---|---|
| `onSearchWords()` | `{opType: [word, ...]}` | merged into the dialog's search |
| `onDecorateLabel(opType, label)` | a new label, or `None` | once per visible row, per cook: keep it cheap |
| `onMenuItems()` | `[label, ...]` | appended after TouchDesigner's own three items |
| `onMenuItem(label, opType)` | nothing | one of your items was clicked |
| `onChainNodes()` | `[scriptDAT, ...]` | stages spliced into the operator list's filter chain, in order |
| `onPanels()` | `[(comp, anchor_name), ...]` | panels injected into the dialog, wired to `anchor_name` |
| `onAlternatives()` | `{opType: [alternative, ...]}` | offered when that type is created with the shortcut held |

```python
def onSearchWords():
	return {'noiseTOP': ['grain', 'fractal', 'perlin']}

def onAlternatives():
	# a key may name several types, separated by spaces
	return {'moviefileinTOP ndiinTOP': [{'label': me.parent().name,
	                                     'source': me.parent(),
	                                     'help': 'One line on what it does.'}]}
```

An alternative is `{'label': str, 'source': OP, 'help': str}`. A COMP source
is placed whole, as one node, wired through its In and Out operators; add
`'unpack': True` to copy its children out instead, for a library base that
holds a chain. A bare operator is accepted, labelled with its name, and
unpacks. A tool whose shipped set can differ from its active one, such as a
library the user edits, can also define `onShippedAlternatives()` in the same
shape to name what ships in its `.tox`.

A panel needs an anchor: without one it drops out of the dialog's layout and
stays invisible. `searchpanel` puts it beside the search field. For a single
panel there is a zero-code path: set **Panel** and **Panel Anchor** on the
host and leave the callbacks DAT out. It adds to whatever `onPanels()`
returns.

**Live toggles.** Returning an empty list or dict withdraws a contribution,
and the registry removes whatever it had injected for it. To make one
conditional, decide it in your callbacks (it is your tool's decision) and
call `op.FNS_OPMENUREGISTRY.Resync()` when the condition changes. A hook that
raises is contained: it is reported with `debug()`, skipped, and the dialog
keeps working.
