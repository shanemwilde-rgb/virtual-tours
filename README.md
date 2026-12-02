# Virtual walkthroughs

Static tour pages for Shane Wilde, Engel & Völkers Park City. GitHub Pages serves this repository from the `main` branch at the site root:

[https://shanemwilde-rgb.github.io/virtual-tours/](https://shanemwilde-rgb.github.io/virtual-tours/)

There is no build step. The pages are HTML, CSS, and vanilla JavaScript. `.nojekyll` tells GitHub Pages to publish the files as they are.

The first listing is **1301 S 1020 E, Salem, UT 84653** (LHI 11).

## Folder structure

```
index.html                         Directory of active tours
assets/                            Shared styles, gallery, video, and scheduling scripts
1301-s-1020-e/
  index.html                       Branded tour for social posts, QR codes, and direct links
  config.js                        Video URLs, scheduling times, and the branded lead gate
  images/                          Listing photographs
mls/1301-s-1020-e/
  index.html                       Unbranded UtahRealEstate.com tour
```

Use relative paths (`images/01-hero.jpg`, `../assets/site.css`). Do not use root-absolute paths such as `/assets/...`, because the site is published under `/virtual-tours/`.

The unbranded page reads `../../1301-s-1020-e/config.js` and the photographs in `../../1301-s-1020-e/images/`. It must not name the advisor or the brokerage, and it must not include an email address, a phone number, a website, a scheduling control, or a link back to the directory.

Do not put mortgage interest rates or monthly payment figures on any page.

## Add a walkthrough video

The hero button on both tour pages is **Virtual Tour**. It scrolls to the theater under the hero and starts playback. Until a film is set, that same button opens the theater, which stays labeled for the on-demand tour.

Edit `1301-s-1020-e/config.js`. Use one of these:

```js
videoEmbedUrl: "https://www.youtube.com/watch?v=VIDEO_ID",
videoFileUrl: "",
```

```js
videoEmbedUrl: "",
videoFileUrl: "videos/walkthrough.mp4",
```

`videoFileUrl` is resolved relative to `config.js`, so the same path works on the branded page and the unbranded page. Put the file in `1301-s-1020-e/videos/`. A direct `.mp4`, `.m4v`, `.webm`, or `.mov` address in `videoEmbedUrl` also plays as a file. YouTube and Vimeo links belong in `videoEmbedUrl`: watch, `youtu.be`, embed, shorts, `vimeo.com`, and `player.vimeo.com` links all work, including an unlisted Vimeo privacy hash. If both fields are set, `videoFileUrl` wins. Leave both empty until the film is ready.

`virtualOpenHouseSlots` is the preferred-time list on the branded scheduling panel, lower on that page. The unbranded page ignores it. Add or rename entries in that array to change the choices.

## Branded lead gate

The branded page asks for a full name and email before the walkthrough plays. The unbranded page under `mls/` does not: it has no gate, and clicking **Virtual Tour** there still scrolls to the theater and plays.

`leadGateEnabled`, `leadNotificationEmail`, and `leadWebhookUrl` are in `1301-s-1020-e/config.js`.

- Leave `leadWebhookUrl` empty. The page then POSTs the lead to [FormSubmit](https://formsubmit.co) for `leadNotificationEmail` (`shane.wilde@engelvoelkers.com` by default). No API key is stored in the page. The first time FormSubmit sees that address, it sends a confirmation email; notifications start after that confirmation.
- Paste a GoHighLevel Inbound Webhook URL into `leadWebhookUrl` to send the same lead (`name`, `email`, `listing`, `mlsNumber`, `pageUrl`, `submittedAt`) straight into GoHighLevel. A Zapier Catch Hook URL works the same way. When the webhook is set, the FormSubmit email is not used.
- After a visitor submits, the browser stores an unlock flag for that listing slug. A later visit on the same browser opens the tour directly.
- Set `leadGateEnabled` to `false` to turn the gate off on the branded page.

The webhook address is visible in the page source, the same way any inbound webhook used from a browser is.

## Add a listing

1. Create `your-address/index.html`, `your-address/config.js`, and `your-address/images/`.
2. Create `mls/your-address/index.html`. Point its scripts and images at `../../your-address/` with relative paths. Do not copy advisor, brokerage, email, phone, or scheduling markup into anything under `mls/`.
3. Add one card to the list in `index.html`. Point it at `./your-address/`.

## Publish

In the repository settings, set GitHub Pages to deploy from the `main` branch and the `/ (root)` folder.
