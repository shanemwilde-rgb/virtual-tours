(function () {
  var root = document.documentElement;
  var slug = (root.getAttribute("data-listing-slug") || "listing").trim() || "listing";
  var storageKey = "vt-tour-unlocked:" + slug;
  var memoryUnlocked = false;
  var dialog = document.getElementById("lead-gate");
  var form = document.getElementById("lead-gate-form");
  var nameInput = document.getElementById("lead-name");
  var emailInput = document.getElementById("lead-email");
  var lastFocus = null;
  var skipRestore = false;
  var submitting = false;

  function config() {
    return window.TOUR_CONFIG || {};
  }

  function gateEnabled() {
    return root.hasAttribute("data-lead-gate") && config().leadGateEnabled === true;
  }

  function storedUnlock() {
    try {
      return window.localStorage.getItem(storageKey) === "1";
    } catch (error) {
      return false;
    }
  }

  function pending() {
    return gateEnabled() && !memoryUnlocked && !storedUnlock();
  }

  function persistUnlock() {
    memoryUnlocked = true;
    try {
      window.localStorage.setItem(storageKey, "1");
    } catch (error) {}
  }

  function syncLock() {
    var stage = document.getElementById("walkthrough");
    if (!stage) return;
    var lock = stage.querySelector(".tour-lock");
    if (pending()) {
      stage.classList.add("is-locked");
      return;
    }
    stage.classList.remove("is-locked");
    if (lock) lock.remove();
  }

  function markTriggers() {
    var locked = pending();
    var triggers = document.querySelectorAll("[data-start-tour]");
    for (var i = 0; i < triggers.length; i++) {
      if (locked) {
        triggers[i].setAttribute("aria-haspopup", "dialog");
        triggers[i].setAttribute("aria-controls", "lead-gate");
      } else {
        triggers[i].removeAttribute("aria-haspopup");
        triggers[i].removeAttribute("aria-controls");
      }
    }
  }

  function setError(input, message) {
    if (!input) return;
    var error = document.getElementById(input.id + "-error");
    if (!error) return;
    if (message) {
      error.textContent = message;
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", error.id);
    } else {
      error.textContent = "";
      error.hidden = true;
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }
  }

  function clearErrors() {
    setError(nameInput, "");
    setError(emailInput, "");
  }

  function validEmail(value) {
    return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function openGate(trigger) {
    if (!pending() || !dialog || dialog.open) return;
    lastFocus = trigger && typeof trigger.focus === "function" ? trigger : document.activeElement;
    clearErrors();
    submitting = false;
    dialog.showModal();
    root.classList.add("lead-gate-open");
    if (nameInput) nameInput.focus();
  }

  function listingShort() {
    var shortName = (root.getAttribute("data-listing-short") || "").trim();
    if (shortName) return shortName;
    var listing = (root.getAttribute("data-listing") || "").split(",")[0].trim();
    return listing || "this home";
  }

  function notificationEmail() {
    var address = typeof config().leadNotificationEmail === "string" ? config().leadNotificationEmail.trim() : "";
    if (!validEmail(address)) return "";
    return address;
  }

  function webhookUrl() {
    var raw = typeof config().leadWebhookUrl === "string" ? config().leadWebhookUrl.trim() : "";
    if (!raw) return "";
    try {
      var url = new URL(raw);
      if (url.protocol === "https:" || url.protocol === "http:") return url.href;
    } catch (error) {}
    return "";
  }

  function sendLead(payload) {
    var body = {
      name: payload.name,
      email: payload.email,
      listing: payload.listing,
      mlsNumber: payload.mlsNumber,
      pageUrl: payload.pageUrl,
      submittedAt: payload.submittedAt
    };
    var url = webhookUrl();
    if (!url) {
      var address = notificationEmail();
      if (!address) return;
      url = "https://formsubmit.co/ajax/" + encodeURIComponent(address);
      body._subject = "New Virtual Tour Viewer — " + listingShort();
      body._captcha = "false";
      body._template = "table";
    }
    try {
      var result = window.fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(body),
        keepalive: true
      });
      if (result && typeof result.catch === "function") result.catch(function () {});
    } catch (error) {}
  }

  function readName() {
    return nameInput ? nameInput.value.replace(/[\r\n]+/g, " ").trim() : "";
  }

  function readEmail() {
    return emailInput ? emailInput.value.trim() : "";
  }

  function onSubmit(event) {
    event.preventDefault();
    if (submitting || !pending()) return;
    var name = readName();
    var email = readEmail();
    var nameMessage = name ? "" : "Enter your full name.";
    var emailMessage = "";
    if (!email) emailMessage = "Enter your email address.";
    else if (!validEmail(email)) emailMessage = "Enter a valid email address.";
    setError(nameInput, nameMessage);
    setError(emailInput, emailMessage);
    if (nameMessage || emailMessage) {
      var invalid = nameMessage ? nameInput : emailInput;
      if (invalid) invalid.focus();
      return;
    }
    submitting = true;
    var payload = {
      name: name,
      email: email,
      listing: (root.getAttribute("data-listing") || "").trim(),
      mlsNumber: (root.getAttribute("data-mls") || "").trim(),
      pageUrl: window.location.href,
      submittedAt: new Date().toISOString()
    };
    persistUnlock();
    markTriggers();
    syncLock();
    skipRestore = true;
    if (dialog && dialog.open) dialog.close();
    if (window.TourVideo && typeof window.TourVideo.start === "function") {
      try {
        window.TourVideo.start();
      } catch (error) {}
    }
    sendLead(payload);
  }

  window.TourLeadGate = {
    pending: pending,
    open: openGate
  };

  syncLock();
  markTriggers();

  if (dialog) {
    dialog.addEventListener("close", function () {
      root.classList.remove("lead-gate-open");
      var focusTarget = lastFocus;
      lastFocus = null;
      if (!skipRestore && focusTarget && typeof focusTarget.focus === "function") {
        focusTarget.focus();
      }
      skipRestore = false;
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
      else if (event.target.closest && event.target.closest("[data-lead-close]")) dialog.close();
    });

    dialog.addEventListener("keydown", function (event) {
      if (event.key !== "Tab" || !dialog.open) return;
      var nodes = dialog.querySelectorAll("button, input, a[href], select, textarea");
      var items = [];
      for (var i = 0; i < nodes.length; i++) {
        if (!nodes[i].disabled) items.push(nodes[i]);
      }
      if (!items.length) {
        event.preventDefault();
        return;
      }
      var first = items[0];
      var last = items[items.length - 1];
      var active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  if (form) form.addEventListener("submit", onSubmit);

  if (nameInput) {
    nameInput.addEventListener("input", function () {
      if (nameInput.getAttribute("aria-invalid") !== "true") return;
      setError(nameInput, readName() ? "" : "Enter your full name.");
    });
  }

  if (emailInput) {
    emailInput.addEventListener("input", function () {
      if (emailInput.getAttribute("aria-invalid") !== "true") return;
      var email = readEmail();
      if (!email) setError(emailInput, "Enter your email address.");
      else if (!validEmail(email)) setError(emailInput, "Enter a valid email address.");
      else setError(emailInput, "");
    });
  }

  document.addEventListener("click", function (event) {
    if (!pending()) return;
    var trigger = event.target.closest ? event.target.closest("[data-start-tour]") : null;
    if (!trigger || (dialog && dialog.contains(trigger))) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    openGate(trigger);
  }, true);
})();
