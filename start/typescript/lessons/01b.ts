import { Track, TrackProperties } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { title: "Dusk" });
const title = TrackProperties.title;
title.set(dusk, title.get(dusk) + " (live)");
console.log(dusk.title);
