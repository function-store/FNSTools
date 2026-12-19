---
package: FNS_ToolbarRegistry
summary: 'Put a live panel on the bookmark bar by dropping ToolbarRegistry inside your tool and setting its custom parameters.'
features:
  - name: Why use it
    anchor: why-use-it
  - name: How to use it
    anchor: how-to-use-it
  - name: For tool authors
    anchor: for-tool-authors
feature_list:
  - name: Bookmark bar slots, order and visibility
    anchor: why-use-it
    does: 'Keeps which widgets sit on TouchDesigner''s bookmark bar, in what order and which are shown, so installing or removing a tool never leaves a hole or a dead button.'
  - name: Mirror rail
    anchor: why-use-it
    does: 'Each button on the bar is a live view of the widget inside its tool, so no button COMP is ever copied into the bar.'
  - name: Arrange the bar in Hub
    anchor: how-to-use-it
    does: 'In the full toolkit, the Toolbar tab of Hub reorders and groups widgets, sets their width and adds dividers between them.'
  - name: Hide buttons you never use
    anchor: how-to-use-it
    does: 'Turn off Displayed on the host or hide the button in Hub. The tool stays installed.'
  - name: Layout follows you
    anchor: how-to-use-it
    does: 'The full toolkit can share your layout across projects. DevKit hosts keep their settings in the project.'
  - name: Reset the toolbar layout
    anchor: how-to-use-it
    does: Reset toolbar puts every tool back in the slot it shipped in.
  - name: Register from a host or from Python
    anchor: for-tool-authors
    does: 'Drop the registry inside a panel COMP, set Canonical Name and turn on Auto-register. The host sets up the global registry on demand. RegisterWidget() is the scripting alternative.'
    authors: true
  - name: Drop a panel on the FNS button
    anchor: for-tool-authors
    does: 'Full toolkit only. Drop a panel COMP on the FNS button or Hub window and pick Toolbar to add the host automatically.'
    authors: true
---

## Why use it

Most FNS tools put a button on TouchDesigner's bookmark bar, the row of icons
under the main menu. If each tool copied its own button in, every one of them
would need a slot that does not collide with the others, and removing a tool
would leave its button behind, dead, or a gap where it was. TouchDesigner's UI
is never saved with a project either, so each tool would have to redo the job
on every launch.

ToolbarRegistry is the one owner of that bar. Tools publish a widget into it,
and the registry decides what sits where, in what order and whether it is
shown. It also runs the **mirror rail**: each button on the bar is a mirror, a
live view of the widget inside its tool, so the bar always reflects the
registry and nothing is copied into it. Install a tool and its button appears
in its slot; remove it and the bar closes up.

## How to use it

With the [DevKit](/dev/#quickstart), use the **Registration** page inside
your tool to set the order, width and visibility of its button.

The **full FNSTools toolkit** adds the [Hub](/docs/fns-hub/) window and the
FNS button. To arrange the whole bar there, follow these steps.

1. Left-click the **FNS** button at the right end of the main-menu bar to open
   Hub, and pick the **Toolbar** tab.
2. Drag rows to reorder the bar.
3. Hide a button you never use from its row. The tool stays installed; only
   its button leaves the bar.
4. Add dividers between widgets, put related tools in a group, or set a
   widget's width.
5. Right-click a name to open that tool's docs.

The host saves your settings in the project. With the full toolkit,
[ConfigRegistry](/docs/fns-configregistry/) can also share the layout
across projects.

- **To change one tool without opening Hub:** its **Registry** page carries
  **Toolbar Order**, **Displayed** and **Bar Width** for that tool alone, and
  every edit you make in Hub is written back there. The whole section is
  listed under [What it adds to a registered tool](#registry-section).
- **To start over:** right-click the Toolbar tab, choose **Parameters** and
  press **Reset toolbar**. Every tool goes back to the slot it shipped in, and
  TouchDesigner's own icons, the dividers and the groups go back to the shipped
  layout. Your own arrangement is lost, so it asks first.

## For tool authors

**With the [DevKit](/dev/#quickstart)** you can start in an empty project.

1. Go inside your panel COMP and drop `FNS_ToolbarRegistry.tox` into its
   network. This copy is the **host**.
2. Select the host and open **Registration**. Leave **Widget COMP** at
   `..` for the parent panel and set a unique **Canonical Name**.
3. Turn on **Displayed** and **Auto-register**. Check **Registration Status**
   and look for the widget on the bookmark bar.
4. Save the panel with its host inside. The first host to load creates the
   shared registry in `/sys/FNS_Registries` if needed. Other tools join it.

**With the full FNSTools toolkit**, you can also drop the panel on the FNS
button or Hub window and pick **Toolbar**. Hub puts the host inside the panel
for you. The equivalent toolkit script is
`op.FNS.op('FNS_ToolbarRegistry').StampHost(tool, canonical_name='MyTool')`.

Building the widget:

- The bar draws every widget 19 pixels tall, so build it at that height. Its
  width follows the widget unless **Bar Width** is set.
- The widget stays in your tool, and the bar shows it through a Select COMP
  mirror in `/ui/dialogs/bookmark_bar`. Clicks reach the widget through the
  mirror, and its references to the rest of your tool keep resolving.

From Python, guard the call, since no registry is guaranteed to exist in a
given project:

```python
reg = getattr(op, 'FNS_TOOLBARREGISTRY', None)
if reg is not None:
	reg.RegisterWidget(op('button_mytool'), 'MyTool', order=20)
```

The registry lives in `/sys`, which TouchDesigner does not save with the
project, so a registration made from a script has to run again on every open.
A host does that for you. `UnregisterWidget()`, `SetWidgetOrder()`,
`SetWidgetDisplay()` and the `Widgets` snapshot are the rest of the manager
API. `WidgetTarget('MyTool')` returns the live widget behind a canonical name:
use it in a parameter expression and the reference follows the widget when it
moves or is renamed.
