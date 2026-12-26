# Hanner Mathematics Lab

## Recommended skills used in this collection

Choose by what the student needs to see. These are the authoring and testing skills used on the examples. Students can open the finished work without installing them.

| Skill | When it helps | Example in this repository |
| --- | --- | --- |
| `hyperframes` | Show a calculation unfolding over time. Keep the important quantity in view as a shape changes. | [Example 12 animation source](G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/Example-12/Angle-Film/film/). A triangle shrinks about a fixed angle while 4/12 becomes 1/3. |
| `hyperframes-cli` | Check layout and contrast, preview the timeline and render an MP4. | [28-second film](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook/raw/refs/heads/main/G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/Example-12/Angle-Film/angle.mp4) at 1920 × 1080, 30 fps. |
| `frontend-skill` | Give students control over a diagram or let them compare it with the printed example. | [Straight Lines](G8-S1-New-Work-Book-6.11/04-Coordinate-Geometry/Straight-Lines/) with adjustable slope and intercept. |
| `pdf` | Match the question and diagram to the correct edition, PDF position and printed page. | [Original page for Example 12](G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/Example-12/Angle-Film/original.jpg), PDF 238, printed page 110. |
| `playwright` | Verify the actual desktop experience, including controls, navigation and source-page zoom. | [Example 12 player](G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/Example-12/Angle-Film/) with five jump points, playback speed and a page viewer. |

## Libraries and tools behind the samples

Use a rotatable model for a spatial question, a draggable diagram to test a prediction or a short film to show a calculation step by step. These examples work without installing any packages on the student's computer.

| Library or tool | Version | Where it runs | Example and source |
| --- | --- | --- | --- |
| **Three.js** (`three`) | `0.181.2` | In the browser, bundled into the offline lab | [Elevation and depression](G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/Elevation/lesson.js) lets students rotate the house and tower. It uses WebGL with an SVG fallback. |
| **GSAP** (`gsap`) | `3.15.0` | In the editable film only | The [Example 12 timeline](G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/Example-12/Angle-Film/film/index.html) synchronises the shrinking triangle with the change from 4/12 to 1/3. |
| **HyperFrames CLI** (`hyperframes`) | `0.10.17` | During film production | The [film scripts](G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/Example-12/Angle-Film/film/package.json) preview, check and render Example 12 as an MP4. |
| **esbuild** | `0.27.4` | During the offline build | The [workbook build script](G8-S1-New-Work-Book-6.11/build.mjs) bundles JavaScript for each interactive page and the combined six-activity lab. |

The other five interactive activities use browser features such as JavaScript and SVG. See the [workbook activity list](G8-S1-New-Work-Book-6.11/README.md#workbook-connections) for all seven examples. New activities can choose their own libraries and layout.

**[Play Example 12 on the local shelf](http://127.0.0.1:4173/books/g8/activity/tangent-example-12/)** · [Download MP4](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook/raw/refs/heads/main/G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/Example-12/Angle-Film/angle.mp4) · [Edit or rebuild the film](G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/Example-12/Angle-Film/README.md)

**For agents arriving from another session** · Read [AGENTS.md](AGENTS.md) first. [Archive finished work](ARCHIVING.md#2-choose-the-destination), [retrieve an editable copy](ARCHIVING.md#retrieve-an-editable-copy-in-a-later-chat) or [return an approved revision](ARCHIVING.md#return-a-revision). The [parent guide](PARENT-GUIDE.md) has example requests.

## Ask in any conversation

Describe the question, chapter or difficulty directly to the agent. You can start in another project, continue an earlier chat or open a new one. If the agent needs the location, share [this repository](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook). The [parent guide](PARENT-GUIDE.md) gives examples.

> In the G8 workbook, find the samples in Chapter 3. Show me the tower, then suggest a second way to explain the angles. Leave the existing one intact.

The agent looks up the source and existing work, then returns the relevant link or preview. The shelf is optional. A new conversation can pick up whatever is present in the checkout. A GitHub-only agent can see published versions. Private chat decisions stay in the original conversation unless shared again.

## One problem across several sessions

| Parent’s request | Agent’s responsibility | Effect on the archive |
| --- | --- | --- |
| “Archive the page we just made.” | Identify the exercise and question, save the editable project and working output, test the entry and follow the chosen delivery mode. | One folder for the approach, with a stable reference. |
| “Find the one with the blue line and improve it here.” | Locate the earlier project, check the version, extract it into the current workspace and preview the change there. | The archived version stays intact. |
| “Archive this improvement.” | Compare the original revision with the latest checkout, resolve intervening edits and return only approved changes. Record the reason and checks in the commit. | Update the same entry with recoverable history, or add another approach if both should stay visible. |

An exercise number can repeat across chapters. Match the book, chapter, section or exercise, question and part against the PDF. See [how to keep two approaches to the same question](ARCHIVING.md#one-question-multiple-approaches).

## Browse the shelf

Double-click [Open-Library.command](Open-Library.command) on a Mac or run `npm start` once from the repository root with Node.js 22 or later. Open the [local bookshelf](http://127.0.0.1:4173/) in a desktop browser. No package installation is needed to browse the checked-in library. Keep the server running while you use it.

1. Pick a book. Search a chapter title, section number, topic or PDF page. Click a chapter title to bookmark that chapter.
2. Open an activity or expand **workbook topics**. The directory shows page numbers. Open the original inside the activity for a side-by-side comparison. PDF page 1 is the cover.

**Try the two different approaches in [Chapter 3](http://127.0.0.1:4173/?book=g8#03-Pythagoras-Theorem-and-Trigonometry).** Rearrange the five pieces in Pythagoras’ theorem, then rotate the tower in Angles of elevation and depression. Use **View original page** to compare each step with the workbook.

For a self-contained copy of the six interactive activities, **[download the offline lab](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook/raw/refs/heads/main/G8-S1-New-Work-Book-6.11/index.html)** and open the saved file. The full searchable shelf runs locally. GitHub hosts the repository.

## Books

| Book | Complete source | Interactive coverage |
| --- | --- | --- |
| [G8 S1 New Work Book 6.11](G8-S1-New-Work-Book-6.11/) | [278-page PDF](G8-S1-New-Work-Book-6.11/reference/G8-S1-New-Work-Book-6.11.pdf) | Six interactive activities and one separate film across five chapters. [Open the topic maps](G8-S1-New-Work-Book-6.11/README.md#topic-maps). |
| [Cambridge IGCSE Mathematics · Core and Extended, second edition](Cambridge-IGCSE-Mathematics-Core-and-Extended-Second-Edition/) | [714-page PDF](Cambridge-IGCSE-Mathematics-Core-and-Extended-Second-Edition/reference/Cambridge-IGCSE-Mathematics-Core-and-Extended-Second-Edition.pdf) | Six units and 24 chapter folders. All reserved. |

To keep both complete books locally, download the repository ZIP and extract it. The standalone lab includes the original pages for its six activities. The complete books live separately in their own folders.

### Work created elsewhere

| What the work explains | How to file it |
| --- | --- |
| An existing example or question | Keep it under the matching chapter, next to other approaches. |
| A variation on a textbook problem | Use the same chapter. Mark it **Extension** and record the original question and the change. |
| A new problem with no textbook source | Use [Independent activities](http://127.0.0.1:4173/?book=independent) → **Originals**. |
| A source that still needs checking | Keep it in the local **Inbox** until its destination is clear. Git ignores this folder. |

An archive can contain a working snapshot with its assets or a link to a live service. A link depends on that service remaining available. The collection starts empty. Full procedures and manifest examples are in [ARCHIVING.md](ARCHIVING.md).

## How the library is organised

The root holds the shared entrance. Every book and edition has its own top-level folder. The directory inside follows that book’s units, chapters and topics. Empty folders contain a zero-byte `.gitkeep`. They reserve space for future requests.

```text
Open-Library.command           Mac launcher
server.mjs                     Read-only local server and /api/library
index.html                     Searchable book and chapter directory
find.mjs                       Agent lookup and optional Git history
take.mjs                       Extract one project or check its base revision
search.mjs                     Shared search for the shelf and lookup command
check.mjs                      Read-only catalogue and registration checks
Independent-Activities/        Originals and a local-only Inbox
<Book-title-and-edition>/
  book.json                    Edition, source PDF and ordered chapter folders
  README.md                    Edition notes and page map
  reference/<book>.pdf         Complete original
  <unit-if-present>/
    <chapter-number-and-title>/
      <topic>/                 Optional grouping by subject
        <exercise>/<question>/ Optional grouping by problem
          <approach>/          One independently managed explanation
            activity.json      Local title, PDF reference and entry point
            index.html         Example entry point
```

The shelf reads the book files on refresh. Each activity opens in its own page. It can have its own layout, teaching approach, framework, build tools and skills. A short explanation, a movie, a simulation and an app with its own server can all share a chapter. Only the source reference and the way to open it belong in the directory.

## Find work from a new session

Start with [AGENTS.md](AGENTS.md) and check the current working tree. The lookup runs with Node.js 22 from the repository root. It reads the same book and activity files as the shelf, without installing packages, starting a server or reading browser storage.

```sh
npm run --silent find -- --history "blue line"
npm run --silent find -- --book g8 --chapter 1 --question '6(a)'
npm run --silent find -- --book g8 --chapter 3
npm run --silent find -- --book g8 --page 236
npm run --silent find -- --book g8 "Tangent ratio"
npm run --silent find -- --book cambridge --chapter 15
```

Results include the book root, matching folders, known PDF references and any activity manifests and URLs. Use the repository-relative `path` with `npm run take`. The shorter `manifest` and topic folders are relative to the book root. Omit the book to search across editions. Check all matches when numbers repeat, as in the two G8 chapters numbered 2. A page lookup covers mapped ranges and chapter starts. Check the source PDF for exact exercises and unmapped pages. Inspect the actual activity and its Git history before revising it. Keep personal notes and chat logs out of this public repository.

## Register a new activity

**One folder is one independently openable piece of work.** It may explain an entire concept or just one step of one question. Use only the levels that make sense. A chapter can contain both larger projects and individual questions. Existing chapters need no edits to `book.json`, shared code or global lists when another activity arrives.

For example, two people could try different explanations of one problem in [§3.3.1](G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/). The following folders illustrate a possible future request.

```text
3.3.1-Tangent-Ratio/
  Exercise-3C/
    Question-01/
      Diagram/
        activity.json
        index.html
        sketch.js
      Walkthrough/
        activity.json
        dist/
          index.html
          assets/
```

1. Check the question against the original PDF. Record the printed reference in the explanation. Give each agent a separate project folder so changes can be reviewed, reverted or published independently.
2. Put a small `activity.json` next to that project. An example for a comparison on PDF 235 follows.

```json
{
  "title": "Compare three similar triangles",
  "pdf": "235",
  "entry": "index.html"
}
```

3. Use one-based PDF positions such as `"235"`, `"235–236"` or `"17, 18, 21"`. The entry is relative to this file. It can point to a built page such as `dist/index.html`, a video or an HTTP(S) URL for a separately running app. Keep local assets inside the entry file’s directory and use relative URLs. Document any custom build or launch commands in that project. The shelf does not execute project scripts.
4. Refresh the shelf. The server finds these files recursively within registered chapters, even below other activities. It skips hidden directories, dependencies and caches. Add an optional stable `id` unique within this book for a short URL like `/books/g8/activity/tangent-comparison/`. Otherwise the path identifies the entry. Optional numeric `order` controls sorting. Large groups fold by folder. If an entry is incomplete the shelf flags it and keeps the others available.
5. Test the entry, maths, original-page control and any applicable interactions on desktop. The local workbook link for page 235 is `/books/g8/source.pdf#page=235`. Keep files in progress unregistered until ready for preview. For a new independent project, commit its own folder. The source map describes the book and the initial samples. The live shelf tracks additions automatically.

See [AGENTS.md](AGENTS.md) for working in parallel. A parent can request a new approach without replacing an approved one. Keep the optional parent notes, learner data and review comments out of the public repository.

### The six interactive samples and the film

The [HyperFrames film](G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/Example-12/Angle-Film/) is an independent project with its own player, editable source, MP4 and original page. The six interactive samples each have an `activity.json`, source and self-contained HTML. Open [the proof](http://127.0.0.1:4173/books/g8/activity/pythagoras/) or [the tower](http://127.0.0.1:4173/books/g8/activity/elevation/) independently. The optional combined offline download is an export of these examples. Other activities can use completely different designs and tools.

The workbook’s [book.json](G8-S1-New-Work-Book-6.11/book.json) uses `topicMaps` to reuse the tables in [docs](G8-S1-New-Work-Book-6.11/docs/) for 88 searchable references, including unbuilt topics. Only the six sample projects use the optional `lab` metadata and [sample build instructions](G8-S1-New-Work-Book-6.11/README.md#extend-the-offline-lab).

## Add a book

Create a sibling directory named after the book and edition. Preserve the complete PDF under `reference/` and document its pagination. Use [the Cambridge manifest](Cambridge-IGCSE-Mathematics-Core-and-Extended-Second-Edition/book.json) as a minimal example. Give the book a unique `id`, `title`, `pages`, relative `pdf` path and ordered `chapters`. Each chapter has a relative `folder`, `title` and opening PDF `page`. Use lowercase letters, digits, hyphens or underscores for IDs. Unit folders can be part of the chapter path.

Optionally add `topics` to a chapter, with a `title`, book-relative `folder` and `pdf` range per topic. Keep IDs and paths stable for bookmarks and cross-project links. Refresh and check the new book on the shelf. Update the books table above when publishing. A new book needs no separate server or build step for the directory.

## Working locally or publishing

For a new request, establish the book, the target section, the learner’s goal and the delivery preference. When the destination is unclear, ask **“Should I keep this on your computer, make a local Git commit, or push it to GitHub? If pushing, which repository and branch?”** Use an existing explicit choice when available.

| Choice | What the maintainer does |
| --- | --- |
| Local preview | Share the local shelf link. Leave changes uncommitted. |
| Local Git | Review the file list and commit just the agreed changes. Leave the remote untouched. |
| GitHub | Verify the destination, branch and visibility. Push the agreed commit and verify the remote revision. Use a review branch if requested. |

This repository is public. Confirm permission for new books, scans and other third-party files before publishing them. Only the two named PDFs are exempt from the PDF ignore rule. Never commit student answers, personal records, access tokens or local account paths. The source books retain their original notices and languages.

## Build and check

The [round-trip test](roundtrip.test.mjs) uses isolated local Git repositories to verify retrieval, editing, re-archiving, stale-copy detection and recovery of a previous version. It never contacts GitHub. Run `npm run check` to list the discovered activities and report registration problems. Run `npm test` to check the directory and workbook. To rebuild the optional G8 offline lab, run these commands at the root with Node.js 22 and npm. Commit generated files with their sources.

```sh
npm ci
npm run build
npm test
git status --short
git diff --stat
```

The build and tests never push to GitHub. After a local commit, verify the selected remote with `git remote -v`. Publish only when requested. To undo a shared change, prefer a new revert commit so that other copies retain a consistent history.
