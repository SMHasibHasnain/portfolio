// The elevation block: parse, floors maths, honest building scale, SVG.
// Run with: npm test   (or: node test/elevation.test.mjs)
import assert from "node:assert";
import { BUILDING_FLOORS, buildingUnits, elevationShape, elevationSvg, floorsFor, grouped, parseElevation, parseUnit, steepestSegment } from "../src/elevation.ts";

// --- parse
const ok = parseElevation("থুইসা পাড়া | 1200\nচূড়া | 1,900\nভেলাখুম | ৭০০\n");
assert(!("error" in ok));
assert.deepEqual(ok.points.map(p => p.value), [1200, 1900, 700]); // commas and Bangla digits read
assert("error" in parseElevation("চূড়া 1900"));            // no pipe
assert("error" in parseElevation("চূড়া | high\nনিচ | 10")); // not a number
assert("error" in parseElevation("চূড়া | 0\nনিচ | 10"));    // not above zero
assert("error" in parseElevation("চূড়া | 1900"));           // one place is not a profile
assert.equal(parseUnit(undefined), "ft");
assert.equal(parseUnit("M"), "m");
assert.equal(parseUnit("km"), null);

// --- floors: 10 ft / 3 m a floor
assert.equal(floorsFor(1900, "ft"), 190);
assert.equal(floorsFor(579, "m"), 193);
assert.equal(buildingUnits("ft"), BUILDING_FLOORS * 10);
assert.equal(buildingUnits("m"), BUILDING_FLOORS * 3);
assert.equal(grouped(1900), "1,900");

// --- one honest scale: peak and building share px-per-unit
const shape = elevationShape(ok.points, "ft");
assert.equal(shape.peak, 1);
const peakPx = 252 - shape.pts[1].y, buildingPx = 252 - shape.buildingTop;
assert(Math.abs(peakPx / 1900 - buildingPx / 450) < 1e-9, "hill and building must share one scale");
assert(buildingPx < peakPx, "a 190-floor hill towers over the 45-floor building");
// A small hill: the building is taller, and still to scale.
const small = elevationShape([{ name: "a", value: 100 }, { name: "b", value: 300 }], "ft");
assert(252 - small.buildingTop > 252 - small.pts[1].y);

// --- the example renders: peak label beside the dot, places under points, no box below
const svg = elevationSvg(ok.points, "ft", { height: "1,900 ft", floors: "≈ 190 floors up", building: "45 floors" });
assert(svg.includes("1,900 ft") && svg.includes("≈ 190 floors up") && svg.includes("45 floors"));
assert(svg.includes("থুইসা পাড়া") && svg.includes("চূড়া") && svg.includes("ভেলাখুম"));
assert(svg.includes('class="elev-building"') && svg.includes('class="elev-peak"'));
assert(!/#[0-9a-f]{3,6}/i.test(svg), "no hard-coded colours in the SVG; CSS vars dress it");

// --- distances: x scales by km, steepest segment gets a real angle
const debota = parseElevation("থুইসা পাড়া | 1200 | 0\nচূড়া | 1900 | 1.2\nভেলাখুম | 700 | ১.৫\nআমিয়াখুম | 650 | 2.2");
assert(!("error" in debota));
assert.deepEqual(debota.points.map(p => p.km), [0, 1.2, 1.5, 2.2]); // Bangla digits in km too
const dshape = elevationShape(debota.points, "ft");
assert(Math.abs(dshape.pts[1].x - (96 + 528 * 1.2 / 2.2)) < 1e-9, "peak x by distance");
assert(dshape.pts[2].x - dshape.pts[1].x < 80, "0.3 km descent is a short horizontal run");
const steep = steepestSegment(debota.points, "ft");
assert.equal(steep.index, 1); assert.equal(steep.from, "চূড়া"); assert.equal(steep.to, "ভেলাখুম");
assert(Math.abs(steep.angle - Math.atan(1200 / (0.3 * 3280.84)) * 180 / Math.PI) < 1e-9);
assert(Math.round(steep.angle) === 51 && steep.change === -1200);
assert("error" in parseElevation("a | 100 | 0\nb | 200"));          // distances all-or-none
assert("error" in parseElevation("a | 100 | 1\nb | 200 | 1"));      // must grow
assert("error" in parseElevation("a | 100 | -1\nb | 200 | 2"));     // not negative
assert("error" in parseElevation("a | 100 | far\nb | 200 | 2"));    // not a number
// Without distances: biggest drop as a share of the peak, no fake angle.
const nodist = steepestSegment(ok.points, "ft");
assert.equal(nodist.angle, null); assert.equal(nodist.index, 1);
assert(Math.abs(nodist.share - 1200 / 1900) < 1e-9);
// Metres angle maths (internal: picks the steepest segment; no angle shown).
assert(Math.abs(steepestSegment([{name:"a",value:100,km:0},{name:"b",value:110,km:2}], "m").angle - Math.atan(10/2000)*180/Math.PI) < 1e-9);
// The writer's short note sits small inside the graph, right of the steep
// segment's midpoint; no angle number, no column.
const svg2 = elevationSvg(debota.points, "ft", { height: "1,900 ft", floors: "≈ 190 floors up", building: "45 floors", note: "প্রায় খাড়া নামা ↓" });
assert(svg2.includes('class="elev-steep"') && svg2.includes('class="elev-note"') && svg2.includes("প্রায় খাড়া নামা ↓"));
assert(!svg2.includes("51°") && !svg2.includes("elev-body") && !svg2.includes("<aside"));
const noteX = Number(svg2.match(/class="elev-note" x="([\d.]+)"/)[1]);
const midX = (dshape.pts[1].x + dshape.pts[2].x) / 2;
assert(noteX > midX && noteX < 640, "note immediately right of the steep midpoint, inside the card");
// No note: nothing there.
assert(!elevationSvg(debota.points, "ft", { height: "h", floors: "f", building: "b" }).includes("elev-note"));
// A long note wraps to at most two lines and stays inside the card.
const long = elevationSvg(debota.points, "ft", { height: "h", floors: "f", building: "b",
  note: "বৃষ্টি হলে এই নামা সত্যিই প্রাণঘাতী হয়ে যায়, দড়ি ধরে খুব সাবধানে নামতে হয় সবাইকে" });
assert((long.match(/<tspan/g) ?? []).length <= 1, "note wraps to max two lines");
// Steep ascent: note beside that segment too.
const up = elevationSvg([{name:"a",value:100,km:0},{name:"b",value:900,km:0.2},{name:"c",value:950,km:2}],
  "ft", { height: "h", floors: "f", building: "b", note: "খাড়া ওঠা ↑" });
assert(up.includes('class="elev-note"') && up.includes("খাড়া ওঠা ↑"));

console.log("elevation: ok");
