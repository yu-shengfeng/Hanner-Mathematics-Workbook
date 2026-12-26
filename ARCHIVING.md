# Archiving an activity

Use this guide to bring an existing explanation, simulation, video or app into [Hanner Mathematics Lab](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook). Keep its own design and tools. One independently openable version goes in one folder.

## 1. Find the right checkout

Use the owner's existing checkout when available. Otherwise clone the public repository into a new folder.

```sh
git clone https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook.git
cd Hanner-Mathematics-Workbook
git remote -v
git status --short --branch
```

Read [AGENTS.md](AGENTS.md). Confirm which output to archive and whether the owner wants **local preview**, **local Git commit** or **public push**. Reuse an explicit choice. If it is unclear, ask before publishing. Leave existing work and unrelated changes alone.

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

## 3. Copy the finished work

For a **snapshot**, copy the built output and its assets into a new folder. Leave the external project intact. Review unfamiliar scripts before running them. Local pages share the shelf’s browser storage, so only register trusted work. Keep relative links, scripts, fonts and images together beneath the entry directory. Check for missing dependencies, private data, embedded credentials, local paths, hidden files and unintended nested manifests. Exclude development caches, `.git`, `.env` and learner records.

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

Optional `provenance` is a plain English credit. Include only public-safe, verified facts. An optional stable `id` must be a unique slug within the book. Use the actual exercise label for `source`, such as `Exercise 3C, Question 1`, only after verifying it.

## 4. Verify and hand off

From the repository root, run `npm run check`, then `npm start` with Node.js 22 or later. Open the [local shelf](http://127.0.0.1:4173/). For a targeted check, use `npm run check -- path/to/your/activity`. This lists the discovered location and local URL, and returns an error if nothing is registered there. The check validates registration, page ranges and local entry files. It cannot confirm the maths, external availability or a complete set of assets.

Verify the book or independent section, chapter, title and classification. Open the entry from the shelf. Check the assets, controls, maths and any original-page links on desktop. Resolve warnings before delivery.

- **Local preview** — Report the folder, local link, classification and test results. Leave changes uncommitted.
- **Local Git** — Review `git status --short`, stage only the approved activity folder, inspect `git diff --cached --stat` and commit only that work. Report the commit ID.
- **Public push** — Confirm the remote, branch and permission to share every asset. Push only approved changes and verify the remote revision. Return its GitHub link.

Mention whether the archive is a snapshot or a live link and any network or launch requirements. Keep machine paths, private notes and student details out of the archive and commit history.
