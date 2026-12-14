// Checks for src/smartpaste.ts, run with: npm test
import assert from "node:assert";
import { smartPaste } from "../src/smartpaste.ts";

const text = (paste, selection) => smartPaste(paste, selection)?.text ?? null;

// YouTube, every shape, with the start time kept.
assert.match(text("https://www.youtube.com/watch?v=aircAruvnKk&t=1m30s"), /<\?! yt aircAruvnKk title="‸" start=90 \/\?>/);
assert.match(text("https://youtu.be/aircAruvnKk"), /<\?! yt aircAruvnKk /);
assert.match(text("https://www.youtube.com/shorts/aircAruvnKk"), /<\?! yt aircAruvnKk /);
assert.match(text("https://www.youtube.com/embed/aircAruvnKk"), /<\?! yt aircAruvnKk /);
// A channel is not a video: a link card.
assert.match(text("https://www.youtube.com/@someone"), /<\?! linkcard /);

// Spotify, with the locale and tracking query dropped.
assert.match(text("https://open.spotify.com/intl-bn/track/4uLU6hMCjMI75M1A2tKUQC?si=abc"),
  /<\?! spotify https:\/\/open\.spotify\.com\/track\/4uLU6hMCjMI75M1A2tKUQC title="‸" artist=""/);

// Maps: coordinates in the link, a place name, and bare coordinates.
assert.match(text("https://www.google.com/maps/@21.92,92.33,13z"), /<\?! map lat=21\.92 lon=92\.33 zoom=13 /);
assert.match(text("https://www.google.com/maps/place/Nilgiri,+Bandarban"), /<\?! map q="Nilgiri, Bandarban" /);
assert.match(text("21.92, 92.33"), /<\?! map lat=21\.92 lon=92\.33 /);
assert.equal(text("100, 200"), null); // not coordinates, just numbers

// CodePen and Figma.
assert.match(text("https://codepen.io/hasib/pen/abcdef"), /<\?! pen user="hasib" id="abcdef" /);
assert.match(text("https://www.figma.com/design/abc123/Booking-flow?node-id=1-2"), /<\?! figma https:\/\/www\.figma\.com\/design\/abc123\/Booking-flow\?node-id=1-2 /);

// Any other lone link: a link card named after its site.
assert.match(text("https://example.com/a-post"), /<\?! linkcard https:\/\/example\.com\/a-post title="‸" site="example\.com" \?>/);

// A link over words links the words; over several lines it is left alone.
assert.deepEqual(smartPaste("https://example.com", "this post"), { text: "[this post](https://example.com/)", inline: true });
assert.equal(text("https://example.com", "two\nlines"), null);

// Terminal output and a stack trace.
assert.match(text("$ dotnet test\nPassed! - Failed: 0\n$ dotnet run\nNow listening"), /<\?! terminal title="‸" \?>/);
assert.match(text("System.TimeoutException: The operation timed out.\n   at ServiceHub.Booking.Book() in Booking.cs:line 42\n   at ServiceHub.Program.Main() in Program.cs:line 10"),
  /<\?! error \?>[\s\S]*@ the fix/);
assert.match(text("Traceback (most recent call last):\n  File \"app.py\", line 3, in <module>\n  File \"app.py\", line 9, in main\nValueError: bad"),
  /<\?! error \?>/);

// Left alone: prose, markdown, a fence, a shortcode, a link inside a sentence, one command.
assert.equal(text("A paragraph of prose.\nAnother line of it."), null);
assert.equal(text("# Heading\n- a list item\n- another"), null);
assert.equal(text("```\n$ dotnet test\nPassed!\n```"), null);
assert.equal(text("<?! yt aircAruvnKk /?>"), null);
assert.equal(text("Read https://example.com for more"), null);
assert.equal(text("$ dotnet test"), null);
assert.equal(text(""), null);

console.log("smartpaste: all checks passed");
