# VMF Flow, Sync and Replay

[Open Flow](https://miho.github.io/VMF-Tutorials/editor/) · [Open Sync](https://miho.github.io/VMF-Tutorials/sync/) · [Open Replay](https://miho.github.io/VMF-Tutorials/replay/) · [Undo and redo](../start/typescript/lessons/04.md) · [Batch edits](../start/typescript/edit.md)

Delete **Review article**. The step and its three connections disappear. Press **Undo** once. The same step and its connections return in both views. Move the step, undo that move, rename the step and notice that **Redo** is disabled. Your new edit started a different branch.

## Sync a diagram and a task board

The [Sync demo](https://miho.github.io/VMF-Tutorials/sync/) uses two generated models. A [diagram](src/main/vmf/flow/vmfmodel/Diagram.java) owns steps and connections. A [board](src/main/vmf/planning/vmfmodel/Board.java) owns cards. The [TypeScript mapping](mapping.ts) matches `Step.id` with `Card.key`, builds the initial board with `transform` and opens a two-way session using the VMF Sync preview.

1. Drag **Review article** from **Editor** to **Writer**, or use the arrows on the card. **Live mapping** shows `Card.assignee` updating `Step.owner`. **Undo** sends the original owner back to the board.
2. Rename the step in **Properties**. Watch `Step.name` update `Card.title`. Open **Transformation** to inspect every matched pair and the running example's mapping code. **Model JSON** highlights the selected pair in both complete snapshots. Sync works directly on the objects.
3. Click **Live sync** to pause. Rename a step on the diagram and reassign its card on the board. Click **Resume** to see both edits applied together. Repeat with two different names for the same step. The [session](sync.ts) reports a conflict and waits for your choice before applying changes.

The diagram's undo history includes changes that arrive from the board. Checking off a card affects only the board and stays outside that history. Moving a step or editing a connection affects only the diagram. See the [Sync lesson](../start/typescript/sync.md) and [conflict lesson](../start/typescript/lessons/13b.md).

## Replay a recording

Press **Play** in [Replay](https://miho.github.io/VMF-Tutorials/replay/) to build the article review workflow from a checkpoint and five journal frames. Drag the slider or use the previous and next buttons to inspect a frame. The canvas shows a separate read-only diagram. **Back to live** restores the editable diagram and its undo position.

Move **Review article** diagonally. **Journal** shows both coordinate writes in one frame. Press **Undo**. The step moves back, and the recording grows by one frame. Rename the step. The live redo branch disappears, but the timeline can still replay the move and its undo.

The [recording code](recording.ts) uses the same `UndoHistory` as Flow. Plain edits, undo and redo all write to the live diagram. A single `JournalRecorder` stays open across moves, renames and additions. Each `afterEdit` calls `publishSegment()` and supplies the label. Playback calls `replay` on a separate copy.

The [model](src/main/vmf/flow/vmfmodel/Diagram.java) declares a string `@Id` for the diagram, each step and each connection. Rerouting a connection keeps its ID. Moving a step or editing a label reuses the verified IDs and relationships. VMF still checks the live and replayed values independently. Structural edits trigger full verification.

Each slider step can be replayed independently from the previous diagram. The same recorder stays open. Each call to `publishSegment()` verifies the pending group and hands Replay a journal based at the previous sequence. Undo after deletion includes the restored object definitions.

**Journal → Save recording** exports the checkpoint and all frames, including deleted content. Replay accepts version 2 recordings. Reopen one to continue recording with an empty undo history. **Save diagram** exports the current state alone. Opening a diagram starts at frame zero and assigns missing IDs to older diagrams and connections.

[Download the Replay project](https://miho.github.io/VMF-Tutorials/replay/VMF-Replay.zip) or [read its guide](../replay/README.md) to continue the recording in Java, C#, TypeScript or Python. With all four SDKs installed, run `node exchange-check.cjs` after the editor build to check the full round trip.

## Draw your own workflow

- Choose **New diagram** to start with a blank canvas. Drag a step from the palette and drop it where you want it, or click to add. On a phone, open **Steps**.
- Select a step on the canvas or in the outline. Change its name, type, owner or coordinates in **Properties**. Press Enter to commit a field or Escape to cancel. Clear the name to see a model validation error.
- Drag a rectangle on empty canvas to select steps. Hold **Shift**, **Ctrl** or **⌘** to add another rectangle or toggle individual items on the canvas or in the outline. Drag any selected step to move the group. One undo restores a group move or deletion.
- Drag from one round port to another. Drag between different ports on the same pair of steps to reroute the connection. For automatic routing, choose **Connect** and click two steps. Select a line to label or delete it.
- Hold **Space** and drag to pan temporarily, or choose the hand tool. Use the wheel or zoom controls to change scale. Press **F** to fit, **V** to select, **H** to pan or **C** to connect. **Escape** cancels a drag.
- The moon or sun in the toolbar switches between light and dark mode. Reloading restores your system setting.
- Use Ctrl or ⌘ with **Z** to undo, **Shift Z** to redo and **S** to save. Save downloads a VMF JSON snapshot. Open checks the incoming document before replacing the current one. History belongs to the open document and starts empty after loading.

## Privacy and files

All three editors keep edits, recordings and undo history in memory. They have no autosave, uploads, analytics or browser storage. Save before closing or reloading. In Sync, **Model JSON → Save board** exports cards including checkmarks. Opening a diagram creates a fresh board. The importer accepts files up to 2 MB, 500 steps and 2,000 connections.

The **Privacy** notice explains browser caching and [GitHub Pages IP logging](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection). You can also run the standalone HTML files offline.

## Follow one command

The [model](src/main/vmf/flow/vmfmodel/Diagram.java) declares containment, references, IDs, field labels and validation constraints. The TypeScript generator supplies the classes used by the [editing code](diagram.ts).

1. [Pointer handling](app.ts) previews the positions while you drag. On release, `Session.move` changes both coordinates of every selected step in one `edit`. `Session.remove` uses `atomicEdit` for steps and their connections. `Session.add` checks a new item with `requireValid()` inside the atomic body. Other fields can stay in draft form. Selection, panning and theme changes leave history alone.
2. One `UndoHistory` tracks up to 100 actions. The app opens it once per document. Undo and redo call that history directly.
3. The root's `afterEdit` callback redraws the [canvas](graph.ts), outline and [inspector](inspector.ts). The inspector reads `vmfType.properties` and the model's `field` annotations. `validate()` supplies the issues. Even single-field commands use `edit` to request a completion callback.
4. `ModelSnapshot` writes and reads the graph. Connections point to step objects, so loading resolves both ends back to the same objects the outline displays. The model remembers any ports you picked. The [drawing code](routing.ts) computes the bends, including for older files without port choices.

## Build the standalone HTML

Use **JDK 21**, **Node.js 22+** with npm and **Python 3**. The lockfile uses the npm runtime and the [VMF 0.7.0 Sync archive](https://github.com/miho/VMF/releases/tag/v0.7.0). From the tutorial repository root run

```sh
cd editor
sh ../start/gradlew vmfGenModelSources
npm ci
npm run build
```

On Windows replace the Gradle command with `..\start\gradlew.bat vmfGenModelSources`. Open `editor/build/index.html` for Flow, `editor/build/sync/index.html` for Sync or `editor/build/replay/index.html` for Replay. Each file embeds the generated models it uses, the VMF runtime, styles and application. With Chrome installed, `npm test` exercises all three pages offline at desktop and mobile widths.
