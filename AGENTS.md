# Maintaining the mathematics collection

Create and preview in your own workspace. Archive or re-archive only when requested. See [Archiving and retrieving work](ARCHIVING.md).

## Pick up a request in any chat

Accept ordinary conversation in a new, ongoing or external chat. The parent never needs to browse the shelf, run a command or reconstruct earlier messages. Use available context and ask only about unresolved choices.

1. Locate [the collection](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook). Check `git remote -v` and `git status --short --branch`. A fresh clone sees only published revisions. Check the edition in `book.json`, topic maps and original PDF.
2. Search from the root without starting the shelf. Try `npm run --silent find -- --history "blue line"`, `npm run --silent find -- --book g8 --page 236` or `npm run --silent find -- --book g8 --chapter 1 --question '6(a)'`. Inspect matching entries, local changes and commits.
3. For revisions, use the matching manifest's `path` with `npm run take -- <path-to-activity.json> <new-external-directory> [--ref <commit>]`. Edit and preview the committed copy there. Keep `origin.json` outside the archive. On request, [compare revisions and return only the selected work](ARCHIVING.md#return-a-revision).
4. Before returning changes, [check the base](ARCHIVING.md#return-a-revision) with `npm run take -- --check <external-directory>`. Compare with the current destination and resolve any conflict. A request to try an improvement leaves the archive unchanged until the user requests a return.

## Work and delivery

- Keep one top-level folder per book and edition. Never mix page numbers or chapter numbering across books.
- Confirm the requested scope from the conversation. A reserved folder is an intentional gap. Only implement topics the user asks for.
- Use English for authored files, interface text and commits. Preserve the original source documents and their pagination.
- Design for desktop browsers. For book activities, include a conspicuous original-page control and map steps to the source. Make any illustrative values distinct from printed values.
- Keep each agent’s work separate. Archive only the requested designs, including editable sources, assets, build instructions and the deliverable when available. For example, use `<book>/<chapter>/<topic>/Exercise-3C/Question-01/Approach-A/activity.json` and a sibling `Approach-B/activity.json`. Group by verified `source` and `question` when useful. Never guess numbers or pre-create question trees.
- The shelf discovers local `activity.json` files. Use the [placement table](ARCHIVING.md#2-choose-the-destination) for book activities, extensions, originals and unverified work. Individual activities need no edits to `book.json`, central indexes, maps or shared files. Run `npm run check` before handoff.
- To verify an archive, run `npm start` from the repository root. Preview the chapter at `http://127.0.0.1:4173/?book=<book-id>#<chapter-folder>` and follow the activity link. Check the direct route for local entries at `/books/<book-id>/activity/<activity-id>/`, original pages, calculations and desktop controls.
- The six offline lab samples use a `lab` key in `activity.json`. When editing one, run `node build.mjs <id>` from the workbook folder and preserve offline use. Leave the combined offline export to the integrator.
- Respect the requested delivery mode. If unspecified for a new task, ask whether the user wants a local preview, local commit or GitHub push before publishing. Reuse a decision already given for that task.
- For approved commits, [record the scope, reason, change, base revision and checks](ARCHIVING.md#commit-and-handoff). Report the result and whether it is local, committed or pushed.
- Keep private learner data and local machine paths out of version control. Verify permission before including additional source books in a public push.
