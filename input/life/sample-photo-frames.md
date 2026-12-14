---
Title: "Sample: a photo in every frame"
Description: A draft that shows every frame a photo can sit in, one for each kind of moment, so the frame tells part of the story.
Published: 2026-11-29
Topic: travel
Tags: [photos]
Photos: sample-photo-story
Pinned: true
Draft: true
Sample: true
---

Add `frame="..."` to a photo, with either the frame's name or the mood it suits: `frame="travel"` and `frame="boarding-pass"` are the same thing. Without a frame a photo stands on its own, softly rounded. `place`, `date` and `label` fill in the details each frame prints in its own way. This post borrows its pictures from the other sample with `Photos: sample-photo-story`.

## Travel: boarding-pass

The route comes from `place` ("Dhaka → Bandarban"; a single place is the destination). Seat and gate are made up, but stay the same every build.

<?! photo night-bus.jpg frame="travel" alt="The night bus waiting at the counter" caption="Overnight, the cold seat by the window" place="Dhaka → Bandarban" date="12 Aug 2026" /?>

## Arrival: postcard

<?! photo boat-on-the-river.jpg frame="arrival" alt="A wooden boat crossing a wide, still river" caption="Made it to Remakri. No signal from here on, see you in three days." place="Remakri" date="14 Aug 2026" /?>

## Relax: window

Looking out of a plane window, the shade pulled up. Any photo is cropped to the window's shape.

<?! photo hills-at-sunrise.jpg frame="relax" alt="Hills under an orange sky, seen as if from a plane window" caption="Nothing to do for three days" /?>

## Mission: dossier

A case file with the photo clipped in. `label` changes the stamp.

<?! photo market-morning.jpg frame="mission" alt="Stalls opening on the market road" caption="Objective: find the tea stall the guide swore by. Status: found, twice." place="Bandarban bazaar" date="13.08.26" label="Done" /?>


**evidence**: pinned to a cork board, a red string running off to the next clue. `label` changes the index card.

<?! photo night-bus.jpg frame="evidence" alt="The night bus at the counter" caption="Last seen leaving Sayedabad, 11 pm" place="Sayedabad" label="Exhibit A" /?>

**classified**: a secret file, half of it blacked out. `label` changes the header.

<?! photo hills-at-sunrise.jpg frame="classified" alt="Hills under an orange sky" caption="Location of the best sunrise in the district. Do not tell the tour groups." place="Nilgiri" date="13.08.26" /?>

**surveillance**: a security-camera still. `date` becomes the timestamp, `place` the camera's spot.

<?! photo rickshaw-at-dusk.jpg frame="surveillance" alt="The market road at dusk, as if on a security camera" caption="Subject seen buying a third cup of tea." place="Bazaar gate" date="2026-08-13 18:42" /?>

## Trouble: caution

Hazard tape across the picture. `label` changes the word on the tape.

<?! photo rickshaw-at-dusk.jpg frame="trouble" alt="Rickshaws stuck on the market road at dusk" caption="The road washed out an hour after this" /?>


**cracked**: the glass broke. The cracks are different for each photo, and the same every build.

<?! photo boat-on-the-river.jpg frame="cracked" alt="A boat on the river, behind a cracked screen" caption="Dropped the phone in the boat. It survived, mostly." /?>

**glitch**: the signal broke. Point at it to make it jump. `label` changes the error.

<?! photo night-bus.jpg frame="glitch" alt="The night bus, the picture broken by a glitch" caption="No network for three days" /?>

## Struggle: stained

A crumpled page with a coffee ring on it.

<?! photo tea-stall-by-the-road.jpg frame="struggle" alt="A roadside tea stall" caption="Third cup. The bus still hadn't come." /?>

## Success: gilded

A museum frame and a brass plaque. The caption is the title on the plaque.

<?! photo waterfall-in-monsoon.jpg frame="success" alt="A tall waterfall running full after monsoon rain" caption="Nafakhum, reached on foot" place="Thanchi" date="2026" /?>

## Milestone: newspaper

A clipping: the caption is the headline and the photo is printed in black and white until you point at it. `label` changes the paper's name.

<?! photo boat-on-the-river.jpg frame="milestone" alt="A wooden boat on a still river" caption="Local developer finally takes a holiday" place="Bandarban" date="15 Aug 2026" /?>


**magazine**: you made the cover. The caption is the cover line; `label` is the magazine's name.

<?! photo waterfall-in-monsoon.jpg frame="magazine" alt="A tall waterfall running full after monsoon rain" caption="The trip that finally happened" place="The Bandarban issue" date="Aug 2026" /?>

**gazette**: an old broadsheet, gone yellow, the photo in an oval. For the moments that feel historic.

<?! photo hills-at-sunrise.jpg frame="gazette" alt="Hills at sunrise, printed in sepia" caption="Sun rises over Nilgiri, author awake to see it" place="Bandarban" date="13 Aug 2026" /?>

## Everyday: receipt

A till receipt. `place` is the shop, and `label` is the total.

<?! photo market-morning.jpg frame="everyday" alt="Tea stalls on the market road" caption="2 × tea, 1 × singara, 1 × long talk" place="Rahim's Tea Corner" date="13/08/26 07:42" label="৳45" /?>

## Peaceful: ambient, calm: matted, cozy: washi

For the quiet ones. **ambient** lets the photo's own colours glow softly round it.

<?! photo hills-at-sunrise.jpg frame="peaceful" alt="Hills under a soft orange sky" caption="The only plan was to sit here" /?>

**matted**: a wide gallery mat, nothing else.

<?! photo boat-on-the-river.jpg frame="calm" alt="A wooden boat on a still river" caption="Still water, no engine" place="Sangu river" /?>

**washi**: stuck in a journal with two strips of patterned tape.

<?! photo market-morning.jpg frame="cozy" alt="Tea stalls opening in the morning" caption="the morning tea that started every day" /?>

## Nostalgia: deckle

An old print with a scalloped edge, the colours gone a little warm. It's the default for `scatter`, and works in `pair`, `grid` and `story` too.

<?! photo hills-at-sunrise.jpg frame="nostalgia" alt="Orange sky over blue hills" caption="like the ones in my father's album" /?>

## Family: corners

Held in an album by four paper corners.

<?! photo tea-stall-by-the-road.jpg frame="family" alt="A roadside tea stall" caption="the stall we stopped at both ways" /?>

## Rough: torn

A ragged scrap of kraft paper.

<?! photo night-bus.jpg frame="rough" alt="The night bus at the counter" caption="11 pm, the bus that never got warm" /?>

## In rows

`pair` and `grid` take `deckle` or `corners`; `scatter` takes `deckle` (the default) or `corners`; `story` takes `deckle`, `corners` or `window`; `wide` takes `ambient`, `gilded`, `caution`, `cracked`, `glitch`, `surveillance`, `corners` or `torn`.

<?! pair frame="nostalgia" caption="before and after the walk" ?>
market-morning.jpg | Fresh, in the morning
rickshaw-at-dusk.jpg | Tired, at dusk
<?!/ pair ?>

<?! grid frame="family" ?>
hills-at-sunrise.jpg | Hills at sunrise
boat-on-the-river.jpg | A boat on the river
market-morning.jpg | The market road
rickshaw-at-dusk.jpg | Rickshaws at dusk
<?!/ grid ?>
