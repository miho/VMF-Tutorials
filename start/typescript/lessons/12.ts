import { readFileSync, writeFileSync } from "node:fs";
import { SnapshotProtobuf } from "@mihosoft/vmf-runtime";
import { ModelSnapshot, Playlist, Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const track = Object.assign(new Track(), { id: "t3", title: "Midnight" });
const player = new Playlist();
player.tracks.add(track);
player.currentTrack = track;

const registry = ModelSnapshot.registry;
const bytes = SnapshotProtobuf.write(player, registry);
writeFileSync("build/typescript.pb", bytes);
const input = process.argv[2] ? readFileSync(process.argv[2]) : bytes;
const restored = SnapshotProtobuf.read(input, Playlist, registry);
if (!restored.currentTrack || restored.currentTrack !== restored.tracks.at(0)) {
    throw new Error("Selection lost");
}
console.log("Protobuf:", restored.currentTrack.title);
