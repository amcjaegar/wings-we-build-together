# The Wings We Build Together

An interactive storybook, written by Andree, for Cristine.

A floating book on a dark, enchanted backdrop. Open it, turn the pages, reach the ribbon that says *"Our story continues..."*, close the book, and a golden **HAPPY MONTHSARRY!!** surprise appears. Every month a new chapter can be added by editing one data file.

Built with React + TypeScript + Vite. Deploys to GitHub Pages with the included workflow.

---

## 1. First things first: add the two letters

The two long letters (*"An Open Letter to the Bird Who Found Me in the Dark"* and *"An Open Letter to the Bird Who Chose to Stay"*) are **not in the code yet**, because they were not included in the brief. Until you add them, those pages show a gentle "this letter has not been added yet" notice.

Paste each letter, exactly as written, into:

| Letter | File |
| --- | --- |
| Page 3, First Month | `src/content/letters/month-01-the-bird-who-found-me-in-the-dark.txt` |
| Page 4, Second Month | `src/content/letters/month-02-the-bird-who-chose-to-stay.txt` |

Rules (also written at the top of each file):

- A blank line starts a new paragraph.
- A single line break inside a paragraph is kept (so `Dear Cristine,` / `My love,` stay on two lines).
- A line containing only `---` makes a decorative divider.
- `*italic*` and `**bold**` work.
- Lines starting with `%%` are comments and are ignored. Delete the comment block at the top if you like.

The book splits the letter over as many pages as it needs, never shrinking the type. The last line of the second letter, *"Every day. Every time. For the rest of our lives."*, is detected automatically and given its own grand presentation; the two paragraphs before it are styled as the closing promise.

---

## 2. Run it on your computer

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev        # opens a local preview (usually http://localhost:5173)
```

Other commands:

```bash
npm run build      # type-check + production build into /dist
npm run preview    # serve the production build locally
```

---

## 3. Repository structure

```
.
├── .github/workflows/deploy.yml    Builds and publishes to GitHub Pages on every push to main
├── index.html
├── vite.config.ts                  Sub-path (/<repo-name>/) handling for GitHub Pages
├── package.json
├── public/
│   ├── favicon.svg
│   └── assets/
│       ├── images/                 cover-photo.jpg, month photos, README.txt
│       └── audio/                  background-music.mp3, page-turn.mp3, ... README.txt
└── src/
    ├── data/
    │   ├── chapters.ts             ★ THE STORY: add a chapter here every month
    │   └── config.ts               Cover text, cover photo, bookmark label, reveal text, audio file names
    ├── content/letters/            The long letters as plain .txt files
    ├── types/book.ts               TypeScript schema for chapters and pages
    ├── components/
    │   ├── BookViewer.tsx          The 3D book: leaves, page turns, ribbon, controls
    │   ├── BookCover.tsx           Front / back cover and endpapers
    │   ├── BookPage.tsx            One physical page (text, photo, gallery, illustration...)
    │   ├── PageControls.tsx        The golden page-turn clasps (next on the right, previous on the left)
    │   ├── Bookmark.tsx            The "Our story continues..." ribbon
    │   ├── MusicPlayer.tsx         Music on/off, volume, reduced-motion toggle
    │   ├── AnniversaryReveal.tsx   The full-screen HAPPY MONTHSARRY!! celebration
    │   ├── PhotoPlaceholder.tsx    Framed photo that never shows a broken image
    │   ├── ParticleField.tsx       Golden dust, drifting feathers, sparkles
    │   └── Ornament.tsx            Gold line-art decorations
    ├── hooks/
    │   ├── useBookNavigation.ts    Page state machine: cover → opening → reading → closing → closed
    │   ├── useAudio.ts             React bindings for the audio engine
    │   └── useLayout.ts            Two-page spread on desktop, single page on phones
    ├── lib/
    │   ├── paginate.ts             Automatic pagination: flows long text across pages, loses nothing
    │   ├── letters.ts              Turns the .txt letters into page content
    │   ├── inline.ts, blockHtml.ts, ornaments.ts, assets.ts
    ├── audio/
    │   ├── engine.ts               Music + sound effects, user-initiated start, graceful fallback
    │   └── synth.ts                Built-in piano music and sound effects used when no files exist
    └── styles/                     global.css, book.css, animations.css
```

---

## 4. Adding photographs

Put image files in `public/assets/images/`.

**Cover photograph.** Save your photo as `public/assets/images/cover-photo.jpg` (portrait, about 800×1000 px). Nothing else to change. Until it exists, the cover shows the placeholder artwork. The portrait is framed in an arched gold window on the cover.

**Photos inside chapters.** Reference them from `src/data/chapters.ts`:

```ts
// a full page photograph with a caption
{ type: 'image', src: '/assets/images/month-03.jpg', caption: 'Another memory together.' },

// two to four photographs on one page
{
  type: 'gallery',
  title: 'Our October',                      // optional
  photos: [
    { src: '/assets/images/oct-a.jpg', caption: 'Coffee dates' },
    { src: '/assets/images/oct-b.jpg', caption: 'Late walks' },
  ],
},

// a small photo set beside the text, inside a letter
{ type: 'photo', src: '/assets/images/us.jpg', caption: 'Us', size: 'small' }, // 'small' | 'medium' | 'wide'

// a decorative page
{ type: 'illustration', kind: 'phoenix', caption: 'Rise.' }, // 'feather' | 'phoenix' | 'stars' | 'flourish'
```

If a file is missing, the page shows an elegant "Your photograph lives here" frame that prints the path to put the file at. There are never broken-image icons.

---

## 5. Adding music and sound effects

Put these files in `public/assets/audio/` with **exactly** these names:

| File | Used for |
| --- | --- |
| `background-music.mp3` | Looping romantic music (starts when she clicks **Open Book**) |
| `page-turn.mp3` | Each page turn |
| `book-open.mp3` | The cover opening |
| `book-close.mp3` | The book closing |
| `magic-reveal.mp3` | The final surprise |

**You can ship without any of them.** If a file is missing, the book plays soft built-in piano music and gentle synthesized sound effects instead, and switches to your real file automatically as soon as it exists. Browsers block sound until the visitor interacts, so audio starts only when she clicks **Open Book**. The corner buttons give music on/off, volume, and a reduced-motion toggle. Her choices are remembered.

To give a chapter its own music, add `music: '/assets/audio/month-03.mp3'` to that chapter. It fades in when she reads that chapter and returns to the main theme afterwards.

Only use music you have the right to use.

---

## 6. Adding next month's chapter

Open `src/data/chapters.ts`. At the bottom of the `chapters` array there is a commented template under **ADD NEXT MONTH HERE**. Copy it above that comment, remove the `//` marks, and fill it in:

```ts
{
  id: 'month-03',                    // unique
  label: 'The Third Month',          // small running header on each page
  month: 3,
  date: '2026-12-24',                // shown on the chapter's first page
  // music: '/assets/audio/month-03.mp3',            // optional
  // specialMessage: 'Three months of choosing you.', // optional: its own page at the end
  pages: [
    {
      type: 'text',
      variant: 'letter',
      title: 'Another Month With You',
      content: [
        'My letter goes here...',
        'Each string is a paragraph. Long letters flow onto more pages by themselves.',
        { type: 'center', text: '*A centred line.*' },
        { type: 'divider' },
        { type: 'signature', text: '**Always,**\n*Andrii~*' },
      ],
    },
    { type: 'image', src: '/assets/images/month-03.jpg', caption: 'Another memory together.' },
  ],
},
```

Text markup in any string: `*italic*`, `**bold**`, `\n` for a line break.

For a long letter you would rather paste as plain text, copy the pattern used for the first two chapters: create `src/content/letters/month-03.txt`, import it with `?raw`, and wrap it with `letterBlocks(...)`.

Then save, commit, and push. The site rebuilds. Automatically:

- the new chapter is paginated and every page is renumbered,
- the ribbon bookmark **"Our story continues..."** moves to the new final page,
- the book closes at the new ending, followed by the surprise,
- all earlier chapters are untouched.

There are no fake future chapters. The ribbon always marks the real end of the story.

You can change the cover text, the ribbon label, and the surprise message in `src/data/config.ts`.

---

## 7. Put it on GitHub and publish it

I have not uploaded anything to your GitHub account. These are the steps to do it yourself.

**1. Create the repository.** On github.com click **New repository**. Choose a name (for example `the-wings-we-build-together`), leave it empty (no README or .gitignore), and create it. Public repositories can use GitHub Pages on a free account.

**2. Connect and push** (run inside this project folder; the repository is already initialised with a first commit):

```bash
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the URL GitHub shows you, such as `https://github.com/<you>/<repo>.git`.

**3. Turn on GitHub Pages.** In the repository go to **Settings → Pages**. Under **Build and deployment → Source**, choose **GitHub Actions**.

**4. Deploy.** The push in step 2 already triggered the workflow. Watch it under the **Actions** tab. When it is green, your site is live at:

```
https://<your-username>.github.io/<repository-name>/
```

**The sub-path is handled for you.** The workflow sets `BASE_PATH=/<repository-name>/` automatically from the repository's name, and every image and audio path in the book goes through that base, so it works at `/<repo>/` and not just at a domain root. If you use a custom domain or a `<you>.github.io` repository, no change is needed either: build with `BASE_PATH=/ npm run build`.

**5. Every month after that:**

```bash
# edit src/data/chapters.ts (and add photos / music), then:
git add .
git commit -m "Add the third month"
git push
```

About a minute later the new chapter is live at the same link.

---

## 8. Good to know

- **Reduced motion.** The sparkle button in the corner (and the system "reduce motion" setting) calms the floating, particles and flourishes while keeping everything usable.
- **Keyboard and touch.** Left/right arrow keys turn pages; on a touch screen you can swipe or tap the golden clasps.
- **Closing the book.** On the very last page the right-hand clasp becomes a "Close the book" seal. The surprise appears only after the book has fully closed. "Open the book again" returns to the cover.
- **Phones.** On narrow screens the book becomes a single page, and the text is re-flowed to fit; nothing is cut.
- **An in-browser editor** was left out on purpose: a GitHub Pages site is static, so an editor would have to write to GitHub itself, which needs a login token you would not want in a public site. Editing `chapters.ts` is the simple, safe way.
