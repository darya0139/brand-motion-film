# film.json

Length of the film: 12.8 seconds, plus 1.8 for every stop (0 to 6 stops).

| Field | What it is |
|---|---|
| `dir` | `rtl` for Kurdish and Arabic, `ltr` for the rest. Mirrors the whole layout. |
| `format` | `wide` (1920x1080) or `tall` (1080x1920) |
| `accent` | the main colour, like `#e9a23b`. Bright colours look best. |
| `background` | a very dark colour, like `#0a0a0c` |
| `brand.name` | shown on the last screen |
| `brand.tagline` | 1 to 4 words, typed out beside the logo in the first second |
| `brand.logo` | square picture in `public`, like `logo.png`. Without it, the first letter is used. |
| `brand.website` | optional, last screen |
| `brand.person` | optional: `name`, `role`, `photo`. The photo is a PNG with a transparent background, from the waist up. |
| `title` | `first` stays, and `from` changes into `to`: "The best" + "coffee" → "mornings" |
| `lines` | 1 to 3 short lines under the title |
| `button` | words on the button that gets clicked |
| `products` | 5 to 24, see below. The first five open the film. |
| `stops` | 0 to 6 products the camera visits, see below |
| `chips` | exactly 3 categories. The third stays longest. |
| `claims` | exactly 2 short sentences before the logo |

## A product

`name`, `kind` (its category) and `color` are needed. Then either `image` (a file in `public`) or `icon` (an emoji, or one or two letters).
`"fit": "contain"` shows the whole picture with space around it; without it the picture fills the square.

```json
{ "name": "Espresso", "kind": "Coffee", "color": "#8a4b22", "image": "espresso.jpg" }
```

## A stop

`product` must match a product's name exactly. `line` is one short sentence. `demo` is one of:

```json
{ "type": "chat", "ask": "one question", "answer": ["line one", "line two"] }
{ "type": "list", "points": ["up to", "three", "points"] }
{ "type": "number", "value": 4.9, "before": "", "after": " / 5", "label": "what it counts" }
{ "type": "wave" }
```

`wave` is a music player with no words, for sound and music products. Use `number` only for a number the user gave you.

Long words get smaller by themselves. If they become hard to read in the draft, shorten them.
