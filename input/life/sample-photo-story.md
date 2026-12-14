---
Title: "Sample: a photo story"
Description: A draft that shows every photo layout for trip and life-event stories, with placeholder pictures.
Published: 2026-11-29
Topic: travel
Tags: [travel, photos]
CoverPhoto: boat-on-the-river.jpg
CoverAlt: "A wooden boat crossing a wide, still river under a pale blue sky"
Place: "Bandarban, Bangladesh"
When: "August 2026"
Pinned: true
Draft: true
Sample: true
---

This draft shows the photo layouts. The cover above comes from `CoverPhoto:` in the front matter. It also becomes the picture people see when the post is shared, and the small print beside it in lists. `Place:` and `When:` sit under the title. Every frame you can put a photo in is shown in the other sample, *a photo in every frame*. The pictures are placeholders; the originals live in `photos/sample-photo-story/`, a folder named after this file. A Bangla translation would set `Photos: sample-photo-story` in its front matter to reuse the same pictures.

The cover loads straight away. Every other photo waits until you scroll near it.

<?! photo hills-at-sunrise.jpg alt="Orange sky over a line of blue hills just after sunrise" caption="5:40 am, the first light" /?>

A single photo sits in the text column like a taped print. A tall one is kept shorter than the screen, so it never needs scrolling to see whole.

<?! photo waterfall-in-monsoon.jpg alt="A tall waterfall running full and white after monsoon rain" caption="Worth the three-hour walk" /?>

This one was shot with the phone on its side. The file is stored sideways, with a note saying which way is up, and the build turns it the right way round. It also carried GPS coordinates and the phone's make, which the build throws away.

<?! photo tea-stall-by-the-road.jpg alt="A roadside tea stall, its sign reading this side up" /?>

## Size

Every photo gets a box of the same height, and its width follows its shape, so nothing is cropped. There are three sizes. `m` is the default, about 420px tall (half the screen on a phone); `s` is about 260px; `l` takes most of the screen. The post's `PhotoSize:` changes the default, and a frame shrinks along with its photo.

<?! photo waterfall-in-monsoon.jpg size="s" alt="A tall waterfall, shown small" caption="small" /?>

<?! photo hills-at-sunrise.jpg size="l" frame="calm" alt="Hills under an orange sky, shown large" caption="large, for the one photo that has to be big" /?>

## Beside the text

<?! photo waterfall-in-monsoon.jpg side="right" frame="nostalgia" alt="The waterfall, beside the text" caption="beside the text, on the right" /?>

`side="left"` or `side="right"` sets a photo beside the text, and the words run round it, the way a journal or a magazine does it. It's small unless `size` says otherwise, so it saves the most room of anything here.

Use it for a detail, a face, a ticket: something that goes with the paragraph rather than stopping the reader. A heading, a rule or another full photo always starts below it, and on a phone it simply takes the full width.

<?! photo tea-stall-by-the-road.jpg side="left" frame="family" alt="The tea stall, beside the text" caption="and on the left" /?>

The left side works the same way. Keep a paragraph or two beside each one, so the text has something to wrap round; a short line next to a tall photo leaves a gap.

Two photos side by side in a `pair` take the same height box too: two tall ones no longer fill the screen.

## Wide

For a landscape that needs room. On a big screen it runs past the text into the margin; on a phone it goes edge to edge.

<?! wide boat-on-the-river.jpg alt="A wooden boat crossing a wide, still river under a pale blue sky" caption="The only way across" /?>

## Pair

Two photos at the same height: before and after, day and night, here and there.

<?! pair caption="Same road, two hours apart" ?>
market-morning.jpg | The market road in the morning, stalls just opening
rickshaw-at-dusk.jpg | The same road at dusk, full of rickshaws
<?!/ pair ?>

## Grid

Several photos in rows of even height. Each keeps its own shape. Tap any photo to see it large, and use the arrow keys to move through the whole post.

<?! grid caption="One day on the road" ?>
market-morning.jpg | Stalls opening on the market road
waterfall-in-monsoon.jpg | The waterfall from below
night-bus.jpg | The night bus waiting at the counter
rickshaw-at-dusk.jpg | Rickshaws at dusk
boat-on-the-river.jpg | The boat halfway across the river
<?!/ grid ?>

## Scatter

Old prints dropped on the table, each tilted a little, each with an optional handwritten note after a second `|`.

<?! scatter caption="What came home in the bag" ?>
hills-at-sunrise.jpg | Orange sky over blue hills | day one
market-morning.jpg | Stalls opening on the market road | ৳20 tea
waterfall-in-monsoon.jpg | The waterfall from below | soaked
night-bus.jpg | The night bus at the counter
rickshaw-at-dusk.jpg | Rickshaws at dusk | last evening
<?!/ scatter ?>

## Collage

Four more ways to put many photos together. In all of them the photos are cropped to their spots, so keep faces away from the edges.

**mosaic**: a magazine grid, one or two photos large and the rest small.

<?! mosaic caption="Three days in one page" ?>
hills-at-sunrise.jpg | Hills at sunrise
night-bus.jpg | The night bus at the counter
market-morning.jpg | The market road in the morning
boat-on-the-river.jpg | The boat halfway across
rickshaw-at-dusk.jpg | Rickshaws at dusk
waterfall-in-monsoon.jpg | The waterfall from below
<?!/ mosaic ?>

**stack**: a pile of prints, the whole set in the room of one photo. Point at it and it fans out; open it and the arrow keys go through every one.

<?! stack caption="Everything from the second day" ?>
boat-on-the-river.jpg | The boat halfway across the river
hills-at-sunrise.jpg | Hills at sunrise
market-morning.jpg | The market road in the morning
rickshaw-at-dusk.jpg | Rickshaws at dusk
waterfall-in-monsoon.jpg | The waterfall from below
<?!/ stack ?>

**booth**: photo-booth strips, four photos to a strip. `place` and `date` are printed at the bottom.

<?! booth place="Bandarban" date="Aug 2026" caption="The four of us, every morning" ?>
market-morning.jpg | Morning one
hills-at-sunrise.jpg | Morning two
boat-on-the-river.jpg | Morning three
rickshaw-at-dusk.jpg | The last evening
night-bus.jpg | Waiting for the bus home
waterfall-in-monsoon.jpg | At the waterfall
tea-stall-by-the-road.jpg | The tea stall
hills-at-sunrise.jpg | One more sunrise
<?!/ booth ?>

**collage**: two to six prints taped to a scrapbook page at angles.

<?! collage caption="The scrapbook page" ?>
hills-at-sunrise.jpg | Hills at sunrise
night-bus.jpg | The night bus
waterfall-in-monsoon.jpg | The waterfall
market-morning.jpg | The market road
boat-on-the-river.jpg | The boat on the river
<?!/ collage ?>

## Story

A photo stays pinned while its part of the story scrolls by, then the next one takes over. A line starting with `@` begins a step; the Markdown under it is that step's text. On a phone the steps simply stack.

<?! story ?>
@ night-bus.jpg | The night bus waiting at the counter in Sayedabad
We left Dhaka at eleven at night. The bus was colder than anyone had warned us, and the man in front reclined his seat into my knees before we had cleared the city.

Nobody slept much.
@ hills-at-sunrise.jpg | Orange sky over a line of blue hills just after sunrise
At half past five the hills appeared, all at once, as if someone had switched them on. The whole bus went quiet.
@ boat-on-the-river.jpg | A wooden boat crossing a wide, still river
From Thanchi the road ends and the river starts. **Four hours** upstream, with the engine cut at every rapid so the boatmen could push.
<?!/ story ?>

---

Every photo needs alt text: a plain sentence about what's in the picture. The build stops and says so if one is missing.
