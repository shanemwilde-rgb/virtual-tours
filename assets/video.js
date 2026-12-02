(function () {
  var frame = document.getElementById("walkthrough");
  if (!frame) return;

  function toEmbedUrl(raw) {
    if (typeof raw !== "string") return "";
    var trimmed = raw.trim();
    if (!trimmed) return "";
    var url;
    try {
      url = new URL(trimmed);
    } catch (error) {
      return "";
    }
    if (url.protocol !== "https:") return "";
    var host = url.hostname.toLowerCase().replace(/^www\./, "");
    var parts = url.pathname.split("/").filter(Boolean);

    if (host === "youtu.be" && isYouTubeId(parts[0])) {
      return "https://www.youtube-nocookie.com/embed/" + parts[0];
    }

    if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch" && isYouTubeId(url.searchParams.get("v"))) {
        return "https://www.youtube-nocookie.com/embed/" + url.searchParams.get("v");
      }
      if ((parts[0] === "embed" || parts[0] === "shorts") && isYouTubeId(parts[1])) {
        return "https://www.youtube-nocookie.com/embed/" + parts[1];
      }
      return "";
    }

    if (host === "vimeo.com" && isVimeoId(parts[0])) {
      return vimeoEmbed(parts[0], parts[1]);
    }

    if (host === "player.vimeo.com" && parts[0] === "video" && isVimeoId(parts[1])) {
      return vimeoEmbed(parts[1], url.searchParams.get("h"));
    }

    return "";
  }

  function isYouTubeId(value) {
    return typeof value === "string" && /^[A-Za-z0-9_-]{6,20}$/.test(value);
  }

  function isVimeoId(value) {
    return typeof value === "string" && /^\d{6,12}$/.test(value);
  }

  function vimeoEmbed(id, hash) {
    var embed = "https://player.vimeo.com/video/" + id;
    if (typeof hash === "string" && /^[A-Za-z0-9]+$/.test(hash)) {
      embed += "?h=" + hash;
    }
    return embed;
  }

  window.TourVideo = { toEmbedUrl: toEmbedUrl };

  var config = window.TOUR_CONFIG || {};
  var raw = typeof config.videoEmbedUrl === "string" ? config.videoEmbedUrl.trim() : "";
  if (!raw) return;

  var section = frame.closest("section") || document;
  var heading = section.querySelector("[data-video-title]");
  var embed = toEmbedUrl(raw);

  if (!embed) {
    if (heading) heading.textContent = "Video link needs a YouTube or Vimeo address";
    var note = section.querySelector(".video-note");
    if (note) note.textContent = "This video address cannot be played here.";
    return;
  }

  var iframe = document.createElement("iframe");
  iframe.src = embed;
  iframe.title = frame.getAttribute("data-iframe-title") || "Video walkthrough";
  iframe.allowFullscreen = true;
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.loading = "lazy";
  frame.classList.remove("is-poster");
  frame.classList.add("is-embed");
  frame.replaceChildren(iframe);

  section.querySelectorAll("[data-video-soon]").forEach(function (node) {
    node.hidden = true;
  });
  if (heading && heading.getAttribute("data-ready-title")) {
    heading.textContent = heading.getAttribute("data-ready-title");
  }
})();
