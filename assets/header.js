(function () {
  var header = document.querySelector(".site-header[data-overlay]");
  if (!header) return;
  var hero = document.querySelector(".hero");

  function update() {
    var limit = 32;
    if (hero) limit = Math.max(32, hero.offsetHeight - header.offsetHeight);
    header.classList.toggle("is-stuck", window.scrollY >= limit);
  }

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
})();
