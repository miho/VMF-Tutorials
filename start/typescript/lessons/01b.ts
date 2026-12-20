import { Track, TrackProperties } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const title = TrackProperties.title;
const day = Object.assign(new Track(), { title: "  Daybreak" });
const dusk = Object.assign(new Track(), { title: "Dusk  " });
for (const track of [day, dusk]) {
    title.set(track, title.get(track)!.trim());
    console.log(`[${track.title}]`);
}
