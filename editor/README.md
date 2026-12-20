# VMF Flow

[Open the diagram editor](https://miho.github.io/VMF-Tutorials/editor/) · [Undo and redo](../start/typescript/lessons/04.md) · [Batch edits](../start/typescript/edit.md)

Delete **Review article**. The step and its three connections disappear. Press **Undo** once. The same step and its connections return in both views. Move the step, undo that move, rename the step and notice that **Redo** is disabled. Your new edit started a different branch.

## Draw your own workflow

- Choose **New diagram** to start with a blank canvas. Click a step in the palette or drag it to the canvas. On a phone, open **Steps**.
- Select a step on the canvas or in the outline. Change its name, type, owner or coordinates in **Properties**. Press Enter to commit a field or Escape to cancel. Clear the name to see a model validation error.
- Drag from a round port to another step, or choose **Connect** and click two steps. Select a line to label or delete it.
- Use the wheel or zoom controls to change scale. Press **F** to fit, **V** to select, **H** to pan or **C** to connect.
- Use Ctrl or ⌘ with **Z** to undo, **Shift Z** to redo and **S** to save. Save downloads a VMF JSON snapshot. Open checks the incoming document before replacing the current one. History belongs to the open document and starts empty after loading.

The editor runs entirely in your browser. Save before closing the tab. For a small interactive example the importer accepts files up to 2 MB, 500 steps and 2,000 connections.

## Follow one command

The [model](src/main/vmf/flow/vmfmodel/Diagram.java) declares containment, references, IDs, field labels and validation constraints. The TypeScript generator supplies the classes used by the [editing code](diagram.ts).

1. [Pointer handling](app.ts) previews the position while a step moves. On release, `Session.move` changes `x` and `y` inside one `edit`. Deletion uses the same boundary for incident connections and the step.
2. One `UndoHistory` tracks up to 100 actions. The app opens it once per document. Undo and redo call that history directly.
3. The root's `afterEdit` callback redraws the [canvas](graph.ts), outline and [inspector](inspector.ts). The inspector reads `vmfType.properties` and the model's `field` annotations. `validate()` supplies the issues. Even single-field commands use `edit` to request a completion callback.
4. `ModelSnapshot` writes and reads the graph. Connections point to step objects, so loading resolves both ends back to the same objects the outline displays.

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
