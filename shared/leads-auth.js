/* TapCard leads email-OTP auth helper.
 * Session tokens are issued by Apps Script after OTP verification and are
 * bound server-side to one card slug. Stored in sessionStorage only. */
(function () {
  "use strict";

  function sessionKey(slug) {
    return "tapcard_leads_session_" + String(slug || "").trim().toLowerCase();
  }

  function getSession(slug) {
    try {
      const raw = sessionStorage.getItem(sessionKey(slug));
      if (!raw) return null;
      const sess = JSON.parse(raw);
      if (!sess || !sess.sessionToken || Date.now() > Number(sess.expiresAt || 0)) {
        sessionStorage.removeItem(sessionKey(slug));
        return null;
      }
      return sess;
    } catch (_) {
      return null;
    }
  }

  function saveSession(slug, sessionToken, expiresAt) {
    sessionStorage.setItem(sessionKey(slug), JSON.stringify({
      slug: String(slug).trim().toLowerCase(),
      sessionToken: sessionToken,
      expiresAt: expiresAt
    }));
  }

  function clearSession(slug) {
    try { sessionStorage.removeItem(sessionKey(slug)); } catch (_) {}
  }

  async function post(scriptUrl, payload) {
    // text/plain avoids a CORS preflight that Apps Script cannot answer.
    const res = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      cache: "no-store"
    });
    return res.json();
  }

  async function requestOtp(scriptUrl, slug, email) {
    return post(scriptUrl, {
      action: "requestLoginOtp",
      slug: String(slug).trim().toLowerCase(),
      email: String(email).trim().toLowerCase()
    });
  }

  async function verifyOtp(scriptUrl, slug, otp) {
    const data = await post(scriptUrl, {
      action: "verifyLoginOtp",
      slug: String(slug).trim().toLowerCase(),
      otp: String(otp).trim()
    });
    if (data && data.ok && data.sessionToken) {
      saveSession(slug, data.sessionToken, data.expiresAt);
    }
    return data;
  }

  async function fetchLeads(scriptUrl, slug) {
    const sess = getSession(slug);
    if (!sess) return { ok: false, error: "Please log in again.", leads: [] };
    const data = await post(scriptUrl, {
      action: "getLeads",
      slug: String(slug).trim().toLowerCase(),
      sessionToken: sess.sessionToken
    });
    if (!data || !data.ok) clearSession(slug);
    return data;
  }

  async function deleteLead(scriptUrl, slug, lead) {
    const sess = getSession(slug);
    if (!sess) return { ok: false, error: "Please log in again." };
    return post(scriptUrl, {
      action: "deleteLead",
      slug: String(slug).trim().toLowerCase(),
      sessionToken: sess.sessionToken,
      lead: lead
    });
  }

  async function logout(scriptUrl, slug) {
    const sess = getSession(slug);
    clearSession(slug);
    if (sess) {
      try {
        await post(scriptUrl, {
          action: "logout",
          slug: String(slug).trim().toLowerCase(),
          sessionToken: sess.sessionToken
        });
      } catch (_) {}
    }
  }

  window.TapCardLeadsAuth = {
    getSession: getSession,
    clearSession: clearSession,
    requestOtp: requestOtp,
    verifyOtp: verifyOtp,
    fetchLeads: fetchLeads,
    deleteLead: deleteLead,
    logout: logout,
    post: post
  };
})();
