import type { EditBatch } from "@mihosoft/vmf-runtime";
import type { Diagram } from "./diagram.js";
import { ModelSnapshot } from "./build/generated-src/vmf-main-typescript/flow/model.g.js";
import { Recording } from "./recording.js";
import { icon } from "./icons.js";
import { fit, saveViewport } from "./graph.js";

const el = (id: string) => document.getElementById(id)!;
const button = (id: string) => el(id) as HTMLButtonElement;
const slider = () => el("seek") as HTMLInputElement;

export class Timeline {
    preview?: { model: Diagram, position: number };
    private timer?: number;
    private restore?: () => void;
    private readonly recording: Recording;
    private savedFrames: number;

    constructor(private live: Diagram, recording: Recording | undefined, private redraw: () => void) {
        this.recording = recording ?? new Recording(live);
        this.savedFrames = this.length;
        this.recording.attach(live);
        button("previous").onclick = () => this.seek(this.position - 1);
        button("next").onclick = () => this.seek(this.position + 1);
        button("play").onclick = () => this.timer ? this.pause() : this.play();
        slider().oninput = () => this.seek(slider().valueAsNumber);
        button("live").onclick = () => {
            this.pause();
            this.preview = undefined;
            this.restore?.();
            this.restore = undefined;
            this.update();
            this.redraw();
        };
        const dialog = el("journal-dialog") as HTMLDialogElement;
        button("journal").onclick = () => {
            this.pause();
            const frame = this.recording.frames[this.position - 1];
            el("frame-title").textContent = frame ? "Frame " + this.position + " · " + frame.label : "Starting checkpoint";
            const data = JSON.parse(frame?.text ?? ModelSnapshot.write(this.recording.checkpoint));
            const transaction = data.transactions?.[0];
            el("segment-summary").textContent = frame
                ? `Sequence ${data.base.sequence} → ${transaction.sequence} · ${transaction.operations.length} ` +
                    (transaction.operations.length === 1 ? "operation" : "operations")
                : "Sequence 0 · The diagram before the first edit";
            el("frame-json").textContent = JSON.stringify(data, null, 2);
            dialog.showModal();
            el("frame-json").scrollTop = 0;
        };
        dialog.onclose = () => { el("frame-json").textContent = ""; };
        button("close-journal").onclick = () => dialog.close();
        button("export").onclick = () => {
            const link = document.createElement("a");
            link.href = URL.createObjectURL(new Blob([this.recording.save()], { type: "application/json" }));
            link.download = "Flow recording.json";
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 5000);
            this.savedFrames = this.length;
        };
        this.update();
    }

    private get length() { return this.recording.frames.length; }
    private get position() { return this.preview?.position ?? this.length; }
    get unsaved() { return this.savedFrames !== this.length; }
    get focus() { return this.preview && this.recording.focus(this.preview.model, this.position); }

    capture(command: string, batch: EditBatch) {
        this.recording.capture(command, this.live, batch.changes);
        this.update();
    }

    private seek(position: number, playing = false) {
        if (!playing && this.timer) this.pause();
        if (!this.preview) {
            this.restore = saveViewport();
            fit(this.recording.bounds);
        }
        this.preview = this.recording.seek(position, this.preview);
        if (position === this.length) this.pause();
        this.update();
        this.redraw();
    }

    resize() {
        if (!this.preview) return;
        this.restore = () => fit(this.live.steps.toArray());
        fit(this.recording.bounds);
    }

    private play() {
        this.timer = window.setInterval(() => this.seek(this.position + 1, true), 1050);
        this.seek(this.position === this.length ? 0 : this.position, true);
    }

    pause() {
        clearInterval(this.timer);
        this.timer = undefined;
        this.update();
    }

    private update() {
        const playing = !!this.timer;
        const frame = this.recording.frames[this.position - 1];
        el("action").textContent = el("action").title = frame?.label ?? "Starting diagram";
        el("position").textContent = this.position + " / " + this.length;
        el("record-state").textContent = this.preview ? (playing ? "Playing" : "Replay") : "Recording";
        el("live").hidden = !this.preview;
        el("replay-hint").textContent = this.preview ? "Read-only copy · Your live diagram and undo history are unchanged."
            : this.length ? "Edit the diagram or press Play to replay the recording on a separate copy."
                          : "Make a change to record the first frame.";
        const play = button("play");
        play.innerHTML = icon(playing ? "pause" : "resume");
        play.title = playing ? "Pause playback" : "Play recording";
        play.setAttribute("aria-label", play.title);
        const seek = slider();
        seek.max = String(this.length);
        seek.value = String(this.position);
        seek.style.setProperty("--progress", (this.length ? this.position / this.length * 100 : 0) + "%");
        seek.setAttribute("aria-valuetext", "Frame " + this.position + " of " + this.length);
        seek.disabled = play.disabled = !this.length;
        button("previous").disabled = !this.position;
        button("next").disabled = this.position === this.length;
    }

    close() {
        clearInterval(this.timer);
        this.recording.close();
    }
}
