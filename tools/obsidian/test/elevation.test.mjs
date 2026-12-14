// The elevation block: parse, floors maths, honest building scale, SVG.
// Run with: npm test   (or: node test/elevation.test.mjs)
import assert from "node:assert";
import { BUILDING_FLOORS, buildingUnits, elevationShape, elevationSvg, floorsFor, grouped, parseElevation, parseUnit } from "../src/elevation.ts";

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

console.log("elevation: ok");
