---
package: QuickMarks
summary: Save up to ten spots in your project and jump straight back to them with Ctrl+number.
features:
  - name: Why use it
    anchor: why-use-it
  - name: How to use it
    anchor: how-to-use-it
  - name: One command per slot
    anchor: one-command-per-slot
  - name: Seeing your marks
    anchor: seeing-your-marks
feature_list:
  - name: Save a mark
    anchor: how-to-use-it
    does: 'Stores the network you are in, with its pan and zoom, in one of ten numbered slots.'
  - name: Jump to a mark
    anchor: how-to-use-it
    does: Takes you back to a saved mark from anywhere in the project.
  - name: Remove a mark
    anchor: how-to-use-it
    does: Clears a numbered slot.
  - name: Save marks in the project file
    anchor: how-to-use-it
    does: 'Marks live in the project file, so they are waiting the next time you open it.'
  - name: Name and clear marks from quick-launch
    anchor: how-to-use-it
    does: 'Store, jump to, name, list and clear marks from quick-launch, including slots past the first ten.'
  - name: A command per slot
    anchor: one-command-per-slot
    does: 'Go to quickmark 3 and Store quickmark 3 are commands of their own, for each slot 1 to 9, ready for a favourite or a Stream Deck key.'
  - name: Stream Deck keys
    anchor: one-command-per-slot
    does: 'With StreamDeck in the project, an FNS QuickMark key jumps to its slot on a tap and stores the network on screen in it on a hold.'
  - name: List marks in a corner
    anchor: seeing-your-marks
    does: 'A corner list shows each mark by number and name and highlights the one you are in; click to jump, right-click to rename.'
  - name: Outline what each mark saved
    anchor: seeing-your-marks
    does: 'Outlines the area each mark saved, with its number and name, in the network you are viewing.'
  - name: Toggle the overlay
    anchor: seeing-your-marks
    does: 'Hides or shows the list and the outlines together, while your marks and their keys keep working.'
---

## Why use it

Every project has a handful of places you keep going back to: the output
chain, the component you are debugging, the control panel. Getting there means
clicking up and down the path bar, or zooming out and hunting for the right
box. It is a small thing that adds up over a day.

QuickMarks gives you ten numbered bookmarks. Park one on a network and you are
one keystroke away from it, from anywhere in the project. It is based on
QuickMarks by [Alex Guevara](https://alex-guevara.com).

## How to use it

- **Save** where you are: `Ctrl+Alt+{number}` (`Ctrl+Option+{number}` on
  macOS). The mark remembers the network, the operator you were on, and the pan
  and zoom.
- **Jump** back to it: `Ctrl+{number}`.
- **Remove** it: `Ctrl+Alt+Shift+{number}` (`Option` instead of `Alt` on macOS).

`{number}` is `1` to `9`, and `Ctrl+0` jumps to slot 0. A setup that works well: `1` on the output chain,
`2` on whatever you are building right now, `3` on the control panel. After a
day it is muscle memory.

Marks are saved in your project file and are there the next time you open it.
They are per project on purpose: a mark points at a network path, and the same
path means something else in another `.toe`.

The keys overlap shortcuts a lot of people already use. If they get in your
way, switch **Active** off. QuickMarks goes quiet and your marks are kept.

Everything is also in quick-launch: **Store quickmark**, **Go to quickmark**,
**Name quickmark**, **List quickmarks** and **Clear quickmark**. Quick-launch
also reaches slots past the first ten, which have no key.

## One command per slot

Slots 1 to 9 each have a **Go to quickmark** and a **Store quickmark** command
of their own (**Go to quickmark 3**, **Store quickmark 3**), so a slot can be a
favourite in the command palette or sit on a Stream Deck key with no number to
type. Each shows the name of the mark in its slot. Going to an empty slot says
so in the palette footer and changes nothing.

With [StreamDeck](/docs/fns-streamdeck/) in the project, the Stream Deck app
lists **FNS QuickMark** beside FNS Command. Put one on a key and pick its slot
in the key's settings:

- **Tap** the key to jump to the mark.
- **Hold** it for half a second to store the network on screen in that slot,
  replacing what it held. The key confirms with a tick.

The key shows the slot number and the mark's name, or *empty*.

A mark you store again takes the name of its new network, unless you gave it a
name of your own, which is kept.

## Seeing your marks

QuickMarks can draw your marks on the network editor. This starts switched
off: press `Alt+Shift+M` (`Option+Shift+M` on macOS), or switch on **Mark
List** and **Pins**, to see it.

- **The mark list** sits in a corner and shows each mark by number and name,
  with the one for the network you are in highlighted. Click a row to jump
  there, right-click it to rename the mark. A mark whose network no longer
  exists is dimmed and reads *missing*. The arrow on the title row folds the
  list away.
- **Outlines** show what each mark saved: the area that was on screen when you
  stored it, with its number and name, drawn in the network you are viewing.

`Alt+Shift+M`, or **Toggle QuickMarks overlay** in quick-launch, hides and
shows both together. Your marks and `Ctrl+{number}` keep working while they are
hidden.

To move the list to another corner, use the **Overlay** tab of
[FNS_Hub](/docs/fns-hub/), which arranges every tool that draws on the network
editor. If Cook Bar's Top List shares the corner, the mark list sits under it
unless you change the order there.
