# Hanner Mathematics Lab

**Skills used** · `pdf` for source pages and pagination, `frontend-skill` for the desktop layout, and `playwright` for browser checks. The 3D scene uses Three.js. The other activities use SVG and JavaScript. The standalone file needs no plugins.

**[Download the six interactive samples](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook/raw/refs/heads/main/G8-S1-New-Work-Book-6.11/index.html)** and open the saved HTML file in a desktop browser. For a first experiment, open **Pythagoras’ theorem**, choose **Try puzzle**, then **View original page**. Move the five pieces while comparing them with the drawing on printed page 95.

## Books

| Book | Complete source | Interactive coverage |
| --- | --- | --- |
| [G8 S1 New Work Book 6.11](G8-S1-New-Work-Book-6.11/) | [278-page PDF](G8-S1-New-Work-Book-6.11/reference/G8-S1-New-Work-Book-6.11.pdf) | Six samples across five chapters. [Open the topic maps](G8-S1-New-Work-Book-6.11/README.md#topic-maps). |
| [Cambridge IGCSE Mathematics · Core and Extended, second edition](Cambridge-IGCSE-Mathematics-Core-and-Extended-Second-Edition/) | [714-page PDF](Cambridge-IGCSE-Mathematics-Core-and-Extended-Second-Edition/reference/Cambridge-IGCSE-Mathematics-Core-and-Extended-Second-Edition.pdf) | Six units and 24 chapter folders. All reserved. |

To keep both complete books locally, download the repository ZIP and extract it. The standalone lab includes the original pages for its six activities. The complete books live separately in their own folders.

## Where things go

Each top-level content directory is one book and edition. Chapter numbers only have meaning inside that book. Follow the printed unit and chapter hierarchy where it exists.

```text
<Book-title-and-edition>/
  README.md                     Scope, source edition and page map
  reference/
    <book-title>.pdf            Complete original book
    pages/<PDF-number>.jpg      Reference pages for active lessons
  <unit-if-present>/
    <chapter-number-and-title>/
      <topic>/
        .gitkeep                Empty reservation
        OR
        lesson.js               Interactive source
        index.html              Generated shortcut
  docs/                         Topic maps and page notes
  shared/                       Catalogue, navigation, page viewer and styles
  scripts/                      Source page rendering tools
  tests/                        Checks for the book
  build.mjs                     Offline build for this book
  index.html                    Generated desktop lab for this book
```

A reference-only book needs just its PDF, map and reserved chapters. Git tracks empty folders through a zero-byte `.gitkeep`. Only entries in the book’s catalogue appear in the student interface. Keep any work in progress outside the catalogue until it is ready to review.

## Add one activity

1. Choose the book, edition, source pages and one question the learner should be able to answer. Find the reserved folder in its map. For example, the tangent ratio belongs in [3.3.1-Tangent-Ratio](G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/).
2. Implement `lesson.js` in that folder and remove its placeholder. Use [an existing lesson](G8-S1-New-Work-Book-6.11/04-Coordinate-Geometry/Straight-Lines/lesson.js) as a guide. The default export receives `{ stage, controls, setPage }` and can return a cleanup function. Keep the diagram, controls and feedback in English. Prefer a prediction and a visible consequence over copying a static illustration.
3. Add an entry to the book’s [catalogue](G8-S1-New-Work-Book-6.11/shared/catalog.js). Keep the ID stable and unique. Set the folder relative to the book. Include the source section, a question, answer options, a zero-based correct answer, a useful hint and the explanation.
4. List source pages as `[PDF position, printed page, short heading]` in `pages`. The first page opens by default. Call `setPage(pdfPosition)` when a step changes the reference. Use the [page rendering instructions](G8-S1-New-Work-Book-6.11/README.md#render-source-pages). Check the displayed page against the original before sharing.
5. Update the topic map, build, test and inspect the desktop lab offline. Check the original page button, formulae, reset, wrong answer, correct answer and keyboard controls. Commit the generated HTML alongside its sources. Do not hand-edit the generated files.

## Add another book

Create a sibling folder named for the book and edition. Record its title, source PDF, page numbering and actual chapter headings in its README. Reserve the requested sections and add the book to the table above. Keep separate editions in separate folders, since a page reference may no longer identify the same exercise. Before adding its first activity, set up that book’s catalogue and build entry, adapt the shortcut depth for any unit folders, and register the book in the root npm scripts. The current build targets the G8 workbook only.

## Working locally or publishing

For a new request, establish the book, the target section, the learner’s goal and the delivery preference. When the destination is unclear, ask **“Should I keep this on your computer, make a local Git commit, or push it to GitHub? If pushing, which repository and branch?”** Use an existing explicit choice when available.

| Choice | What the maintainer does |
| --- | --- |
| Local preview | Build and share the local HTML path. Leave changes uncommitted. |
| Local Git | Review the file list and commit just the agreed changes. Leave the remote untouched. |
| GitHub | Verify the destination, branch and visibility. Push the agreed commit and verify the remote revision. Use a review branch if requested. |

This repository is public. Confirm permission for new books, scans and other third-party files before publishing them. Only the two named PDFs are exempt from the PDF ignore rule. Never commit student answers, personal records, access tokens or local account paths. The source books retain their original notices and languages.

## Build and check

With Node.js 22 and npm, run these commands from the repository root.

```sh
npm ci
npm run build
npm test
git status --short
git diff --stat
```

The build and tests never push to GitHub. After a local commit, verify the selected remote with `git remote -v`. Publish only when requested. To undo a shared change, prefer a new revert commit so that other copies retain a consistent history.
