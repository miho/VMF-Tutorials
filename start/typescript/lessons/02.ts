import { Track, TrackProperties } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const dusk = Object.assign(new Track(), { title: "Dusk" });
const stop = TrackProperties.title.subscribe(dusk, change => {
    console.log(change.oldValue + " -> " + change.newValue);
});
try {
    dusk.title = "Afterglow";
} finally {
    stop();
}
dusk.title = "Night";
