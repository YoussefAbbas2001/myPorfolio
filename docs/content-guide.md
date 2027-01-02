# Content guide

How to add and edit everything the site shows. Almost all of it can also be done in `/admin` without code.

## Where things are in /admin

The sidebar follows the site's own menu. On the site, **Edit this page** opens the right entry for you.

| Group | Entry | What you change there |
| --- | --- | --- |
| About me | Profile, Experience, Skills, Certificates, Hobbies | The home page, About, contact, CV, the Arabic page |
| My work | Projects, Publications | |
| Knowledge | Books, Papers, Courses | What you read and studied |
| Teaching: EGX courses | EGX, simply | The beginner course. A chapter has two tabs: its text, and its words, games and quiz |
| | EGX, in depth | The advanced course. A chapter has two tabs: its text, and its questions |
| | Pages & numbers | The front pages, inflation and fees, yields, sources, the maths toolkit, the checkpoint |
| Teaching: Robotics reference | Topics | A topic has two tabs: its text, and its questions |
| | Modules | Order of the topics, planned topics, videos |
| | Pages & sensors | The front page, Discord and credits, the sensor catalogue |
| Teaching: Labs and articles | Labs, Articles | |
| Whole site | Menu, Home page, Page headings, Categories, Organizations, Analytics | What several pages share |

Everything you'd want to change lives in **`src/content/`** (projects and articles) or **`src/data/`** (profile, experience, skills, certificates). You never need to touch the page code to add content.

## Add a project

```bash
npm run new:project "My project title"
```

This creates a folder with a filled-in template:

```
src/content/projects/my-project-title/
├── index.mdx        # details (frontmatter) + the write-up
├── cover.webp       # optional cover image (16:9 looks best)
└── photo-1.webp     # any other images: gallery, inline images
```

- The **folder name is the URL**: `/projects/my-project-title`.
- In `index.mdx`, point to images in the same folder with `./`, e.g. `cover: ./cover.webp`. Astro resizes and optimizes them automatically.
- Optional extras: `video` (shown at the top), `videos` (a Videos section, normal YouTube links work), `gallery` (a photo grid with click-to-zoom), `links`, `highlights`, `featured: true` (shows it on the home page).
- `main: true` lists a project before all the others and shows it on the About page. Use it for long or professional work. Visitors see no label, only the order. Inside each group, the newest `date` comes first.
- Set `draft: false` when it's ready.

See [`src/content/projects/mark1-rov/`](../src/content/projects/mark1-rov/) for a full example with a gallery, or [`robocon-robots/`](../src/content/projects/robocon-robots/) for videos.

## Add a lab or tutorial

Workshops, hands-on labs and from-scratch implementations live in their own **Labs & Tutorials** section (`/labs`), separate from projects:

```bash
npm run new:lab "My lab title"
```

It works exactly like a project: `src/content/labs/<slug>/index.mdx` plus its images, live at `/labs/<slug>`. Example: [`src/content/labs/video-streaming/`](../src/content/labs/video-streaming/).

## Write an article

```bash
npm run new:article "My article title"
```

Same idea: `src/content/articles/<slug>/index.mdx` plus its images, live at `/articles/<slug>` with its own share buttons. Use `![Alt text](./image.webp)` for images. `scripts/article-template.mdx` shows everything an article can contain (code, images, videos).

## Add a book

```bash
npm run new:book "Book title"
```

This creates `src/content/books/<slug>/index.mdx`, live at `/books/<slug>` once `draft` is false.

### Shelves and topics

Every book has a **topic**, and every topic sits on a **shelf**. You only write the topic; the shelf follows.
The library page filters by shelf (and by topic inside a shelf), can group by shelf, and colours designed covers by shelf.

| Shelf | Group | Topics (`topic:` value) |
| --- | --- | --- |
| Software engineering | Tech | `architecture`, `craft` (design patterns & clean code), `programming` (languages & C++), `networking`, `systems` (operating systems), `design` (design & usability) |
| AI & data | Tech | `ai`, `vision` |
| Robotics & embedded | Tech | `robotics`, `embedded` |
| Math & science | Tech | `signals`, `math` |
| Stock market & investing | Beyond tech | `fundamental`, `technical`, `finance` (investing & personal finance), `economics` |
| Beyond tech | Beyond tech | `popsci`, `growth`, `business`, `history`, `fiction`, `other` |

To add a topic or a shelf, edit the lists in `src/data/taxonomy.json`, or use /admin → Whole site → Categories. The dropdowns offer it at once.

### Status

`reading`, `finished`, `reference` (a book you dip into rather than read cover to cover), `paused` or `want`.
Technical books you're reading appear at the top of the page with their progress. Books on a shelf whose group is
`beyond` (stock market, popular science, personal growth…) sit in their own section under the technical library, at the same size, and never on the home page.
The search box covers every book: title, authors, tags, topic, shelf, publisher, ISBN, year read, chapter titles and brief.

### Progress by chapters

Describe what you've read in chapters (or any unit). The progress bar, the percent and the chapter map on the book's
page are worked out from it.

```yaml
chapters: 13            # how many the book has
chaptersRead: 1-10      # which ones: a range…
# chaptersRead: [1-3, 7, 9-11]   # …or a list, for a reference book read out of order
# chaptersRead: 10      # …or just a count, when it doesn't matter which
unit: chapter           # what is counted: chapter (default), pattern, item, lesson…
chapterTitles:          # optional: names shown as a chapter map with ticks
  - Introduction
  - …
```

Examples from the shelf: *Mastering Fundamental Analysis* uses `chapters: 13` and `chaptersRead: 1-10` (77%);
*Design Patterns* counts patterns with `unit: pattern`, `chapters: 23`, `chaptersReadCount: 16` (70%);
*Technical Analysis of the Financial Markets* lists all 19 `chapterTitles` and `chaptersRead: 1-2`.

In `/admin`, use **Chapters read (which ones)** for a range or list, or **Chapters read (just the count)** for a number.
Books without chapter data can still use `progress: 40` (percent). A chapter past the last one fails the build.

### Other fields

- `started` / `finished`: a year (`2022`), a month (`2022-05`) or a day (`2022-05-14`). With two full dates the page shows how long it took.
- `brief` (shown on the card and at the top of the page, max 360 characters), `takeaways` (the "What I learned" cards), `audience`, `rating` (1 to 5), `tags`.
- Books, courses and papers show five empty stars until you give them a `rating`, in the file or under **My rating** in `/admin`.
- `why`: why you picked the book, shown on its page.
- `cover`: the real published cover, see below.

### Book covers

Covers are files in the book's folder, so Astro resizes them and they work under the GitHub Pages base path.
With an `isbn` in the entry, this checks on Open Library that the ISBN matches the title, takes the cover from
Open Library or Amazon, and saves it as `cover.webp` with its `coverSource`:

```bash
npm run book:cover effective-cpp
```

Open the saved image and check it's the right cover and edition. If neither has a good one, save the
publisher's image as `cover.webp` and set `cover: ./cover.webp` and `coverSource: <page it came from>` yourself.
A book without a cover gets a drawn one labelled "Placeholder cover".
- `related: [/labs/ml-from-scratch]` links your own projects, labs, articles or robotics topics (`/learn/robotics/digital-filters`). A wrong path stops the build.
- Anything under the frontmatter becomes the "My notes" section.

## Add a course or a paper

```bash
npm run new:course "Course title"
npm run new:paper "Paper title"
```

- These are courses you **took**, shown as "Courses taken" under Knowledge. A course you **give**, like the EGX guide, is a link in the
  Teaching menu in `navigation.json` with a `section`, the small heading above it ("Investing", "Engineering").
- **Courses** (`src/content/courses/<slug>/index.mdx`) are cards on `/courses`: status, `lessons` and `lessonsWatched`
  for the progress bar, `takeaways`, and links to the course, your certificate and notes. They have no page of their own,
  so text under the frontmatter isn't shown.
- **Papers** (`src/content/papers/<slug>/index.mdx`) each get a page at `/papers/<slug>`. `verdict`, `strengths`,
  `weaknesses` and `rating` summarise your opinion, and the text under the frontmatter is the full review.
  `cover: ./cover.webp` is a picture of the paper's first page; a drawn page is shown without it.
- Both use the same `topic` values as books. A menu link with a `collection` in `navigation.json` stays hidden until
  that collection has a published entry, so an empty shelf never shows up in the menu.

## Add one of your own papers

```bash
npm run new:publication "Title of your paper"
```

It's listed on `/publications`. Move `status` along as the paper does: `progress`, `submitted` (shown as "Under review"),
`accepted`, `published`. A published paper needs a `venue` and a `published` date. Add `authors` once your co-authors agree
to be named, then `abstract`, `bibtex` and `links` when it's out.

## EGX course (bilingual, English / Arabic)

`/learn/egx` is the one page the menu links to. It presents both EGX courses and suggests where to start; its text is in
`src/data/egx-front.json`, and chapter names and hours are counted from the courses.

**EGX, simply / البورصة ببساطة** is a free course about the Egyptian stock market. Every page exists in
English (`/learn/egx/en/...`) and in everyday Egyptian Arabic (`/learn/egx/ar/...`, right-to-left).

### Where things are

| I want to change… | In the code | In /admin |
| --- | --- | --- |
| The text of a chapter | `src/content/egx-guide/<chapter>/index.en.mdx` and `index.ar.mdx` | EGX, simply → the chapter |
| Its words, myths, games and quiz | `practice.en.yaml` and `practice.ar.yaml` in the same folder | The same chapter, second tab |
| A number that changes (inflation, fees, taxes) | `src/data/egx-facts.json` | Pages & numbers |
| The front page and the names of the four parts | `src/data/egx-course.json` | Pages & numbers |
| Buttons and small labels | `src/i18n/egx/ui.ts` | code only |
| An animated figure and the words inside it | `src/components/egx/widgets/<Figure>.astro`, `copy` at the top | code only |

When you're signed in to /admin, the end of every chapter also shows **Edit this chapter**.

### A chapter is one folder

```
src/content/egx-guide/
└── risk-and-diversification/   # the folder name is the address
    ├── index.en.mdx            # title, goals and text
    ├── index.ar.mdx
    ├── practice.en.yaml        # words, myths, checks, sorts, orders, quiz
    └── practice.ar.yaml
```

Nothing else needs to change when you add, move or remove a chapter. The list, the chart on the front page, the glossary,
the progress and the final quiz all read these folders.

- **Add one:** `npm run new:chapter "Chapter title"`. It starts as a draft and shows as "coming soon". Remove `draft: true` to publish it.
- **Move one:** change `chapter` (its number) and `part` in both `index` files.
- **Remove one:** delete the folder. If another chapter uses one of its words with `<Term>`, the build tells you.

### Hand a chapter to a friend

1. Send them the chapter's folder, or its four files. They don't need the rest of the project.
2. They write normal text, with `##` for headings. The lines in angle brackets place a figure or a game, so they move them whole or leave them.
3. Put their name in both `index` files, and any videos they recommend. The page then says who explains the chapter:

```yaml
presenter:
  name: Their name
  link: https://their-page.example
  about: One line about them
videos:
  - title: What is inflation?
    url: https://www.youtube.com/watch?v=...
```

### What you can put in the text

| Write | What it shows |
| --- | --- |
| `<Term k="share">shares</Term>` | A word with its meaning in a bubble. `k` is the word's key in any chapter's practice file. |
| `<Fact k="inflation" />`, `<Fact k="inflation" date />` | A number from `egx-facts.json`, with its month if you add `date`. |
| `<Callout type="analogy">…</Callout>` | A box. Types: `analogy`, `note`, `fact`, `warning`. |
| `<Check id="…" />` | One question, from `checks`. |
| `<SortGame id="…" />` | Put each thing in the right box, from `sorts`. |
| `<OrderGame id="…" />` | Put the steps in order, from `orders`. |
| `<MythCards />`, `<Quiz />`, `<GlossaryList />` | The chapter's myths, quiz and words. |
| `<Takeaways>…</Takeaways>` | What to remember. |
| `<Snowball />`, `<OrderBook />`, … | The figures. The full list is in `src/components/egx/mdx.ts`. |

### Quizzes and games

```yaml
quiz:
  - q: What is an index?
    options: # two to four, the site shuffles them
      - A company
      - One number that sums up a group of shares
    correct: 2 # counting from 1
    why: Shown after answering, right or wrong.
```

`box` in a sorting game also counts from 1, and the `steps` of an order game are written in the right order. Avoid answers
like "all of the above", because the order changes on every visit.

Both languages must have the same keys, ids, right answers and number of questions. If they don't, the build stops and says
which chapter and what is different, and the live site stays as it was.

### Keep it true

- Check `src/data/egx-facts.json` every few months. Each number has its month and its source.
- `src/data/egx30-monthly.json` holds the real EGX30 closing values behind `MonthlyInvesting`. Add a month by adding a value.
- The trading hours are in `src/lib/egx/market-hours.ts` and in the `TradingDay` figure.
- The course explains and never recommends a share. Keep example companies and prices made up.

## EGX, in depth

`/learn/egx/advanced` is the advanced course. It is in English, and Part 1 has 14 chapters.

| I want to change… | In code |
| --- | --- |
| The text of a chapter, its goals, new words and sources | `src/content/egx-advanced/<slug>/index.mdx` |
| Its questions | `practice.yaml` in the same folder |
| The maths toolkit and its self-test | `src/content/egx-advanced/toolkit.mdx` and `toolkit.yaml` |
| The final checkpoint | `src/content/egx-advanced/checkpoint.mdx` |
| Numbers that age (yields, inflation, P/E), the library and the modules | `src/data/egx-advanced.json` |
| An interactive figure | `src/components/depth/labs/<Name>Lab.astro` |

`npm run new:depth "Chapter title"` starts a chapter as a draft. The site shows it once you remove `draft: true`.

### Blocks you can use in a chapter

| Block | What it shows |
| --- | --- |
| `<T k="beta">beta</T>` | A word with its meaning, from the `words` of any chapter |
| `<F k="tbill" />` | A dated number from `egx-advanced.json`, with its source |
| `<Eq x="…" where={{ r: 'the return' }} name="…" evidence="derived" />`, `<M x="…" />` | A formula on its own line, or inside a sentence |
| `<Derive title="…" assume="…"><Step x="…">why</Step></Derive>` | A derivation that opens on click |
| `<Box kind="example" title="…">` | Also `egypt`, `decision`, `breaks`, `try`, `rule` and `history` |
| `<Predict id="…" q="…" min={0} max={2} step={0.01} value={1} answer={0.887} close={0.05}>why</Predict>` | The reader commits to a number before the text gives it away |
| `<Extra title="…">` | Harder material that nothing else depends on |
| `<Evidence k="supported" />` | How far to trust a claim: `derived`, `supported`, `useful`, `weak` |
| `<Check id="…" />` | One question from `practice.yaml` |
| `<BetaLab />`, `<BondLab />`, … | The interactive figures, by file name |

### What a chapter must do

A chapter teaches what something means, why it works, how to calculate it, when to use it, how to test it on real data, and when not to
trust it. Chapter 1.1 is the model.

1. **Open with a puzzle** that the last third of the chapter solves. The goals say what the reader can do, with verbs that can be tested.
2. **Separate the words before the formulas.** If people mix up two ideas, such as price and value, put them side by side.
3. **Derive every formula** with `<Derive>`: the assumptions first, then one reason for each step. Under it, give a number that the reader can check
   in the figure, and name what breaks it.
4. **Say what kind of statement it is** with the four marks. An identity or a result is `derived`. A pattern in data is `supported`, with the market
   and the years. A rule of thumb is `useful`. When later work doubts a result, say so and link it.
5. **Make the reader commit first.** Use `<Predict>` or the hint of a figure, then let them try, explain the surprise and apply it to a real case.
6. **Use one real Egyptian case with a date, and test the theory on it.** Show the miss as well as the hit. Invented numbers are called made up.
7. **Practise:** a short program with a check that fails when the arithmetic is wrong, and a task on live data.
8. **Ask five kinds of questions:** the idea, the calculation, reading a result, using it, and finding the mistake. `why` names the
   misunderstanding behind the wrong answers.
9. **Look back** once, with `<Box kind="history">`, when the topic has a good story.

Notation: `P` price, `V` value, `\hat V` an estimate, `S` offer price, `D` debt (`D_1` a dividend), `E` equity, `r` return, `k` required return, `g` growth.
Write rates as decimals in formulas and as percentages in the text, call a difference between two rates "points", and give money its currency.

`needs` lists the chapters that the text uses. The map on the front page draws them, so add one as soon as a chapter relies on it.

### Keep it true

- Update the facts in `egx-advanced.json` with their date. The text shows the new value by itself, but sentences that calculate with it have to be read again.
- Cite a chapter of a book only after opening it. Mark practitioner views as such.
- Run every Python example before you publish it.

## Robotics reference

`/learn/robotics` is a reference, not a course: each topic makes sense alone, so you can send one link to a friend.

| I want to change… | In code | In /admin |
| --- | --- | --- |
| Modules, their order, planned topics and their videos | `src/content/robotics/modules/<module>.yaml` | Modules |
| The text, pictures, videos and links of a topic | `src/content/robotics/topics/<slug>/index.mdx` | Topics → the topic |
| Its questions and quiz | `practice.yaml` in the same folder | The same topic, second tab |
| The picture on a topic's card | `src/content/robotics/thumbs/<slug>.svg`, see below | code only |
| An interactive figure | `src/components/robotics/labs/<Name>Lab.astro` | code only |
| The robot on the front page | `src/lib/robotics/cloud.ts` | code only |
| The Discord invite link, the "using Claude" line, the thanks to M.I.A. Robotics on the front page, and whether their robots show | `src/data/robotics-guide.json` | Pages & sensors |

### Write a planned topic

```bash
npm run new:topic pid-control                              # a topic that a module already lists
npm run new:topic servo-tuning -- motion "Tuning a servo"  # a topic that no module lists yet
npm run dev                                                # http://localhost:4321/learn/robotics/pid-control/
```

The command moves the title, the summary and the videos out of the module file into the new folder. Write the text, then remove
`draft: true`. Until then its card says "Lesson coming soon", and its page shows the summary, its videos and lessons that are ready. To move a topic to another module, move its
line in the module files. Its address stays the same.

### Sections in a long module

A module with many topics can have `sections:`, each with an `id`, a `title` and a `summary`. Then every topic names one with `section: <id>`,
and the build stops if one is missing. The module's page shows a heading and a link for each, and the front page shows a list of topics by section
instead of pictures. `modules/body.yaml` (Mechanical design) is the example. Its first four sections are for every robot, in the order you
build one: design, parts, fabrication, sealing. The last three apply them on the ground, under water and in the air. A topic that
is true for every robot goes in the first four, so it isn't explained three times.

### The picture on a topic's card

Each topic has a 640 × 400 picture named after it in `src/content/robotics/thumbs/`. The name is the topic's slug, so the picture follows
the topic when it moves to another module. A topic without one shows `_default.svg`.

- **Drawn:** add a scene to a file in `scripts/robotics-thumbs/scenes/`, then run `npm run thumbs <slug>`. The shapes, colours and the orange
  robot are in `parts.mjs`. Show the idea of the topic in one glance, and don't edit the `.svg`: the next run replaces it.
- **Your own:** save it as `<slug>.webp` or `<slug>.png`, and delete the `.svg` and its scene.

### What you can put in a topic

| Write | It shows |
| --- | --- |
| `<Photo k="hq-camera" />` | A picture from `images:` at the top of the file, with its caption, credit and licence |
| `<BeforeAfter … />` | Two pictures with a slider between them |
| `<Check id="first-check" />` | A quick question from `practice.yaml` |
| `<Note title="…">…</Note>` | Something extra that a reader can skip. It shows as one line with the title, and opens on click |
| `<Rule title="…">…</Rule>` | The one thing to remember |
| `<Formula … />`, `<Table>…</Table>` | A formula with its symbols explained, and a table |
| `<FovLab />`, `<PickerLab />`, … | The interactive figures. The full list is in `src/components/robotics/mdx.ts` |

The quiz at the end, the links and the videos appear by themselves.

Videos sit under the text. `video:` takes the YouTube link of our own Robots Made Clear video, which is the large one. `videos:` lists
the recorded M.I.A. Robotics sessions, which stand beside it. A planned topic takes the same two fields in its module file, and a module
takes `video:` for a film about all of it. Look at `topics/choosing-a-camera/index.mdx` for an example of
each.

### The robots of M.I.A. Robotics

Text and pictures about their robots sit between `<TrainingRobots>` and `</TrainingRobots>`, and their pictures have `trainingRobot: true`
in `images:`. They are hidden now. Set `showTrainingRobots` to `true` in `src/data/robotics-guide.json` to bring all of them back.
Write the text around them so that it also reads well without them.

### Keep it true

- Use pictures you made, or ones with a free licence. `credit` and `license` are required and the page shows them.
- Never change the `id` of a published question: the statistics and the readers' saved answers use it.
- `correct` counts from 1, and the site shuffles the answers. Avoid "all of the above".
- Run code before you publish it, and check prices, models and library versions when you update a topic.

## Links to organizations

Every company, university, team, competition and publisher named on the site links to its official page. The links live in one file,
`src/data/organizations.json` (or /admin → Organizations), and the build adds them to the text on its own. Write the name as usual, in any page or language.

```json
{ "id": "acme-saico", "names": ["ACME Saico"], "website": "https://acmesaico.com", "linkedin": "https://…" }
```

- A name links to the `website`, or else to the first of `linkedin`, `facebook`, `youtube` and `instagram`. The Experience list shows all of them.
- In running text only the first mention is linked. Headings, buttons, code and cards that are one big link are left alone.
- `"fieldsOnly": true` is for names that are also ordinary words, such as Penguin: they link as a publisher or issuer, not inside sentences.
- **When you mention a new organization, add it to the file.** A test fails if an employer, school, certificate issuer, course provider or book
  publisher isn't there. If it has no page of its own, list it under `withoutPage`.
- Use the official page, and open it once to check that it's the right one.

## Everything else

| I want to… | Edit |
| --- | --- |
| Change name, bio, email, socials, CV, photo | `src/data/profile.json` |
| Update experience, education, home page numbers | `src/data/experience.json` (logos go in `public/logos/`) |
| Add or change the link of a company, university, team or publisher | `src/data/organizations.json`, see [below](#links-to-organizations) |
| Update skills | `src/data/skills.json` |
| Edit the "Beyond work" hobbies on About | `src/data/interests.json` |
| Add a certificate | Image in `public/certificates/…`, then add it to `src/data/certificates.json` |
| Change navigation (including the Teaching and Knowledge menus: icons, descriptions, section headings) | `src/data/navigation.json` |
| Change project categories, book shelves, topics or statuses | `src/data/taxonomy.json` (or /admin → Categories) |
| Change the title, intro or SEO text of the Projects, Labs, Articles, Books, Courses, Papers or Publications page | `src/data/pages.json` (or /admin → Page headings) |
| Turn analytics on or off | `src/data/analytics.json` (or /admin → Analytics), see [analytics.md](analytics.md) |
| Change the photo's face box on the home page after replacing the photo | `src/data/hero.json` (percent of the photo). Until it matches the new photo's path, only the scan line runs |
| Add a book you read | `npm run new:book "Title"` or `/admin` → Books |
| Set or change the admin password | `npm run admin:setup`, then commit `public/admin/credentials.json` |
| Add the analytics key to the admin sign-in | `npm run admin:analytics`, then commit `public/admin/credentials.json` |
| Edit or add EGX course chapters | `src/content/egx-guide/`, `npm run new:chapter "Title"`, or /admin (see above) |
| Edit or add topics of the robotics reference | `src/content/robotics/`, `npm run new:topic <slug>`, or /admin (see above) |

Drafts (`draft: true`) show up in `npm run dev` but are not published. All frontmatter is checked by `src/content.config.ts`, so a typo fails the build with a clear message instead of breaking the live site.
