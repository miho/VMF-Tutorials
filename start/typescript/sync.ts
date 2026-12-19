import { SyncMapping } from "@mihosoft/vmf-sync";
import { Playlist, Track, TrackProperties } from "../build/generated-src/vmf-main-typescript/radio/model.g.js";

const create = (id: string) => Object.assign(new Track(), { id });
const a = create("t2"), b = create("t2");
a.title = b.title = "Dusk";
const left = new Playlist(), right = new Playlist();
left.tracks.add(a);
left.currentTrack = a;
right.tracks.add(b);
const rules = new SyncMapping(
    { root: left, items: left.tracks, key: TrackProperties.id, create },
    { root: right, items: right.tracks, key: TrackProperties.id, create },
);
rules.field("title", TrackProperties.title, TrackProperties.title);

const session = rules.open("both", "reject");
try {
    a.title = "Afterglow";
    console.log("Before flush: " + b.title);
    const result = session.flush();
    if (!result.ok) throw new Error(result.issues[0].code);
    console.log("After flush: " + b.title);

    a.title = "Dawn";
    b.title = "Night";
    const conflict = session.flush();
    if (conflict.ok || conflict.writes !== 0) throw new Error("Expected a conflict");
    console.log("Conflict: " + conflict.writes + " writes");

    a.title = "Afterglow"; // Withdraw the left edit. The right edit is still pending.
    if (!session.flush().ok) throw new Error("Retry failed");
    if (left.currentTrack !== a || right.currentTrack != null) throw new Error("Selections must stay local");
    console.log("Retry: " + a.title);
} finally {
    session.close();
}
