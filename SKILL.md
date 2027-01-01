---
name: brand-motion-film
description: Makes a 13 to 24 second motion-graphics promo film for a shop, brand or service. The logo lands and opens into a product page, the camera flies over a 3D wall of products, stops at chosen products with a small animated demo each, and ends on the logo. With click, pop and whoosh sounds made in code, no music. Use when the user says "make a promo film for my brand", "brand-motion-film", "motion graphics for my products", "ڤیدیۆی مۆشن بۆ براندەکەم دروست بکە", "بەو سکیلە دروستی بکە", or gives a logo and products and wants an advert. Works for Kurdish (Sorani), Arabic and left-to-right languages, wide 16:9 or tall 9:16.
---

# Brand motion film

Logo and products in, one finished 60 fps MP4 out. The user only talks; you do every step. Answer in the user's language.

`SKILL` below means the folder this file is in. Use `python` or `python3`, whichever exists.

## 1. Check the tools once

Run `python SKILL/scripts/make.py check`. It lists what is missing. Ask before installing anything, then install it:

- Node.js 18+, Python 3.10+, ffmpeg
- `pip install numpy scipy`

## 2. Ask only what you cannot find out

Ask in one short message, and offer to choose for them:

- The brand name, a short slogan, the logo file, and the website.
- 5 to 24 products: name and kind. Pictures are optional; without one, the tile is drawn from a colour and an emoji.
- Which 2 to 4 products the camera should stop at, and the one thing to say about each.
- Wide (YouTube, computer) or tall (Reels, TikTok), and the main colour.
- Optional: a cut-out PNG photo of the owner for the middle of the film.

## 3. Write film.json

1. `python SKILL/scripts/make.py new <job folder>` creates the job with a full example.
2. Put the logo and pictures in the job's `public` folder.
3. Fill in `film.json`. Every field is in `references/film-json.md`.

Keep words few: nobody reads a sentence in one second. Never invent a price, number, rating or promise. Use only what the user gave you.

Show the user all the words as a short list and get a yes before the long render. Ask them to read Kurdish or Arabic spelling themselves.

## 4. Build

1. `python SKILL/scripts/make.py build <job folder> --draft` gives a small, fast version without motion blur, in `out/draft.mp4`.
2. Look at `out/draft-sheet.jpg` yourself (two pictures per second). Check: words inside the frame, no wrong word, right logo, every product picture clear.
3. To see one moment in full size: `python SKILL/scripts/make.py look <job folder> 2.9 6.5`.
4. Fix, then build without `--draft`. This takes longer, so run it in the background. Finished pieces are kept: after a power cut, run the same command again.
5. Look at `out/film-sheet.jpg`, then send `out/film.mp4`. Say what you checked, and that you cannot hear the sound yourself.

Run one build at a time; two together can fill the memory.

## 5. Change by talking

The first version is never the last. The user says the second and the change ("at second 8 show another product", "green instead of gold", "make it tall too"). Edit `film.json` and build again. For a change of movement or timing, edit `src/Film.tsx` or `src/Stops.tsx` in the job folder, not in the skill. If you change a time there, change it in `scripts/sound.py` too, or the sounds slip.

## Rules

- Show only products the user really sells, and use other companies' logos only as far as the user may.
- Get permission from any person whose photo is used.
- No music unless the user gives a track they may use.
- Remotion is free for individuals and small teams. Larger companies need a licence from remotion.dev.
