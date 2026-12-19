import { SyncMapping } from "@mihosoft/vmf-sync";
import { Playlist, Track, TrackProperties } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const create = (id: string) => Object.assign(new Track(), { id });
const a = create("t2"), b = create("t2");
a.title = b.title = "Dusk";
const left = new Playlist(), right = new Playlist();
left.tracks.add(a);
right.tracks.add(b);
const rules = new SyncMapping(
    { root: left, items: left.tracks, key: TrackProperties.id, create },
    { root: right, items: right.tracks, key: TrackProperties.id, create },
);
rules.field("title", TrackProperties.title, TrackProperties.title);

const session = rules.open("both", "reject");
try {
    a.title = "Dawn";
    b.title = "Night";
    const conflict = session.flush();
    if (conflict.ok || conflict.writes !== 0) throw new Error("Expected a conflict");
    console.log("Conflict: " + conflict.writes + " writes");

    a.title = "Dusk"; // Withdraw the left edit. The right edit is still pending.
    if (!session.flush().ok) throw new Error("Retry failed");
    console.log("Retry: " + a.title);
} finally {
    session.close();
}
