# Maintaining the mathematics collection

**Bringing in existing work?** Start with [Archiving an activity](ARCHIVING.md). Check its origin, destination and delivery mode before copying anything.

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
