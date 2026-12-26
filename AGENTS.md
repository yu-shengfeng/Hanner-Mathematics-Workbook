# Maintaining the mathematics collection

**Bringing in existing work?** Start with [Archiving an activity](ARCHIVING.md). Check its origin, destination and delivery mode before copying anything.

## Pick up a request in any chat

Accept ordinary conversation in a new, ongoing or external chat. The parent never needs to browse the shelf, run a command or reconstruct earlier messages. Use available context and ask only about unresolved choices.

1. Locate the owner's checkout of [Hanner Mathematics Workbook](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook). Check `git remote -v` and `git status --short --branch` for the destination and unsaved work. A remote checkout cannot reveal another computer's local changes.
2. Match the book and edition in `book.json`. Use the topic maps and original PDF to distinguish printed pages from PDF positions. From the repository root, search with `npm run find -- --book g8 --page 236` or `npm run find -- --book g8 "Tangent ratio"`. Neither search needs a server.
3. Read matching `activity.json` files and inspect the actual entries. Use `git log -n 5 --oneline -- <topic-folder>` and the local diff to identify revisions. Preserve unrelated changes and distinguish updates from alternative designs. Ask about private decisions only if they affect this task.

## Work and delivery

- Keep one top-level folder per book and edition. Never mix page numbers or chapter numbering across books.
- Confirm the requested scope from the conversation. A reserved folder is an intentional gap. Only implement topics the user asks for.
- Use English for authored files, interface text and commits. Preserve the original source documents and their pagination.
- Design for desktop browsers. For book activities, include a conspicuous original-page control and map steps to the source. Make any illustrative values distinct from printed values.
- Give each agent a separate folder beneath the relevant chapter or independent collection. Work only in your assigned folder. A question, subtopic or whole concept can have several independent designs. Give each design its own folder, assets, tools and teaching approach.
- The shelf discovers local `activity.json` files. Use the [placement table](ARCHIVING.md#2-choose-the-destination) for book activities, extensions, originals and unverified work. Individual activities need no edits to `book.json`, central indexes, maps or shared files. Run `npm run check` before handoff.
- Run `npm start` from the repository root. Preview the chapter at `http://127.0.0.1:4173/?book=<book-id>#<chapter-folder>` and follow the activity link. Check the direct route for local entries at `/books/<book-id>/activity/<activity-id>/`, original pages, calculations and desktop controls.
- The six offline lab samples use a `lab` key in `activity.json`. When editing one, run `node build.mjs <id>` from the workbook folder and preserve offline use. Leave the combined offline export to the integrator.
- Respect the requested delivery mode. If unspecified for a new task, ask whether the user wants a local preview, local commit or GitHub push before publishing. Reuse a decision already given for that task.
- Keep private learner data and local machine paths out of version control. Verify permission before including additional source books in a public push.
