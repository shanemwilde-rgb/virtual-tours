(function () {
  var frame = document.getElementById("walkthrough");
  var DWELL = 5000;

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

  function chosenMedia() {
    var raw = chosenRaw();
    if (!raw) return { raw: "", file: "", embed: "" };
    var file = asFile(raw);
    return { raw: raw, file: file, embed: file ? "" : toEmbedUrl(raw) };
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
    frame.classList.remove("is-poster", "is-slideshow", "is-locked");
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
      frame.classList.remove("is-poster", "is-slideshow", "is-locked");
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

  function gallerySlides() {
    var nodes = document.querySelectorAll("[data-gallery] [data-full]");
    var slides = [];
    for (var i = 0; i < nodes.length; i++) {
      var src = nodes[i].getAttribute("data-full");
      if (!src) continue;
      slides.push({
        src: src,
        caption: nodes[i].getAttribute("data-caption") || ""
      });
    }
    return slides;
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function ensureSlideshowCue() {
    if (!frame || chosenRaw() || frame.querySelector("[data-start-tour]")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "tour-lock";
    button.setAttribute("data-start-tour", "");
    var mark = document.createElement("span");
    mark.className = "tour-lock-mark";
    mark.setAttribute("aria-hidden", "true");
    var label = document.createElement("span");
    label.className = "tour-lock-label";
    label.textContent = "Virtual Tour";
    button.appendChild(mark);
    button.appendChild(label);
    frame.classList.add("is-locked");
    frame.appendChild(button);
  }

  function markSlideshowAvailable() {
    if (!gallerySlides().length) return;
    var section = sectionOfFrame();
    var note = section.querySelector(".video-note");
    var status = section.querySelector(".video-status");
    if (note) {
      note.hidden = false;
      note.textContent = "The virtual tour plays these photographs full screen and advances on its own. A film replaces them here when one is added.";
    }
    if (status) {
      status.hidden = false;
      status.textContent = "Photo walkthrough";
    }
    if (frame) frame.classList.add("is-slideshow");
    ensureSlideshowCue();
  }

  var showDialog = null;
  var showSlides = [];
  var showIndex = 0;
  var showTimer = 0;
  var showPlaying = false;
  var showLastFocus = null;
  var showTouchX = null;
  var showBuilt = false;
  var showCount = null;
  var showImage = null;
  var showCaption = null;
  var showLive = null;
  var showPause = null;
  var showProgress = null;

  function pad(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function clearShowTimer() {
    if (showTimer) window.clearTimeout(showTimer);
    showTimer = 0;
  }

  function restartProgress() {
    if (!showProgress) return;
    showProgress.style.animation = "none";
    void showProgress.offsetWidth;
    showProgress.style.animation = "";
  }

  function setPlaying(next) {
    showPlaying = next && showSlides.length > 1;
    if (showDialog) showDialog.classList.toggle("is-playing", showPlaying);
    if (showPause) {
      showPause.textContent = showPlaying ? "Pause" : "Play";
      showPause.setAttribute("aria-pressed", showPlaying ? "true" : "false");
    }
    if (showPlaying) queueAdvance();
    else clearShowTimer();
  }

  function queueAdvance() {
    clearShowTimer();
    if (!showPlaying || !showDialog || !showDialog.open) return;
    restartProgress();
    showTimer = window.setTimeout(function () {
      renderSlide(showIndex + 1);
    }, DWELL);
  }

  function renderSlide(nextIndex) {
    if (!showSlides.length || !showImage) return;
    showIndex = (nextIndex + showSlides.length) % showSlides.length;
    var slide = showSlides[showIndex];
    showImage.src = slide.src;
    showImage.alt = slide.caption;
    showCaption.textContent = slide.caption;
    showCount.textContent = pad(showIndex + 1) + " / " + pad(showSlides.length);
    showLive.textContent = "Photo " + (showIndex + 1) + " of " + showSlides.length + ". " + slide.caption;
    var ahead = new Image();
    ahead.src = showSlides[(showIndex + 1) % showSlides.length].src;
    if (showPlaying) queueAdvance();
  }

  function buildShow() {
    if (showBuilt) return;
    showBuilt = true;
    showDialog = document.createElement("dialog");
    showDialog.className = "walkthrough-show";
    showDialog.setAttribute("aria-label", "Virtual tour");
    showDialog.style.setProperty("--walk-ms", DWELL + "ms");

    var progress = document.createElement("div");
    progress.className = "walkthrough-progress";
    progress.setAttribute("aria-hidden", "true");
    showProgress = document.createElement("span");
    progress.appendChild(showProgress);

    var top = document.createElement("div");
    top.className = "walkthrough-top";
    showCount = document.createElement("p");
    showCount.className = "walkthrough-count";
    var actions = document.createElement("div");
    actions.className = "walkthrough-actions";
    var prev = document.createElement("button");
    prev.type = "button";
    prev.textContent = "Previous";
    showPause = document.createElement("button");
    showPause.type = "button";
    showPause.textContent = "Pause";
    var next = document.createElement("button");
    next.type = "button";
    next.textContent = "Next";
    var closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "walkthrough-close";
    closeButton.textContent = "Close";
    actions.appendChild(prev);
    actions.appendChild(showPause);
    actions.appendChild(next);
    actions.appendChild(closeButton);
    top.appendChild(showCount);
    top.appendChild(actions);

    var photo = document.createElement("div");
    photo.className = "walkthrough-photo";
    showImage = document.createElement("img");
    showImage.alt = "";
    var captionWrap = document.createElement("div");
    captionWrap.className = "walkthrough-caption";
    showCaption = document.createElement("p");
    captionWrap.appendChild(showCaption);
    photo.appendChild(showImage);
    photo.appendChild(captionWrap);

    showLive = document.createElement("p");
    showLive.className = "visually-hidden";
    showLive.setAttribute("aria-live", "polite");

    showDialog.appendChild(progress);
    showDialog.appendChild(photo);
    showDialog.appendChild(top);
    showDialog.appendChild(showLive);
    document.body.appendChild(showDialog);

    prev.addEventListener("click", function () {
      renderSlide(showIndex - 1);
    });
    next.addEventListener("click", function () {
      renderSlide(showIndex + 1);
    });
    showPause.addEventListener("click", function () {
      setPlaying(!showPlaying);
    });
    closeButton.addEventListener("click", function () {
      showDialog.close();
    });
    showDialog.addEventListener("click", function (event) {
      if (event.target === showDialog) showDialog.close();
    });
    showDialog.addEventListener("close", function () {
      clearShowTimer();
      showPlaying = false;
      showDialog.classList.remove("is-playing");
      document.documentElement.classList.remove("walkthrough-open");
      ensureSlideshowCue();
      var focusTarget = showLastFocus;
      showLastFocus = null;
      if (focusTarget && typeof focusTarget.focus === "function") focusTarget.focus();
    });
    showDialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        renderSlide(showIndex + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderSlide(showIndex - 1);
      } else if (event.key === " " && event.target.tagName !== "BUTTON") {
        event.preventDefault();
        setPlaying(!showPlaying);
      }
    });
    showDialog.addEventListener("touchstart", function (event) {
      if (event.target.closest("button")) {
        showTouchX = null;
        return;
      }
      showTouchX = event.changedTouches[0].clientX;
    }, { passive: true });
    showDialog.addEventListener("touchend", function (event) {
      if (showTouchX == null) return;
      var delta = event.changedTouches[0].clientX - showTouchX;
      showTouchX = null;
      if (Math.abs(delta) < 50) return;
      renderSlide(showIndex + (delta < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (!showDialog || !showDialog.open) return;
      if (document.hidden) clearShowTimer();
      else if (showPlaying) queueAdvance();
    });
  }

  function focusForReturn() {
    var active = document.activeElement;
    if (!active || (active.closest && active.closest("dialog"))) {
      return document.querySelector("[data-start-tour]") || document.getElementById("tour");
    }
    return active;
  }

  function openSlideshow() {
    showSlides = gallerySlides();
    if (!showSlides.length) return;
    buildShow();
    showLastFocus = focusForReturn();
    showIndex = 0;
    var auto = !prefersReducedMotion() && showSlides.length > 1;
    showPlaying = false;
    showDialog.classList.remove("is-playing");
    renderSlide(0);
    document.documentElement.classList.add("walkthrough-open");
    window.setTimeout(function () {
      if (!showDialog || showDialog.open) return;
      showDialog.showModal();
      var closeButton = showDialog.querySelector(".walkthrough-close");
      if (closeButton) closeButton.focus();
      setPlaying(auto);
    }, 0);
  }

  function mountInitial() {
    if (!frame) return;
    var chosen = chosenMedia();
    if (!chosen.raw) {
      markSlideshowAvailable();
      return;
    }
    if (!chosen.file && !chosen.embed) {
      showUnplayable();
      return;
    }
    if (gatePending()) {
      revealReady();
      return;
    }
    if (chosen.file) ensureVideo(chosen.file);
    else ensureIframe(chosen.embed);
  }

  function cueSection() {
    var section = document.getElementById("tour");
    if (!section) return;
    if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
    var reduce = prefersReducedMotion();
    section.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    section.classList.add("is-cued");
    if (typeof section.focus === "function") section.focus({ preventScroll: true });
  }

  function startTour() {
    if (gatePending()) {
      if (window.TourLeadGate && typeof window.TourLeadGate.open === "function") {
        window.TourLeadGate.open(document.activeElement);
      }
      return;
    }
    cueSection();
    if (!frame) {
      if (!chosenRaw()) openSlideshow();
      return;
    }
    var chosen = chosenMedia();
    if (chosen.file) {
      var video = ensureVideo(chosen.file);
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
    if (chosen.embed) {
      ensureIframe(withAutoplay(chosen.embed));
      return;
    }
    if (!chosen.raw) openSlideshow();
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

  if (frame) {
    frame.addEventListener("click", function (event) {
      if (!frame.classList.contains("is-slideshow")) return;
      if (event.target.closest("button, a, video, iframe")) return;
      startTour();
    });
  }
})();
