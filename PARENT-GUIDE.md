# A parent’s guide to the maths shelf

Choose **one chapter or part of a chapter per conversation**. The six G8 activities are samples. A topic marked **Reserved** in a [workbook map](G8-S1-New-Work-Book-6.11/README.md#topic-maps) is a place for future work. You decide what to add next.

## 1. Plan one activity

On a Mac, double-click [Open-Library.command](Open-Library.command). You can also ask the assistant to start the shelf or run `npm start` from the repository root. Open [the local shelf](http://127.0.0.1:4173/) in a desktop browser. Choose a book and chapter. Click the chapter title to bookmark it. Search for a PDF page such as **236** or expand **workbook topics**. Click **Plan activity** beside the chapter or a specific topic. Choosing a topic fills in the section and page range. Edit the request, click **Copy request** and paste it into the conversation. You can also ask in your own words.

The planner keeps **one draft and status per chapter or topic** in this browser. Save a copy before replacing a draft or clearing browser data. The planner works locally and sends nothing to chat or GitHub. Update the status as you go.

**Draft → Preview → Changes requested → Approved → Delivered**

Skip **Changes requested** if the first preview works. Changing a status only records your decision. It does not publish the activity.

Give the book and edition, chapter or section, and one thing the student finds difficult. Include an exercise number or page if you know it. Ask for a short animation, a diagram to manipulate, or a recommendation. You can copy this request and change the details.

> Use G8 S1 New Work Book 6.11, Chapter 3, §3.3.1, PDF page 235 (printed page 107). The student thinks a larger triangle always gives a larger tangent. Check the three triangles in the book. Suggest one small activity before building anything.

Ask for the section title, PDF position counted from the cover, printed page and example to be checked against the book. If you request a whole chapter, choose one difficult example for the first preview.

## 2. Try one small sample

> Build just the 60° comparison. Let me resize the triangle and watch opposite ÷ adjacent. Start with the book’s measurements. Keep this preview local only.

Open the activity from the shelf. Use the original page link to compare the diagrams. In the six samples it is called **View original page**. Ask the student to predict a result before moving anything.

Give feedback on what happened and what should change.

> The student watched the changing lengths but missed the ratio. Keep the ratio visible and highlight the matching sides. Show me the revised preview before moving on.

## 3. Check the result together

- [ ] The title, section, page and example match the book.
- [ ] Printed values are easy to restore. Extra examples are clearly labelled.
- [ ] The diagram and calculation agree when the controls move.
- [ ] For activities with questions, reset works and answers get useful feedback.
- [ ] The student can explain the key idea in their own words.

## 4. Choose how to save the approved version

| Say this | What happens |
| --- | --- |
| “Local only.” | Changes stay on this computer without a Git commit. |
| “Make a local Git commit.” | Save a checkpoint on this computer and report its commit ID. |
| “Push the approved change to GitHub.” | Name the repository and branch. Ask for the verified revision link. |

This repository is public. Keep names, scores, student work and personal screenshots private. Check permission before sharing new book pages.

Keep the book, section and approved commit ID for next time. To go back, ask to preview the earlier checkpoint first. For a published change, request a revert commit that preserves history.

> Continue from the approved tangent activity. Keep it unchanged. Check Exercise 3C in the same section and propose one follow-up question. Local preview only.

## Bring in finished work

Send the following request to the agent that made the activity. Include the files or a link it can access. You can ask for any layout or method.

> Archive the finished activity in [Hanner Mathematics Workbook](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook). Follow [the archive guide](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook/blob/main/ARCHIVING.md). Keep the original project intact. Save a working copy with its assets. Verify any source question, label changes to it, and keep alternative explanations separate. If the source is uncertain, use the local Inbox. Show me the shelf link and checks before making a commit. Local preview only.

If the work is entirely your own, say that it belongs in **Independent activities → Originals**. For a live website you can request a link instead of a snapshot. Say whether the agent should leave the work on this computer, commit it locally or push it to the public repository.
