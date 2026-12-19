// What a new post starts with, by kind. CURSOR marks where the cursor lands.
import { CURSOR } from "./catalog";
import type { Lang } from "./dates";

export interface Kind { id: string; name: string; hint: string; section?: "life" | "tech" }

export const KINDS: Kind[] = [
  { id: "blank", name: "Blank", hint: "Just the front matter." },
  { id: "trip", name: "Trip", section: "life", hint: "An opening, three moments (stops on the way) and a closing after a divider. Add a photo to each moment with ✎." },
  { id: "novel", name: "Travel novel", section: "life", hint: "A long story in chapters (Story: novel): a prologue, chapters as ## headings, moments for the key scenes, prose for the rest." },
  { id: "book", name: "Book", section: "life", hint: "A book card, then what it's about, what stayed with you and who should read it." },
  { id: "reflection", name: "Reflection", section: "life", hint: "What happened, what you thought, and what you'd tell yourself: with a pull quote." },
  { id: "tutorial", name: "Tutorial", section: "tech", hint: "The point first, what you need, the steps, the code, and what can go wrong." },
];

const C = CURSOR;

const TEXT: Record<string, Record<Lang, string>> = {
  blank: { en: C, bn: C },
  trip: {
    en: `${C}Where we went, who with, and why.

<?! moment "The first stop" date="" time="" place="" /?>

What happened here.

<?! moment "On the way" date="" time="" place="" /?>

What happened here.

<?! moment "The last stop" date="" time="" place="" /?>

What happened here.

<?! divider /?>

What I'd do again, and what I wouldn't.
`,
    bn: `${C}কোথায় গেলাম, কার সাথে, কেন।

<?! moment "প্রথম থামা" date="" time="" place="" /?>

এখানে কী হলো।

<?! moment "পথে" date="" time="" place="" /?>

এখানে কী হলো।

<?! moment "শেষ থামা" date="" time="" place="" /?>

এখানে কী হলো।

<?! divider /?>

আবার গেলে কী করব, কী করব না।
`,
  },
  novel: {
    en: `## Prologue\n\n${C}Start at the moment everything turned, then go back to the beginning.\n\n## Chapter 1 — How it began\n\nThe story, in prose. A moment for the scene that needs a photo:\n\n<?! moment "The first stop" date="" place="" /?>\n\nWhat happened here.\n\n## Chapter 2 — On the way\n\nKeep the big photo after its scene, so it lands as a reveal.\n\n## Chapter 3 — The way back\n\nEnd where the prologue began, changed.\n`,
    bn: `## ভূমিকা\n\n${C}যে মুহূর্তে সব বদলে গেল, সেখান থেকে শুরু করে আবার গোড়ায় ফিরে যাও।\n\n## অধ্যায় ১ — যেভাবে শুরু\n\nগল্পটা গদ্যে। যে দৃশ্যে ছবি লাগবে, সেখানে একটা মুহূর্ত:\n\n<?! moment "প্রথম থামা" date="" place="" /?>\n\nএখানে কী হলো।\n\n## অধ্যায় ২ — পথে\n\nবড় ছবিটা দৃশ্যের পরে রাখো, যাতে তা আবিষ্কারের মতো আসে।\n\n## অধ্যায় ৩ — ফেরার পথ\n\nশেষ হোক যেখানে ভূমিকা শুরু হয়েছিল, কিন্তু বদলে গিয়ে।\n`,
  },
  book: {
    en: `<?! book "${C}" author="" year="" status="read" /?>

## What it's about

## What stayed with me

<?! quote by="" ?>

<?!/ quote ?>

## Who should read it
`,
    bn: `<?! book "${C}" author="" year="" status="read" /?>

## বইটা কী নিয়ে

## যা মনে রয়ে গেল

<?! quote by="" ?>

<?!/ quote ?>

## কার পড়া উচিত
`,
  },
  reflection: {
    en: `${C}

## What happened

## What I thought

<?! quote ?>

<?!/ quote ?>

## What I'd tell myself
`,
    bn: `${C}

## কী হয়েছিল

## কী ভাবলাম

<?! quote ?>

<?!/ quote ?>

## নিজেকে যা বলব
`,
  },
  tutorial: {
    en: `<?! tldr ?>
- ${C}
<?!/ tldr ?>

## What you need

## Steps

<?! steps ?>
@

@
<?!/ steps ?>

## The code

\`\`\`csharp
\`\`\`

## What can go wrong
`,
    bn: `<?! tldr ?>
- ${C}
<?!/ tldr ?>

## যা লাগবে

## ধাপগুলো

<?! steps ?>
@

@
<?!/ steps ?>

## কোড

\`\`\`csharp
\`\`\`

## যেখানে ভুল হতে পারে
`,
  },
};

export function template(kind: string, lang: Lang): string {
  return (TEXT[kind] ?? TEXT.blank)[lang];
}
