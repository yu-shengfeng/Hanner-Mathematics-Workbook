# G8 S1 New Work Book 6.11

**Skills used** · `pdf`, `frontend-skill` and `playwright`. The 3D activity uses Three.js.

[Complete workbook · 278 pages](reference/G8-S1-New-Work-Book-6.11.pdf) · [Collection and maintenance guide](../README.md)

Six interactive activities for a desktop browser. Move a point, try a prediction, or take a proof apart. Each activity has a quick check with a hint and an explanation.

**[Download the standalone lab](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook/raw/refs/heads/main/G8-S1-New-Work-Book-6.11/index.html)** and open the saved `index.html` in a desktop browser. If GitHub shows the source, use **Download raw file**. The lab runs offline. It needs no account or installation.

## Try a first experiment

Open **Elevation & depression**. Predict what will happen to the angle at the top of the tower as the house moves closer. Switch to **Side view** and use the distance slider. Can you make both angles 45°? The model shows how the ratio of the height difference to the horizontal distance changes.

## Workbook connections

The references below point to selected activities in *G8 S1 New Work Book 6.11*. PDF numbers count from the cover. Print numbers follow the page footers. The chapter numbers follow the source sections, so they are not consecutive. Use **View original page** to compare the active step with the original page. Choose another page in the bottom bar, click **Zoom in**, or press **Escape** to return to the quick check. The source pages preserve their original languages.

| Chapter and source | PDF | Print | What to try |
| --- | --- | --- | --- |
| [1 · §1.1.2, Example 6(a)](01-Algebraic-Expansions-and-Factorisations/Expansion/) | 96–97 | 97–98 | Split WXYZ into four rectangles. Change p in (p + 2)(p + 5) and check which terms combine. |
| [2 · §2.3, Example 16](02-Indices-and-Standard-Form/Negative-Indices/) | 169–170 | 170–171 | Cancel factors in 6³ ÷ 6⁵. Change the indices and predict where factors remain. |
| [3 · §3.1, Steps 1–4](03-Pythagoras-Theorem-and-Trigonometry/Pythagoras/) | 222–223 | 94–95 | Move five pieces into the square on the hypotenuse. Compare the areas before and after the move. |
| [3 · Review item 5](03-Pythagoras-Theorem-and-Trigonometry/Elevation/) | 13–14 | 13–14 | Rotate the house and tower, then use the side view to identify equal alternate interior angles. |
| [4 · Review items 1, 2 and 6](04-Coordinate-Geometry/Straight-Lines/) | 17–18, 21 | 17–18, 21 | Change the gradient and intercept. Find where y = x + 5 and y = 0.5x + 15 agree. |
| [6 · §6.2.2, angle sum activity](06-Triangles-Polygons-and-Congruence/Angle-Sum/) | 25–26 | 26–27 | Drag the vertices of ABC and join the three corners into one straight angle. |

The adjustable values, tower model units, challenges and feedback are original teaching aids. The sample covers these six topics only. Changing the scale of the area model preserves the relative lengths within each example.

**Reset** restores the current activity. A correct quick check marks that activity complete on this browser when local storage is available. No results leave the device.

## Topic maps

| Source | Coverage |
| --- | --- |
| [Algebra, indices and the separate fractions insert](docs/algebra.md) | PDF 2–10 and 92–221 |
| [Trigonometry and coordinate geometry](docs/trigonometry-and-coordinates.md) | PDF 11–21 and 222–264 |
| [Triangles, polygons and congruence](docs/geometry.md) | PDF 22–91 and 265 |
| [Appendices](docs/appendices.md) | PDF 266–278 |

The cover is PDF page 1. Two unrelated chapters use the number 2. Their full titles distinguish the folders. The current samples cover only the selected steps in the table above.

## Extend the offline lab

For a new independent project, use [the registration guide](../README.md#register-a-new-activity). The following steps only apply to the shared sample format. The shelf always opens the individual entry. The optional combined file is for offline use.

1. Work inside the requested folder, for example [Straight Lines](04-Coordinate-Geometry/Straight-Lines/). The default export of `lesson.js` receives `{ stage, controls, setPage }` and can return a cleanup function.
2. Its own `activity.json` contains the sample ID, title, entry, PDF positions and a `lab` object with the section, quick check, zero-based answer index, hint and explanation. Each `lab.pages` row contains the PDF position, printed page and short heading. Call `setPage(pdfPosition)` as the example changes.
3. After `npm ci` at the repository root, run `node build.mjs lines` inside this workbook to rebuild only Straight Lines. Substitute the relevant ID for another sample. Check that folder’s standalone HTML and shelf entry.
4. To refresh the combined export after merging changes, the maintainer runs `npm run build` and `npm test` at the repository root. The build discovers lab entries from their folders. No hand-written list is needed.

## Render source pages

Each standalone entry embeds the source pages specified in its own manifest. The [catalogue loader](shared/catalog.js) discovers the samples during builds. Use the PDF viewer’s one-based counter for the image filenames. The second value in each mapping is the page number printed on the paper. For example, the five-piece dissection is PDF 223 and print 95.

To refresh the two existing proof images, run the following commands inside this book’s folder with Python and PyMuPDF installed.

```sh
python3 scripts/render-pages.py reference/G8-S1-New-Work-Book-6.11.pdf 222 223
```

For a new activity, substitute its PDF positions. Inspect the page images, then run the build and tests from the repository root. The [Three.js licence](THREE-LICENSE.txt) is included in the offline file.
