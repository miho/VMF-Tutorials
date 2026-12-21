# VMF Flow

[Open the diagram editor](https://miho.github.io/VMF-Tutorials/editor/) · [Undo and redo](../start/typescript/lessons/04.md) · [Batch edits](../start/typescript/edit.md)

Delete **Review article**. The step and its three connections disappear. Press **Undo** once. The same step and its connections return in both views. Move the step, undo that move, rename the step and notice that **Redo** is disabled. Your new edit started a different branch.

## Draw your own workflow

- Choose **New diagram** to start with a blank canvas. Drag a step from the palette and drop it where you want it, or click to add. On a phone, open **Steps**.
- Select a step on the canvas or in the outline. Change its name, type, owner or coordinates in **Properties**. Press Enter to commit a field or Escape to cancel. Clear the name to see a model validation error.
- Drag a rectangle on empty canvas to select steps. Hold **Shift**, **Ctrl** or **⌘** to add another rectangle or toggle individual items on the canvas or in the outline. Drag any selected step to move the group. One undo restores a group move or deletion.
- Drag from one round port to another. Drag between different ports on the same pair of steps to reroute the connection. For automatic routing, choose **Connect** and click two steps. Select a line to label or delete it.
- Hold **Space** and drag to pan temporarily, or choose the hand tool. Use the wheel or zoom controls to change scale. Press **F** to fit, **V** to select, **H** to pan or **C** to connect. **Escape** cancels a drag.
- The moon or sun in the toolbar switches between light and dark mode. The editor follows your system setting until you choose a theme.
- Use Ctrl or ⌘ with **Z** to undo, **Shift Z** to redo and **S** to save. Save downloads a VMF JSON snapshot. Open checks the incoming document before replacing the current one. History belongs to the open document and starts empty after loading.

The editor runs entirely in your browser. Save before closing the tab. For a small interactive example the importer accepts files up to 2 MB, 500 steps and 2,000 connections.

## Follow one command

The [model](src/main/vmf/flow/vmfmodel/Diagram.java) declares containment, references, IDs, field labels and validation constraints. The TypeScript generator supplies the classes used by the [editing code](diagram.ts).

1. [Pointer handling](app.ts) previews the positions while you drag. On release, `Session.move` changes both coordinates of every selected step in one `edit`. Deletion groups the steps and their incident connections the same way. Selection, panning and theme changes leave history alone.
2. One `UndoHistory` tracks up to 100 actions. The app opens it once per document. Undo and redo call that history directly.
3. The root's `afterEdit` callback redraws the [canvas](graph.ts), outline and [inspector](inspector.ts). The inspector reads `vmfType.properties` and the model's `field` annotations. `validate()` supplies the issues. Even single-field commands use `edit` to request a completion callback.
4. `ModelSnapshot` writes and reads the graph. Connections point to step objects, so loading resolves both ends back to the same objects the outline displays. The model remembers any ports you picked. The [drawing code](routing.ts) computes the bends, including for older files without port choices.

## Build the standalone HTML

Use **JDK 21**, **Node.js 22+** with npm and **Python 3**. From the tutorial repository root run

```sh
python config/prepare-vmf.py
cd editor
sh ../start/gradlew vmfGenModelSources
npm ci
npm run build
```

On Windows replace the Gradle command with `..\start\gradlew.bat vmfGenModelSources`. Open `editor/build/index.html` directly, or copy that one file to another computer. The build embeds the generated model, VMF runtime, styles and application. With Chrome installed, `npm test` exercises the offline page at desktop and mobile widths.
