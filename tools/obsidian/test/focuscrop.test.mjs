// Checks for src/focuscrop.ts, run with: npm test
import assert from "node:assert";
import {
  parseFocus, formatFocus, parseFocusField, isFocusField, focusAt,
  clampRect, moveRect, resizeRect, fitAspect, rectToPixels, cropName, FULL,
} from "../src/focuscrop.ts";
import { photoLines, storySteps } from "../src/shortcodes.ts";

const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} != ${b}`);

// ---- focus parsing
assert.deepEqual(parseFocus("30% 20%"), { x: 30, y: 20 });
assert.deepEqual(parseFocus("30 20"), { x: 30, y: 20 });
assert.deepEqual(parseFocus(" 0% 100% "), { x: 0, y: 100 });
assert.equal(parseFocus("130% 20%"), null);
assert.equal(parseFocus("left top"), null);
assert.equal(parseFocus("30%"), null);
assert.equal(parseFocus(""), null);
assert.equal(parseFocus(undefined), null);

assert.equal(formatFocus({ x: 30, y: 20 }), "30% 20%");
assert.equal(formatFocus({ x: 50, y: 50 }), ""); // the centre is the default: writes as nothing
assert.equal(formatFocus(null), "");
assert.deepEqual(parseFocus(formatFocus({ x: 12, y: 88 })), { x: 12, y: 88 });

assert.deepEqual(parseFocusField("focus 30% 20%"), { x: 30, y: 20 });
assert.equal(parseFocusField("day one"), null);
assert.equal(parseFocusField("focus left"), null);
assert.ok(isFocusField("focus 30% 20%"));
assert.ok(!isFocusField("focus left"));
assert.ok(!isFocusField("day one"));

assert.deepEqual(focusAt(30, 20, 100, 100), { x: 30, y: 20 });
assert.deepEqual(focusAt(-5, 999, 100, 100), { x: 0, y: 100 });

// ---- photo lines carry the focus field; old lines are untouched
assert.deepEqual(photoLines("boat.jpg | A boat | day one | focus 30% 20%"),
  [{ file: "boat.jpg", alt: "A boat", note: "day one", focus: "30% 20%" }]);
assert.deepEqual(photoLines("boat.jpg | A boat"),
  [{ file: "boat.jpg", alt: "A boat", note: "", focus: "" }]);
assert.deepEqual(photoLines("boat.jpg | A boat | | focus 10% 90%"),
  [{ file: "boat.jpg", alt: "A boat", note: "", focus: "10% 90%" }]);
// A broken focus field is not a focus: it stays in the note, where Check the
// post (and the site build) can point at it. A note starting with "focus" is a note.
assert.equal(photoLines("boat.jpg | A boat | | focus left")[0].focus, "");
assert.equal(photoLines("boat.jpg | A boat | focus on the hills")[0].note, "focus on the hills");
assert.deepEqual(storySteps("@ boat.jpg | A boat | focus 30% 20%\nWords.\n"),
  [{ file: "boat.jpg", alt: "A boat", focus: "30% 20%", text: "Words.\n\n" }]);

// ---- crop rectangles
assert.deepEqual(clampRect({ x: -1, y: 2, w: 0.5, h: 0.5 }), { x: 0, y: 0.5, w: 0.5, h: 0.5 });
assert.deepEqual(moveRect({ x: 0.1, y: 0.1, w: 0.5, h: 0.5 }, 0.2, -0.05), { x: 0.30000000000000004, y: 0.05, w: 0.5, h: 0.5 });
assert.deepEqual(moveRect(FULL, 0.5, 0.5), FULL);

// Free resize: the opposite corner stays put.
let r = resizeRect({ x: 0.2, y: 0.2, w: 0.4, h: 0.4 }, "se", 0.1, 0.05, null, 1000, 1000);
near(r.x, 0.2, "se x"); near(r.y, 0.2, "se y"); near(r.w, 0.5, "se w"); near(r.h, 0.45, "se h");
r = resizeRect({ x: 0.2, y: 0.2, w: 0.4, h: 0.4 }, "nw", -0.1, -0.1, null, 1000, 1000);
near(r.x, 0.1, "nw x"); near(r.y, 0.1, "nw y"); near(r.w, 0.5, "nw w"); near(r.h, 0.5, "nw h");
// Dragging past the edge stops at the edge.
r = resizeRect({ x: 0.2, y: 0.2, w: 0.4, h: 0.4 }, "se", 5, 5, null, 1000, 1000);
near(r.w, 0.8, "edge w"); near(r.h, 0.8, "edge h");

// Aspect resize on a 3:2 photo, asking for a square: pixels must come out square.
r = resizeRect({ x: 0, y: 0, w: 0.5, h: 0.75 }, "se", 0.1, 0, 1, 3000, 2000);
near(r.w * 3000, r.h * 2000, "square pixels");
near(r.w, 0.6, "square w");
// Aspect resize that would leave the photo shrinks to fit, keeping the aspect.
r = resizeRect({ x: 0.5, y: 0.5, w: 0.3, h: 0.45 }, "se", 0.4, 0, 1, 3000, 2000);
near(r.w * 3000, r.h * 2000, "fitted square pixels");
assert.ok(r.x + r.w <= 1 + 1e-9 && r.y + r.h <= 1 + 1e-9, "inside the photo");

r = fitAspect(1, 3000, 2000); // square out of 3:2: full height, centred
near(r.h, 1, "fit h"); near(r.w, 2 / 3, "fit w"); near(r.x, 1 / 6, "fit x"); near(r.y, 0, "fit y");
r = fitAspect(16 / 9, 2000, 3000); // wide out of a portrait photo
near(r.w, 1, "fit wide w"); near(r.w * 2000 / (r.h * 3000), 16 / 9, "fit wide aspect");
assert.deepEqual(fitAspect(0, 100, 100), FULL);

assert.deepEqual(rectToPixels({ x: 0.1, y: 0.2, w: 0.5, h: 0.25 }, 3000, 2000),
  { sx: 300, sy: 400, sw: 1500, sh: 500 });
assert.deepEqual(rectToPixels(FULL, 3000, 2000), { sx: 0, sy: 0, sw: 3000, sh: 2000 });
const px = rectToPixels({ x: 0.99, y: 0.99, w: 0.5, h: 0.5 }, 100, 100);
assert.ok(px.sx + px.sw <= 100 && px.sy + px.sh <= 100 && px.sw >= 1 && px.sh >= 1, "pixels inside");

// ---- crop file names: the original is never overwritten
assert.equal(cropName("boat.jpg", () => false), "boat-crop.jpg");
assert.equal(cropName("boat.png", n => n === "boat-crop.jpg"), "boat-crop-2.jpg");
assert.equal(cropName("boat-crop.jpg", n => n !== "boat-crop-crop-2.jpg"), "boat-crop-crop-2.jpg");

console.log("focuscrop: ok");
