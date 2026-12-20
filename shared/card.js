(() => {
  const scriptEl = document.currentScript;
  const dataUrl = scriptEl && scriptEl.dataset.profileUrl;
  const mount = document.getElementById("cardRoot") || document.body;
  if (!dataUrl) return;

  const esc = (v) =>
    String(v || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const iconFor = (label, url) => {
    const s = (String(label || "") + " " + String(url || "")).toLowerCase();
    const attr = 'width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"';
    if (s.startsWith("mailto:") || s.includes("email") || s.includes("mail")) {
      return '<svg ' + attr + '><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4.24-8 5-8-5V6l8 5 8-5v2.24z"/></svg>';
    }
    if (s.startsWith("tel:") || s.includes("phone") || s.includes("call") || s.includes("sms")) {
      return '<svg ' + attr + '><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"/></svg>';
    }
    if (s.includes("facebook") || s.includes("fb.com")) {
      return '<svg ' + attr + '><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/></svg>';
    }
    if (s.includes("instagram.com") || s.includes("instagram") || /(^|[\s/@])ig($|[\s/@])/.test(s)) {
      return '<svg ' + attr + '><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>';
    }
    if (s.includes("linkedin")) {
      return '<svg ' + attr + '><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>';
    }
    if (s.includes("tiktok")) {
      return '<svg ' + attr + '><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>';
    }
    return '<svg ' + attr + '><path d="M14 3h7v7h-2V6.41l-9.29 9.3-1.42-1.42 9.3-9.29H14V3zM5 5h6v2H7v10h10v-4h2v6H5V5z"/></svg>';
  };

  fetch(dataUrl)
    .then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then((profile) => {
      const name = String(profile.name || "Profile");
      document.title = name + " — Digital Business Card";

      const initials = name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join("") || "ID";

      const avatarContent = profile.avatar
        ? '<img src="' + esc(profile.avatar) + '" alt="' + esc(name) + '" />'
        : "<span>" + esc(initials) + "</span>";

      const linksHtml = Array.isArray(profile.links)
        ? profile.links
            .filter((item) => item && item.url && item.label)
            .map((item) => {
              const href = String(item.url).trim();
              if (!/^(https?:\/\/|mailto:|tel:|sms:|viber:\/\/|tg:\/\/|\.\/|\/|#)/i.test(href)) return "";
              const isMailOrTel = href.startsWith("mailto:") || href.startsWith("tel:");
              const extraAttrs = isMailOrTel ? "" : ' target="_blank" rel="noopener noreferrer"';
              return (
                '<a class="link-btn" href="' +
                esc(href) +
                '"' +
                extraAttrs +
                ">" +
                '<span class="link-icon">' +
                iconFor(item.label, href) +
                "</span>" +
                '<span class="link-label">' +
                esc(item.label) +
                "</span></a>"
              );
            })
            .join("")
        : "";

      mount.innerHTML =
        '<main class="card-shell"><section class="card" id="cardSurface">' +
        '<div id="avatarBox" class="avatar">' +
        avatarContent +
        "</div>" +
        '<h1 class="profile-name">' +
        esc(name) +
        "</h1>" +
        (profile.role ? '<p class="profile-role">' + esc(profile.role) + "</p>" : "") +
        (profile.bio ? '<p class="profile-bio">' + esc(profile.bio) + "</p>" : "") +
        '<div class="links">' +
        linksHtml +
        "</div>" +
        "</section></main>";
    })
    .catch((err) => {
      mount.innerHTML =
        '<main class="card-shell"><section class="card"><p class="profile-name">Card Unavailable</p><p class="profile-bio">Could not load profile details.</p></section></main>';
      console.error("Card render error:", err);
    });
})();
