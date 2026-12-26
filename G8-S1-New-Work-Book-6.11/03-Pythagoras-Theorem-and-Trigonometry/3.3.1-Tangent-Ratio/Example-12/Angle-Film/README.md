# Find angle a with inverse tangent

[Open the film and workbook viewer](http://127.0.0.1:4173/books/g8/activity/tangent-example-12/) · [MP4](angle.mp4) · [Source page](original.jpg)

**G8 S1 New Work Book 6.11 · Chapter 3 · §3.3.1 · Example 12 · PDF 238 · printed page 110.** The workbook places angle *a* on the right, opposite the vertical leg of length 4. The adjacent leg is 12. The extra scale demonstration is a visual explanation of this example.

Open the local `index.html` with its neighbouring files or use the shelf link. The student player needs no installation. This 28-second silent film uses on-screen text. Use the step list to replay a calculation at a slower speed. **View original page** shows the printed example alongside the film.

| Start | What to notice |
| --- | --- |
| 0 s | Locate the right angle and the side opposite *a*. |
| 6 s | Watch 4 move into the numerator and 12 into the denominator. |
| 12 s | The vertex stays fixed. Dividing both lengths by 4 preserves the angle and changes 4/12 to 1/3. |
| 18 s | Use inverse tangent in degree mode to recover the angle from the ratio. |
| 23 s | The hundredths digit in 18.434948… is 3. To one decimal place, *a* ≈ 18.4°. |

## Edit the animation

The editable project is in [film](film/). Its single drawing uses a 1920 × 1080 coordinate system with 72 pixels per unit. Both triangles share the vertex (1072, 700). Their legs measure 864 × 288 and 216 × 72 pixels. The [animation source](film/index.html) uses GSAP for the timeline. The [film scripts](film/package.json) pin the HyperFrames CLI version for preview, checks and rendering. The player only needs the rendered MP4, poster and source image.

Use Node.js 22 or later and FFmpeg. From this folder run the following commands. The first build needs npm registry access.

```sh
cd film
npm ci
npm run check
npm run render
cd ..
ffmpeg -y -loglevel error -ss 2.8 -i angle.mp4 -frames:v 1 -q:v 2 poster.jpg
```

Use `npm run dev` inside `film/` to open HyperFrames Studio for editing. Update the five jump times in the student page if the timing changes. Verify the original-page control and test the assembled player before returning a revision. Keep this independent film outside the six-activity offline bundle.
