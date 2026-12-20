// TapCard portal onboarding checklist.
// Auto-detects profile completeness from editor fields; manual items
// (recovery email, test tap, published) persist per card slug.
(function () {
  "use strict";

  function val(id) {
    var el = document.getElementById(id);
    return el ? String(el.value || "").trim() : "";
  }
  function anyVal(ids) { return ids.some(function (id) { return val(id).length > 0; }); }

  function computeAuto() {
    var photo = document.getElementById("photoPreview");
    var photoInput = document.getElementById("photoInput");
    return {
      photo: !!(photo && photo.querySelector("img")) || !!(photoInput && photoInput.files && photoInput.files.length),
      profile: val("fullName").length > 0 && anyVal(["role", "bio", "organization"]),
      contact: anyVal(["phone", "email", "facebook", "instagram", "tiktok", "linkedin", "telegram", "viber"])
    };
  }

  function slug() {
    var s = val("loginSlug");
    if (s) return s.toLowerCase();
    try {
      var q = new URLSearchParams(location.search).get("id");
      if (q) return q.toLowerCase();
      var sess = JSON.parse(localStorage.getItem("tapcard_portal_session") || "null");
      if (sess && sess.slug) return String(sess.slug).toLowerCase();
    } catch (e) {}
    return "allonesandrian";
  }

  function loadManual() {
    try { return JSON.parse(localStorage.getItem("tapcard_checklist_" + slug()) || "{}"); }
    catch (e) { return {}; }
  }
  function saveManual(m) {
    try { localStorage.setItem("tapcard_checklist_" + slug(), JSON.stringify(m)); } catch (e) {}
  }

  var ITEMS = [
    { key: "photo", label: "Add your profile photo", target: "photoInput" },
    { key: "profile", label: "Fill in your name and role or bio", target: "fullName" },
    { key: "contact", label: "Add a phone, email, or social link", target: "phone" },
    { key: "published", label: "Save & Publish your card", target: "saveBtn", manual: true },
    { key: "email", label: "Register your recovery email", manual: true, leadsLink: true },
    { key: "testTap", label: "Test your card: tap or scan it", manual: true }
  ];

  function render() {
    var host = document.getElementById("onboardingChecklist");
    if (!host) return;
    var manual = loadManual();
    if (manual.dismissed) { host.style.display = "none"; return; }
    var auto = computeAuto();
    var done = ITEMS.map(function (it) { return it.manual ? !!manual[it.key] : !!auto[it.key]; });
    var count = done.filter(Boolean).length;
    var pct = Math.round((count / ITEMS.length) * 100);
    var rows = ITEMS.map(function (it, i) {
      var check = done[i] ? "✅" : "⬜";
      var label = it.label;
      if (it.leadsLink) label += ' (<a href="./leads.html?id=' + encodeURIComponent(slug()) + '" target="_blank" rel="noopener">open leads page</a>)';
      else if (it.target && !done[i]) label = '<a href="#" data-jump="' + it.target + '">' + label + "</a>";
      var box = it.manual
        ? '<label style="margin-left:auto;font-size:0.78rem;color:#94a3b8;"><input type="checkbox" data-manual="' + it.key + '"' + (done[i] ? " checked" : "") + "> done</label>"
        : "";
      return '<li style="display:flex;align-items:center;gap:8px;padding:6px 0;">' +
        '<span aria-hidden="true">' + check + "</span><span" +
        (done[i] ? ' style="color:#94a3b8;text-decoration:line-through;"' : "") + ">" + label + "</span>" + box + "</li>";
    }).join("");
    host.innerHTML =
      '<div style="border:1px solid rgba(56,189,248,0.35);background:rgba(56,189,248,0.08);border-radius:16px;padding:14px 16px;margin:14px 0;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
      '<strong>🎁 Set up your card</strong><span style="font-size:0.82rem;color:#94a3b8;">' + count + " of " + ITEMS.length + " done</span></div>" +
      '<div style="height:8px;background:rgba(148,163,184,0.25);border-radius:99px;margin:10px 0;overflow:hidden;" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100">' +
      '<div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#38bdf8,#10b981);transition:width .3s;"></div></div>' +
      '<ul style="list-style:none;margin:0;padding:0;font-size:0.9rem;">' + rows + "</ul>" +
      (count === ITEMS.length
        ? '<p style="margin:10px 0 0;">All set — enjoy your card! 🎉 <button type="button" id="checklistDismiss" style="background:none;border:none;color:#38bdf8;cursor:pointer;text-decoration:underline;">Hide checklist</button></p>'
        : '<p style="margin:10px 0 0;font-size:0.82rem;color:#94a3b8;">Register your recovery email soon so only you can access your captured contacts.</p>') +
      "</div>";
    host.querySelectorAll("[data-manual]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var m = loadManual(); m[cb.getAttribute("data-manual")] = cb.checked; saveManual(m); render();
      });
    });
    host.querySelectorAll("[data-jump]").forEach(function (a) {
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        var el = document.getElementById(a.getAttribute("data-jump"));
        if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); if (el.focus) el.focus({ preventScroll: true }); }
      });
    });
    var dismiss = document.getElementById("checklistDismiss");
    if (dismiss) dismiss.addEventListener("click", function () {
      var m = loadManual(); m.dismissed = true; saveManual(m); render();
    });
  }

  function init() {
    if (!document.getElementById("onboardingChecklist")) return;
    render();
    document.addEventListener("input", render);
    document.addEventListener("change", render);
    var status = document.getElementById("statusText");
    if (status && window.MutationObserver) {
      new MutationObserver(function () {
        if (/Saved!/.test(status.textContent || "")) {
          var m = loadManual();
          if (!m.published) { m.published = true; saveManual(m); }
        }
        render();
      }).observe(status, { childList: true, characterData: true, subtree: true });
    }
    var editor = document.getElementById("editorScreen");
    if (editor && window.MutationObserver) {
      new MutationObserver(render).observe(editor, { attributes: true, attributeFilter: ["class"] });
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { computeAuto: computeAuto, ITEMS: ITEMS };
  }
})();
