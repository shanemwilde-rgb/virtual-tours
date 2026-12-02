(function () {
  var frame = document.getElementById("walkthrough");

  function configBase() {
    var scripts = document.getElementsByTagName("script");
    for (var i = 0; i < scripts.length; i++) {
      if (/\/config\.js(?:\?|#|$)/.test(scripts[i].src)) return scripts[i].src;
    }
    return document.baseURI;
  }

  function absoluteUrl(raw) {
    var trimmed = typeof raw === "string" ? raw.trim() : "";
    if (!trimmed) return "";
    try {
      return new URL(trimmed, configBase()).href;
    } catch (error) {
      return "";
    }
  }

  function toEmbedUrl(raw) {
    var absolute = absoluteUrl(raw);
    if (!absolute) return "";
    var url;
    try {
      url = new URL(absolute);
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

  function asFile(raw) {
    var absolute = absoluteUrl(raw);
    if (!absolute) return "";
    var url;
    try {
      url = new URL(absolute);
    } catch (error) {
      return "";
    }
    var sameHost = url.host === window.location.host;
    if (url.protocol !== "https:" && !(url.protocol === "http:" && sameHost)) return "";
    if (!/\.(mp4|m4v|webm|mov)$/i.test(url.pathname)) return "";
    return url.href;
  }

  function mimeFor(url) {
    var path = url.split("?")[0].toLowerCase();
    if (/\.webm$/.test(path)) return "video/webm";
    if (/\.mov$/.test(path)) return "video/quicktime";
    return "video/mp4";
  }

  function withAutoplay(embed) {
    var url = new URL(embed);
    url.searchParams.set("autoplay", "1");
    url.searchParams.set("playsinline", "1");
    if (url.hostname.indexOf("youtube") !== -1) url.searchParams.set("rel", "0");
    return url.href;
  }

  function chosenRaw() {
    var config = window.TOUR_CONFIG || {};
    var fileField = typeof config.videoFileUrl === "string" ? config.videoFileUrl.trim() : "";
    var embedField = typeof config.videoEmbedUrl === "string" ? config.videoEmbedUrl.trim() : "";
    return fileField || embedField;
  }

  function sectionOfFrame() {
    return (frame && frame.closest("section")) || document.getElementById("tour") || document;
  }

  function revealReady() {
    var section = sectionOfFrame();
    section.querySelectorAll("[data-video-soon]").forEach(function (node) {
      node.hidden = true;
    });
    var heading = section.querySelector("[data-video-title]");
    if (heading && heading.getAttribute("data-ready-title")) {
      heading.textContent = heading.getAttribute("data-ready-title");
    }
  }

  function showUnplayable() {
    var section = sectionOfFrame();
    var heading = section.querySelector("[data-video-title]");
    var note = section.querySelector(".video-note");
    if (heading) heading.textContent = "This tour file cannot be played here";
    if (note) {
      note.hidden = false;
      note.textContent = "Use a YouTube or Vimeo link, or an mp4, webm, or mov file.";
    }
  }

  function ensureVideo(file) {
    var video = frame.querySelector("video");
    if (video && video.getAttribute("data-src") === file) return video;
    var poster = frame.querySelector("img");
    video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.preload = "metadata";
    video.setAttribute("data-src", file);
    video.title = frame.getAttribute("data-iframe-title") || "Virtual tour";
    if (poster && poster.getAttribute("src")) video.poster = poster.getAttribute("src");
    var source = document.createElement("source");
    source.src = file;
    source.type = mimeFor(file);
    video.appendChild(source);
    frame.classList.remove("is-poster");
    frame.classList.add("is-file");
    frame.replaceChildren(video);
    revealReady();
    return video;
  }

  function ensureIframe(src) {
    var iframe = frame.querySelector("iframe");
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.title = frame.getAttribute("data-iframe-title") || "Virtual tour";
      iframe.allowFullscreen = true;
      iframe.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media; gyroscope";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      frame.classList.remove("is-poster");
      frame.classList.add("is-embed");
      frame.replaceChildren(iframe);
      revealReady();
    }
    if (iframe.src !== src) iframe.src = src;
    return iframe;
  }

  function gatePending() {
    var gate = window.TourLeadGate;
    return !!(gate && typeof gate.pending === "function" && gate.pending());
  }

  function mountInitial() {
    var raw = chosenRaw();
    if (!raw || !frame) return;
    var file = asFile(raw);
    var embed = file ? "" : toEmbedUrl(raw);
    if (!file && !embed) {
      showUnplayable();
      return;
    }
    if (gatePending()) {
      revealReady();
      return;
    }
    if (file) ensureVideo(file);
    else ensureIframe(embed);
  }

  function startTour() {
    if (gatePending()) {
      if (window.TourLeadGate && typeof window.TourLeadGate.open === "function") {
        window.TourLeadGate.open(document.activeElement);
      }
      return;
    }
    var section = document.getElementById("tour");
    if (section) {
      if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      section.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      section.classList.add("is-cued");
      if (typeof section.focus === "function") section.focus({ preventScroll: true });
    }
    if (!frame) return;
    var raw = chosenRaw();
    if (!raw) return;
    var file = asFile(raw);
    var embed = file ? "" : toEmbedUrl(raw);
    if (file) {
      var video = ensureVideo(file);
      var pending = video.play();
      if (pending && typeof pending.catch === "function") {
        pending.catch(function () {
          video.muted = true;
          var retry = video.play();
          if (retry && typeof retry.catch === "function") retry.catch(function () {});
        });
      }
      return;
    }
    if (embed) ensureIframe(withAutoplay(embed));
  }

  window.TourVideo = {
    toEmbedUrl: toEmbedUrl,
    asFile: asFile,
    start: startTour
  };

  mountInitial();

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-start-tour]");
    if (!trigger) return;
    event.preventDefault();
    startTour();
  });
})();
