# Hanner Mathematics Lab

Six interactive activities for a desktop browser. Move a point, try a prediction, or take a proof apart. Each activity has a quick check with a hint and an explanation.

**[Download the standalone lab](https://github.com/yu-shengfeng/Hanner-Mathematics-Workbook/raw/refs/heads/main/index.html)** and open the saved `index.html` in a desktop browser. If GitHub shows the source, use **Download raw file**. The lab runs offline. It needs no account or installation.

## Try a first experiment

Open **Elevation & depression**. Predict what will happen to the angle at the top of the tower as the house moves closer. Switch to **Side view** and use the distance slider. Can you make both angles 45°? The model shows how the ratio of the height difference to the horizontal distance changes.

## Workbook connections

The references below point to selected activities in *G8 S1 New Work Book 6.11*. PDF numbers count from the cover. Print numbers follow the page footers. The chapter numbers follow the source sections, so they are not consecutive. The original PDF and page images are not included.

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

## Development

Each topic folder contains a source module and an entry page. The shared catalogue holds page references and quick checks. The build packages the modules, styles and Three.js into the root HTML file.

Use Node.js 22 and npm to rebuild from source.

```sh
npm ci
npm run build
npm test
```

Commit the rebuilt HTML with source changes. The tower scene uses [Three.js](THREE-LICENSE.txt) with an SVG fallback when WebGL is unavailable.
