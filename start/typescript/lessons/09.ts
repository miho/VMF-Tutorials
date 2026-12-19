import { modelTypeOf } from "@mihosoft/vmf-runtime";
import { Track } from "../../build/generated-src/vmf-main-typescript/radio/model.g.js";

const type = modelTypeOf(Track);
const track = type.newBuilder().with("title", "Dusk").build();
console.log(track.title);
