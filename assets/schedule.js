(function () {
  var root = document.getElementById("schedule");
  if (!root) return;

  var email = (root.getAttribute("data-email") || "").trim();
  if (!email || email.indexOf("@") === -1) return;

  var address = root.getAttribute("data-address") || "this home";
  var greeting = (root.getAttribute("data-greeting") || "").trim();
  var page = (root.getAttribute("data-page") || "").trim();
  var slots = cleanSlots(window.TOUR_CONFIG && window.TOUR_CONFIG.virtualOpenHouseSlots);

  var help = document.createElement("p");
  help.className = "schedule-help";
  help.textContent = slots.length
    ? "Choose a preferred time. The note below is prepared in your browser and is sent only if you email it."
    : "The note below is prepared in your browser and is sent only if you email it.";

  var fieldset = document.createElement("fieldset");
  fieldset.className = "slots";
  var legend = document.createElement("legend");
  legend.textContent = "Preferred time";
  fieldset.appendChild(legend);
  var grid = document.createElement("div");
  grid.className = "slot-grid";

  slots.forEach(function (slot, slotIndex) {
    var label = document.createElement("label");
    label.className = "slot";
    var input = document.createElement("input");
    input.type = "radio";
    input.name = "preferred-time";
    input.value = slot.id;
    input.dataset.index = String(slotIndex);
    var name = document.createElement("span");
    name.className = "slot-label";
    name.textContent = slot.label;
    label.appendChild(input);
    label.appendChild(name);
    if (slot.detail) {
      var detail = document.createElement("span");
      detail.className = "slot-detail";
      detail.textContent = slot.detail;
      label.appendChild(detail);
    }
    var flag = document.createElement("span");
    flag.className = "slot-flag";
    flag.textContent = "Selected";
    label.appendChild(flag);
    grid.appendChild(label);
  });
  fieldset.appendChild(grid);

  var nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.maxLength = 80;
  nameInput.autocomplete = "name";
  nameInput.spellcheck = false;

  var noteInput = document.createElement("textarea");
  noteInput.rows = 3;
  noteInput.maxLength = 500;

  var preview = document.createElement("pre");
  preview.className = "note-preview";
  preview.tabIndex = 0;

  var openButton = document.createElement("button");
  openButton.type = "button";
  openButton.className = "btn btn-primary";
  openButton.textContent = "Open in email";

  var copyButton = document.createElement("button");
  copyButton.type = "button";
  copyButton.className = "btn btn-ghost";
  copyButton.textContent = "Copy request";

  var actions = document.createElement("div");
  actions.className = "schedule-actions";
  actions.appendChild(openButton);
  actions.appendChild(copyButton);

  var status = document.createElement("p");
  status.className = "schedule-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  var direct = document.createElement("p");
  direct.className = "schedule-direct";
  direct.appendChild(document.createTextNode("Prefer to write your own note? Email "));
  var directLink = document.createElement("a");
  directLink.href = "mailto:" + email;
  directLink.textContent = email;
  direct.appendChild(directLink);
  direct.appendChild(document.createTextNode("."));

  root.appendChild(help);
  if (slots.length) root.appendChild(fieldset);
  root.appendChild(field("Your name", "Optional", nameInput));
  root.appendChild(field("Note", "Optional", noteInput));
  root.appendChild(preview);
  root.appendChild(actions);
  root.appendChild(status);
  root.appendChild(direct);

  nameInput.addEventListener("input", refresh);
  noteInput.addEventListener("input", refresh);
  fieldset.addEventListener("change", refresh);
  openButton.addEventListener("click", openEmail);
  copyButton.addEventListener("click", copyRequest);
  refresh();

  function field(labelText, hintText, control) {
    var label = document.createElement("label");
    label.className = "field";
    var title = document.createElement("span");
    title.appendChild(document.createTextNode(labelText + " "));
    var hint = document.createElement("span");
    hint.className = "hint";
    hint.textContent = hintText;
    title.appendChild(hint);
    label.appendChild(title);
    label.appendChild(control);
    return label;
  }

  function selectedSlot() {
    var checked = root.querySelector("input[name='preferred-time']:checked");
    if (!checked) return null;
    return slots[Number(checked.dataset.index)] || null;
  }

  function compose() {
    var slot = selectedSlot();
    var guest = oneLine(nameInput.value);
    var note = oneLine(noteInput.value);
    var when = slot
      ? slot.label + (slot.detail ? " (" + slot.detail + ")" : "")
      : "(not yet selected)";
    var lines = [
      greeting ? "Hello " + greeting + "," : "Hello,",
      "",
      "I would like to book a live virtual walkthrough of " + address + ".",
      "",
      "Preferred time: " + when
    ];
    if (guest) lines.push("Name: " + guest);
    if (note) lines.push("Note: " + note);
    if (page) {
      lines.push("");
      lines.push("Tour: " + page);
    }
    lines.push("");
    lines.push("Thank you.");
    return lines.join("\n");
  }

  function subject() {
    return "Live Virtual Walkthrough — " + address;
  }

  function refresh() {
    var slot = selectedSlot();
    root.querySelectorAll(".slot").forEach(function (el) {
      var input = el.querySelector("input");
      el.classList.toggle("is-selected", !!(input && input.checked));
    });
    preview.textContent = compose();
    var ready = !slots.length || !!slot;
    openButton.disabled = !ready;
    copyButton.disabled = !ready;
  }

  function openEmail() {
    if (openButton.disabled) return;
    var url = "mailto:" + email
      + "?subject=" + encodeURIComponent(subject())
      + "&body=" + encodeURIComponent(compose());
    status.textContent = "Opening your email app. If nothing opens, use Copy request.";
    window.location.href = url;
  }

  function copyRequest() {
    if (copyButton.disabled) return;
    var payload = "To: " + email + "\nSubject: " + subject() + "\n\n" + compose();
    copyText(payload).then(function () {
      status.textContent = "Request copied. Paste it into an email to " + email + ".";
    }).catch(function () {
      selectNode(preview);
      status.textContent = "Copy was blocked. The note is selected so you can copy it manually.";
    });
  }

  function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(value);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        if (ok) resolve();
        else reject(new Error("copy failed"));
      } catch (error) {
        document.body.removeChild(area);
        reject(error);
      }
    });
  }

  function selectNode(node) {
    var selection = window.getSelection();
    if (!selection) return;
    var range = document.createRange();
    range.selectNodeContents(node);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function oneLine(value) {
    return String(value || "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function cleanSlots(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (slot) {
      return slot && typeof slot.label === "string" && slot.label.trim();
    }).map(function (slot) {
      return {
        id: String(slot.id || slot.label).trim(),
        label: slot.label.trim(),
        detail: typeof slot.detail === "string" ? slot.detail.trim() : ""
      };
    });
  }
})();
