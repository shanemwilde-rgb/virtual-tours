(function () {
  var galleries = document.querySelectorAll("[data-gallery]");
  if (!galleries.length) return;

  var dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Photograph");

  var panel = document.createElement("div");
  panel.className = "lightbox-panel";

  var toolbar = document.createElement("div");
  toolbar.className = "lightbox-toolbar";
  var count = document.createElement("p");
  count.className = "lightbox-count";
  var closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "lightbox-close";
  closeButton.textContent = "Close";
  toolbar.appendChild(count);
  toolbar.appendChild(closeButton);

  var figure = document.createElement("figure");
  var image = document.createElement("img");
  image.alt = "";
  var caption = document.createElement("figcaption");
  figure.appendChild(image);
  figure.appendChild(caption);

  var live = document.createElement("p");
  live.className = "visually-hidden";
  live.setAttribute("aria-live", "polite");

  var nav = document.createElement("div");
  nav.className = "lightbox-nav";
  var prevButton = document.createElement("button");
  prevButton.type = "button";
  prevButton.className = "lightbox-prev";
  prevButton.textContent = "Previous";
  var nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.className = "lightbox-next";
  nextButton.textContent = "Next";
  nav.appendChild(prevButton);
  nav.appendChild(nextButton);

  panel.appendChild(toolbar);
  panel.appendChild(figure);
  panel.appendChild(live);
  panel.appendChild(nav);
  dialog.appendChild(panel);
  document.body.appendChild(dialog);

  var items = [];
  var index = 0;
  var lastFocus = null;
  var touchStartX = null;

  function pad(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function show(nextIndex) {
    if (!items.length) return;
    index = (nextIndex + items.length) % items.length;
    var item = items[index];
    var text = item.getAttribute("data-caption") || "";
    image.src = item.getAttribute("data-full");
    image.alt = text;
    caption.textContent = text;
    count.textContent = pad(index + 1) + " / " + pad(items.length);
    live.textContent = "Photo " + (index + 1) + " of " + items.length + ". " + text;
  }

  function openAt(item) {
    var gallery = item.closest("[data-gallery]");
    items = Array.prototype.slice.call(gallery.querySelectorAll("[data-full]"));
    lastFocus = document.activeElement;
    show(items.indexOf(item));
    document.documentElement.classList.add("lightbox-open");
    if (!dialog.open) dialog.showModal();
    closeButton.focus();
  }

  galleries.forEach(function (gallery) {
    gallery.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-full]");
      if (!trigger || !gallery.contains(trigger)) return;
      event.preventDefault();
      openAt(trigger);
    });
  });

  prevButton.addEventListener("click", function () {
    show(index - 1);
  });
  nextButton.addEventListener("click", function () {
    show(index + 1);
  });
  closeButton.addEventListener("click", function () {
    dialog.close();
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", function () {
    document.documentElement.classList.remove("lightbox-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  });

  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      show(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(index - 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });

  dialog.addEventListener("touchstart", function (event) {
    if (event.target.closest("button")) {
      touchStartX = null;
      return;
    }
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  dialog.addEventListener("touchend", function (event) {
    if (touchStartX == null) return;
    var delta = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(delta) < 50) return;
    show(index + (delta < 0 ? 1 : -1));
  }, { passive: true });
})();
