# Archiving an activity

Use this guide to bring an existing explanation, simulation, video or app into [Hanner Mathematics Lab](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook). Create and preview in any workspace. Archive only when the owner asks. Keep each design independently openable.

## What to establish in conversation

The parent can simply point to the work and ask to archive it. Infer the rest from the files, the conversation and the repository. Clarify only a decision that remains unresolved.

| Decision | What the agent checks |
| --- | --- |
| Which work? | Identify the actual project files or link, the finished entry and any local dependencies. |
| Which question? | Verify the edition, exercise, question and part. If two records still fit, show the matching titles and pages for selection. |
| Which action? | Distinguish a fresh archive, an external preview, a replacement and a separate explanation. Preserve the original when the intended update is unclear. |
| Which destination? | Follow the requested local, local Git or public GitHub delivery. Taking a copy does not authorise a return or publication. |

## 1. Find the right checkout

Use the owner's existing checkout when available. Otherwise clone the public repository into a new folder.

```sh
git clone https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook.git
cd Hanner-Mathematics-Workbook
git remote -v
git status --short --branch
```

Read [AGENTS.md](AGENTS.md). Confirm which output to archive and whether the owner wants **local preview**, **local Git commit** or **public push**. Reuse an explicit choice. If it is unclear, ask before publishing. Leave existing work and unrelated changes alone.

### Retrieve an editable copy in a later chat

Search from the repository root. A remembered detail or a question number can narrow the results.

```sh
npm run --silent find -- --history "blue line"
npm run --silent find -- --book g8 --chapter 1 --question '6(a)'
```

Review the matching activity, Git status and commits. Use the result’s repository-relative `path` in `npm run take -- <path-to-activity.json> <new-external-directory> [--ref <commit>]`. This example copies Straight Lines to a new sibling directory.

```sh
npm run take -- G8-S1-New-Work-Book-6.11/04-Coordinate-Geometry/Straight-Lines/activity.json ../lines-preview
```

Edit and preview **in the new directory**. The export retains repository-relative paths and a local `origin.json` receipt. For the six lab samples it includes the shared build setup and required images. For the example above, run `npm ci` in the export root, then `node build.mjs lines` in its `G8-S1-New-Work-Book-6.11` folder. Open the rebuilt activity there.

Only committed files are extracted. If newer edits exist only locally, compare them in the owner’s checkout and copy the intended changes separately. A URL or rendered file alone may lack editable sources. Explain the limitation and ask for the original project or offer a separate recreation.

## 2. Choose the destination

Check the book title, edition, chapter and exercise against the actual PDF and the book's `book.json`. Count PDF positions from the cover as page 1. A similar topic alone cannot establish a source.

| Relationship to the source | Place the folder under | Fields in addition to `title` and `entry` |
| --- | --- | --- |
| Explains the verified example or question | Existing book chapter, optionally its topic or question | `pdf` as a string. The default kind is `direct`. |
| Adapts a verified example, e.g. new measurements | Same chapter as the source | `pdf`, `kind: "extension"`, `source` identifying the example, optional `note` describing the change |
| Confirmed original work independent of a book | `Independent-Activities/Originals/<name>/` | `kind: "original"`. Omit `pdf` and `source`. |
| Unknown origin or unverified book placement | `Independent-Activities/Inbox/<name>/` | `kind: "unclassified"`. Omit `pdf` and `source`. |

The **Inbox** appears on the local shelf and is ignored by Git. Never force-add it. Once the owner confirms the classification, transfer the activity to the verified destination, update its metadata, check the result and resolve the old local copy with the owner.

Search the shelf and existing `activity.json` files for the title, entry URL, exercise and ID. Reuse an identical archive. For an agreed update, review the differences and preserve the existing folder and ID. Put a different design in a new sibling folder with its own title and ID. If the intent is ambiguous, ask before replacing anything.

### One question, multiple approaches

Use the book’s headings to group independent approaches to one problem.

```text
<book>/<chapter>/<topic>/Exercise-3C/Question-01/
  Approach-A/activity.json
  Approach-B/activity.json
```

Give each approach its own `title`, `entry` and verified `pdf`. Group alternatives with matching optional `source` and `question`, such as `"source": "Exercise 3C", "question": "Question 1"`. Keep the full identifier, including parts such as `"Example 6(a)"`. Never infer question numbers or create unused folders in bulk.

## 3. Copy the finished work

For a **snapshot**, preserve editable sources, assets, dependency manifests, lockfiles, local build and launch instructions, and the finished output when available. Copy them into a separate project folder. Leave the external project intact. Review unfamiliar scripts before running them. Local pages share the shelf’s browser storage, so only register trusted work. Keep relative links, scripts, fonts and images together beneath the entry directory. Check for missing dependencies, private data, embedded credentials, local paths, hidden files and unintended nested manifests. Exclude development caches, `.git`, `.env` and learner records.

For a **live link**, use a stable public HTTPS URL as `entry`. The shelf opens the remote version, which can change or disappear. A link saves no copy. Avoid private or signed URLs.

For a book activity, keep a conspicuous link to its actual source page in the activity. If the original app cannot be edited, a small local introduction page can link to the app and the original separately. For example, `/books/g8/source.pdf#page=238` opens PDF 238 from the shelf. Preserve the original project layout.

Add `activity.json` manually after checking the files. The shelf discovers it on refresh. There is no need to change central lists or rebuild the sample lab.

### Examples

For a direct activity, create a new folder such as `Compare-Sides/` under [G8 Chapter 3, §3.3.1](G8-S1-New-Work-Book-6.11/03-Pythagoras-Theorem-and-Trigonometry/3.3.1-Tangent-Ratio/). Put the following file beside its `index.html`.

```json
{"title":"Compare three 60° triangles","entry":"index.html","pdf":"235"}
```

For an extension of Example 12 in the same section, use a separate folder.

```json
{
  "title": "Explore the angle as the height changes",
  "entry": "dist/index.html",
  "kind": "extension",
  "pdf": "238",
  "source": "Section 3.3.1, Example 12",
  "note": "The printed height is 4. A slider lets the learner vary it while the base stays at 12."
}
```

For an independent original in `Independent-Activities/Originals/Pattern-Studio/`, use a manifest like this.

```json
{"title":"Pattern studio","entry":"index.html","kind":"original"}
```

For an unverified video in `Independent-Activities/Inbox/Angle-Clip/`, keep the metadata neutral.

```json
{"title":"Angle demonstration","entry":"angles.mp4","kind":"unclassified"}
```

Optional `provenance` is a plain English credit. Include only public-safe, verified facts. An optional stable `id` must be a unique slug within the book. Verify the exercise and question against the original page.

### Return a revision

1. Wait for a request to return the result. For a shared branch, fetch the latest remote state and compare it with the destination checkout. Use an up-to-date working tree without discarding local work.
2. From that checkout, run `npm run take -- --check ../lines-preview` with the actual external directory. This compares the original revision in `origin.json` with the current local activity folder. It checks committed and pending edits. It cannot detect changes on an unfetched remote.
3. If the check fails, inspect the original, the current project and the proposed revision. Reconcile changes in a fresh copy or keep a separate approach. Never force a push or overwrite intervening edits. With no receipt, find the original by its source and inspect the differences manually.
4. Review the proposed files and apply only the intended changes to the selected activity. Exclude `origin.json`, dependencies and shared build scaffolding. If the original has no Git checkpoint, keep a separate copy before replacing it. Rebuild with the destination’s current tools and verify the result. Keep the existing ID and path for a revision, or create a sibling folder and unique ID for a second approach.

## 4. Verify and hand off

From the repository root, run `npm run check`, then `npm start` with Node.js 22 or later. Open the [local shelf](http://127.0.0.1:4173/). For a targeted check, use `npm run check -- path/to/your/activity`. This lists the discovered location and local URL, and returns an error if nothing is registered there. The check validates registration, page ranges and local entry files. It cannot confirm the maths, external availability or a complete set of assets.

Verify the book or independent section, chapter, title and classification. Open the entry from the shelf. Check the assets, controls, maths and any original-page links on desktop. Resolve warnings before delivery.

- **Local preview** — Report the folder, local link, classification and test results. Leave changes uncommitted.
- **Local Git** — Review `git status --short`, stage only the approved activity folder, inspect `git diff --cached --stat` and commit only that work. Report the commit ID.
- **Public push** — Confirm the remote, branch and permission to share every asset. Push only approved changes and verify the remote revision. Return its GitHub link.

Mention whether the archive is a snapshot or a live link and any network or launch requirements. Keep machine paths, private notes and student details out of the archive and commit history.

### Commit and handoff

For an authorised commit, review the staged files and use a message like this. Substitute the actual base revision and checks performed. For new work with no parent activity, say so.

```text
G8 Ch 4 · Straight lines · Keep the intercept visible

The line obscured the intercept at steep gradients. The label now
sits beside the axis and a marker identifies the intercept.

Activity: G8-S1-New-Work-Book-6.11/04-Coordinate-Geometry/Straight-Lines
Source: G8 S1 New Work Book 6.11, Chapter 4, review item 2, PDF 18
Action: Revision
Base: abc1234
Tested: npm run check, desktop slider, reset and PDF page 18
```

For a single problem, include the exact exercise, question and part in the source reference. Keep unrelated work in separate commits. A later agent can read the rationale with `git log -n 5 --format=%B -- <activity-folder>`.

Report the activity path and preview link, what changed, the checks and any gaps. State **local only**, **committed locally** with the commit ID, or **pushed** with the verified branch and revision link. If delivery failed, give the last completed step and blocker. Omit private names and learner details.
