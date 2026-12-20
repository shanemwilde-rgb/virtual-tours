# Virtual walkthroughs

Static tour pages for Shane Wilde, Engel & Völkers Park City. GitHub Pages serves this repository from the `main` branch at the site root:

[https://shanemwilde-rgb.github.io/virtual-tours/](https://shanemwilde-rgb.github.io/virtual-tours/)

There is no build step. The pages are HTML, CSS, and vanilla JavaScript. `.nojekyll` tells GitHub Pages to publish the files as they are.

## Listings

Each branded page is the public tour (social posts, flyers, QR codes). Each page under `mls/` is the unbranded UtahRealEstate.com tour. QR files point at the branded URL.

| Listing | Branded | Unbranded MLS | QR |
| --- | --- | --- | --- |
| 1301 S 1020 E, Salem (LHI 11) | [branded](https://shanemwilde-rgb.github.io/virtual-tours/1301-s-1020-e/) | [MLS](https://shanemwilde-rgb.github.io/virtual-tours/mls/1301-s-1020-e/) | `qr/1301-s-1020-e.png`, `qr/1301-s-1020-e.svg` |
| 1298 S 1090 E, Salem (LHI 12) | [branded](https://shanemwilde-rgb.github.io/virtual-tours/1298-s-1090-e/) | [MLS](https://shanemwilde-rgb.github.io/virtual-tours/mls/1298-s-1090-e/) | `qr/1298-s-1090-e.png`, `qr/1298-s-1090-e.svg` |
| 11105 N Wrangler Cir, Hideout | [branded](https://shanemwilde-rgb.github.io/virtual-tours/11105-n-wrangler-cir/) | [MLS](https://shanemwilde-rgb.github.io/virtual-tours/mls/11105-n-wrangler-cir/) | `qr/11105-n-wrangler-cir.png`, `qr/11105-n-wrangler-cir.svg` |
| 1292 S 1220 E, Salem (LHI 32) | [branded](https://shanemwilde-rgb.github.io/virtual-tours/1292-s-1220-e/) | [MLS](https://shanemwilde-rgb.github.io/virtual-tours/mls/1292-s-1220-e/) | `qr/1292-s-1220-e.png`, `qr/1292-s-1220-e.svg` |
| 773 S Greenway Dr, Springville | [branded](https://shanemwilde-rgb.github.io/virtual-tours/773-s-greenway-dr/) | [MLS](https://shanemwilde-rgb.github.io/virtual-tours/mls/773-s-greenway-dr/) | `qr/773-s-greenway-dr.png`, `qr/773-s-greenway-dr.svg` |
| 871 W 2100 S, West Haven (commercial land) | [branded](https://shanemwilde-rgb.github.io/virtual-tours/871-w-2100-s/) | [MLS](https://shanemwilde-rgb.github.io/virtual-tours/mls/871-w-2100-s/) | `qr/871-w-2100-s.png`, `qr/871-w-2100-s.svg` |
| 573 N Richland Valley St, Garden City | [branded](https://shanemwilde-rgb.github.io/virtual-tours/573-n-richland-valley-st/) | [MLS](https://shanemwilde-rgb.github.io/virtual-tours/mls/573-n-richland-valley-st/) | `qr/573-n-richland-valley-st.png`, `qr/573-n-richland-valley-st.svg` |

## Folder structure

```
index.html                         Directory of active tours
assets/                            Shared styles, gallery, video, scheduling, and the lead gate
qr/                                Print QR codes for each branded page
scripts/generate-qr.py             Regenerates qr/<slug>.png and qr/<slug>.svg
1301-s-1020-e/
  index.html                       Branded tour for social posts, QR codes, and direct links
  config.js                        Video URLs, scheduling times, and the branded lead gate
  images/                          Listing photographs
mls/1301-s-1020-e/
  index.html                       Unbranded UtahRealEstate.com tour
```

The same shape is repeated for every slug in the table above.

Use relative paths (`images/01-hero.jpg`, `../assets/site.css`). Do not use root-absolute paths such as `/assets/...`, because the site is published under `/virtual-tours/`.

The unbranded page reads `../../<slug>/config.js` and the photographs in `../../<slug>/images/`. It must not name the advisor or the brokerage, and it must not include an email address, a phone number, a website, a scheduling control, or a link back to the directory.

Do not put mortgage interest rates or monthly payment figures on any page.

## Add a walkthrough video

The hero button on both tour pages is **Virtual Tour**. It asks for a name and email on the branded page, then starts the tour. The unbranded page starts immediately.

Edit `<slug>/config.js`. Use one of these:

```js
videoEmbedUrl: "https://www.youtube.com/watch?v=VIDEO_ID",
videoFileUrl: "",
```

```js
videoEmbedUrl: "",
videoFileUrl: "videos/walkthrough.mp4",
```

`videoFileUrl` is resolved relative to `config.js`, so the same path works on the branded page and the unbranded page. Put the file in `<slug>/videos/`. A direct `.mp4`, `.m4v`, `.webm`, or `.mov` address in `videoEmbedUrl` also plays as a file. YouTube and Vimeo links belong in `videoEmbedUrl`: watch, `youtu.be`, embed, shorts, `vimeo.com`, and `player.vimeo.com` links all work, including an unlisted Vimeo privacy hash. If both fields are set, `videoFileUrl` wins.

Leave both fields empty when there is no film. **Virtual Tour** then opens a full-screen photo walkthrough of the gallery photographs. It advances on its own and shows each caption. Arrow keys, on-screen Previous and Next, and a swipe move between photographs. Pause holds the current photograph. A film added later takes priority over that slideshow on both the branded page and the unbranded page. The lead gate still runs before the tour on the branded page.

`11105-n-wrangler-cir/config.js` is the one listing with a film today:

```js
videoEmbedUrl: "https://www.youtube.com/embed/ViRSZr7-LTg?autoplay=1&rel=0",
videoFileUrl: "",
```

`virtualOpenHouseSlots` is the preferred-time list on the branded scheduling panel, lower on that page. The unbranded page ignores it. Add or rename entries in that array to change the choices.

## Branded lead gate

The branded page asks for a full name and email before the walkthrough plays. The unbranded page under `mls/` does not: it has no gate, and clicking **Virtual Tour** there still starts the tour.

`leadGateEnabled`, `leadNotificationEmail`, and `leadWebhookUrl` live in each listing's `config.js`.

- Leave `leadWebhookUrl` empty. The page then POSTs the lead to [FormSubmit](https://formsubmit.co) for `leadNotificationEmail` (`shane.wilde@engelvoelkers.com`). No API key is stored in the page. The first time FormSubmit sees that address, it sends a confirmation email; notifications start after that confirmation.
- Paste a GoHighLevel Inbound Webhook URL into `leadWebhookUrl` to send the same lead (`name`, `email`, `listing`, `mlsNumber`, `pageUrl`, `submittedAt`) straight into GoHighLevel. A Zapier Catch Hook URL works the same way. When the webhook is set, the FormSubmit email is not used.
- After a visitor submits, the browser stores an unlock flag for that listing slug. A later visit on the same browser opens the tour directly.
- Set `leadGateEnabled` to `false` to turn the gate off on the branded page.

The webhook address is visible in the page source, the same way any inbound webhook used from a browser is.

## QR codes

`scripts/generate-qr.py` writes one PNG and one SVG per branded page into `qr/`. Each code uses error correction H, black modules on a white background, and a quiet zone. The PNG is at least 1,200 pixels on a side, for flyers.

```sh
python3 -m pip install segno
python3 scripts/generate-qr.py
```

The script reads every top-level folder that contains `config.js` and encodes `https://shanemwilde-rgb.github.io/virtual-tours/<slug>/`.

## Add a listing

1. Create `your-address/index.html`, `your-address/config.js`, and `your-address/images/`. Copy an existing listing and replace the copy with that property's facts. Leave beds, baths, living area, and year built off the page when the property does not have them.
2. Create `mls/your-address/index.html`. Point its scripts and images at `../../your-address/` with relative paths. Do not copy advisor, brokerage, email, phone, or scheduling markup into anything under `mls/`.
3. Add one card to the list in `index.html`. Point it at `./your-address/`.
4. Run `python3 scripts/generate-qr.py` and commit the new files in `qr/`.

## Publish

In the repository settings, set GitHub Pages to deploy from the `main` branch and the `/ (root)` folder.
