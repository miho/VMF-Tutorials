import { ModelSnapshot, Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const day = Object.assign(new Track(), { title: "Daybreak" });
const dusk = Object.assign(new Track(), { title: "Dusk" });
const player = new Playlist();
player.tracks.add(day);
player.currentTrack = dusk;

for (const mode of ["containmentTree", "uniqueNode"] as const) {
    const nodes = [...ModelSnapshot.traverse(player, mode)];
    const titles = nodes.filter(n => n instanceof Track).map(t => t.title);
    console.log(mode + ":", titles.sort().join(", "));
}
