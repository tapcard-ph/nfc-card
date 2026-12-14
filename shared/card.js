(() => {
  const dataUrl = document.currentScript && document.currentScript.dataset.profileUrl;
  const mount = document.getElementById("cardRoot") || document.body;
  if (!dataUrl) return;

  fetch(dataUrl)
    .then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then((profile) => {
      if (profile.name) {
        document.title = profile.name + " — Digital Business Card";
      }

      const linksHtml = Array.isArray(profile.links)
        ? profile.links
            .filter((item) => item && item.url && item.label)
            .map(
              (item) =>
                '<a class="link-btn" href="' +
                String(item.url).replace(/"/g, "&quot;") +
                '" target="_blank" rel="noopener noreferrer">' +
                '<span class="link-icon" aria-hidden="true"></span>' +
                '<span class="link-label">' +
                String(item.label).replace(/</g, "&lt;") +
                "</span></a>"
            )
            .join("")
        : "";

      const avatarStyle = profile.avatar
        ? ' style="background-image:url('' + String(profile.avatar).replace(/'/g, "%27") + '')"'
        : "";

      mount.innerHTML =
        '<main class="card-shell"><section class="card" id="cardSurface">' +
        '<div id="avatarBox" class="avatar"' + avatarStyle + '></div>' +
        '<h1 style="margin:0;text-align:center;font-size:1.25rem;">' +
        String(profile.name || "Profile").replace(/</g, "&lt;") +
        "</h1>" +
        (profile.role
          ? '<p style="margin:4px 0 0;text-align:center;opacity:0.85;">' +
            String(profile.role).replace(/</g, "&lt;") +
            "</p>"
          : "") +
        (profile.bio
          ? '<p style="margin:10px 0 0;text-align:center;font-size:0.9rem;opacity:0.8;">' +
            String(profile.bio).replace(/</g, "&lt;") +
            "</p>"
          : "") +
        '<div class="links">' + linksHtml + "</div>" +
        "</section></main>";
    })
    .catch((err) => {
      mount.innerHTML = '<p style="text-align:center;">Unable to load profile card.</p>';
      console.error("Card load failed:", err);
    });
})();
