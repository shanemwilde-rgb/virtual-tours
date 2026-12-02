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
  config.js                        videoEmbedUrl and virtualOpenHouseSlots
  images/                          Listing photographs
mls/1301-s-1020-e/
  index.html                       Unbranded UtahRealEstate.com tour
```

Use relative paths (`images/01-hero.jpg`, `../assets/site.css`). Do not use root-absolute paths such as `/assets/...`, because the site is published under `/virtual-tours/`.

The unbranded page reads `../../1301-s-1020-e/config.js` and the photographs in `../../1301-s-1020-e/images/`. It must not name the advisor or the brokerage, and it must not include an email address, a phone number, a website, a scheduling control, or a link back to the directory.

Do not put mortgage interest rates or monthly payment figures on any page.

## Add a walkthrough video

Edit `1301-s-1020-e/config.js` and set `videoEmbedUrl` to a YouTube or Vimeo link:

```js
videoEmbedUrl: "https://www.youtube.com/watch?v=VIDEO_ID",
```

Watch links, `youtu.be` links, YouTube embed or shorts links, `vimeo.com` links, and `player.vimeo.com` links all work. An unlisted Vimeo privacy hash is kept when it is part of the URL. Leave the string empty until the film is ready. An empty value shows a still of the great room. Saving a link replaces that still with the player on both the branded page and the unbranded page.

`virtualOpenHouseSlots` is the preferred-time list on the branded scheduling panel. The unbranded page ignores it. Add or rename entries in that array to change the choices.

## Add a listing

1. Create `your-address/index.html`, `your-address/config.js`, and `your-address/images/`.
2. Create `mls/your-address/index.html`. Point its scripts and images at `../../your-address/` with relative paths. Do not copy advisor, brokerage, email, phone, or scheduling markup into anything under `mls/`.
3. Add one card to the list in `index.html`. Point it at `./your-address/`.

## Publish

In the repository settings, set GitHub Pages to deploy from the `main` branch and the `/ (root)` folder.
