(() => {
  "use strict";

  const STORAGE_KEY = "kajal_anmol_bulk_sender_v5";
  const QUEUE_KEY = "kajal_anmol_bulk_queue_v2";

  const TEMPLATES = {
    english:
      "🙏 *॥ Sri Ganeshaya Namaha ॥* 🪔\n\nDear *{name}*, 💐\n\nWith the blessings of our elders, we joyfully invite you and your family to celebrate the wedding of *Kajal & Anmol* ✨💍\n\n💛 *Haldi:* Wed, 16 Dec 2026 · 7:00 PM\n📍 Nagaraj Kalal Residence\n\n💍 *Shubh Vivah:* Fri, 18 Dec 2026 · 12:01 PM\n📍 Veerashaiva Kalyana Mantap, Alnavar\n\n✨ *Tap the couple's photo above or the link below to open your personal invite!* 👇\n\n{link}",
    kannada:
      "🙏 *॥ ಶ್ರೀ ಗಣೇಶಾಯ ನಮಃ ॥* 🪔\n\nಆತ್ಮೀಯ *{name}*, 💐\n\nಗುರು-ಹಿರಿಯರ ದಿವ್ಯ ಆಶೀರ್ವಾದಗಳೊಂದಿಗೆ, ಕಲಾಲ್ ಮತ್ತು ಪಾರಿಶ್ವಾಡ್ ಕುಟುಂಬದವರಾದ *ಕಾಜಲ್* ಮತ್ತು *ಅನ್ಮೋಲ್* ರವರ ಶುಭ ವಿವಾಹ ಮಹೋತ್ಸವಕ್ಕೆ ತಾವು ಸಕುಟುಂಬ ಸಮೇತರಾಗಿ ಆಗಮಿಸಿ ವಧು-ವರರನ್ನು ಆಶೀರ್ವದಿಸಬೇಕಾಗಿ ಹಾರ್ದಿಕ ಆಮಂತ್ರಣ ✨💍\n\n💛 *ಅರಿಶಿನ ಶಾಸ್ತ್ರ:* ಬುಧವಾರ, 16 ಡಿಸೆಂಬರ್ 2026 · ಸಂಜೆ 7:00\n📍 ನಾಗರಾಜ್ ಕಲಾಲ್ ನಿವಾಸ\n\n💍 *ಶುಭ ವಿವಾಹ:* ಶುಕ್ರವಾರ, 18 ಡಿಸೆಂಬರ್ 2026 · ಮಧ್ಯಾಹ್ನ 12:01\n📍 ವೀರಶೈವ ಕಲ್ಯಾಣ ಮಂಟಪ, ಅಳ್ನಾವರ\n\n✨ *ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಆಮಂತ್ರಣ ಪತ್ರಿಕೆಯನ್ನು ತೆರೆಯಲು ಮೇಲಿನ ವಧು-ವರರ ಫೋಟೋ ಅಥವಾ ಕೆಳಗಿನ ಲಿಂಕ್ ಮೇಲೆ ಒತ್ತಿ!* 👇\n\n{link}"
  };

  const config = window.WEDDING_SENDER_CONFIG || {};
  const BASE_URL = (config.inviteBaseUrl || "https://amit-kalal.github.io/kajal-wedding-invitation/").trim();
  const DEFAULT_COUNTRY = config.defaultCountryCode || "91";
  const SIGNATURES = Array.isArray(config.familySignatures)
    ? config.familySignatures
    : ["Kajal Kalal", "Nikita Kalal", "Amit Kalal", "Rohan Kalal", "Vandana & Nagaraj Kalal"];

  const state = {
    senderName: "",
    styleKey: "english",
    customMessage: "",
    filter: "all",
    search: "",
    queue: []
  };

  const el = {
    shareHelperBtn: document.getElementById("shareHelperBtn"),
    senderNameInput: document.getElementById("senderNameInput"),
    senderChips: document.getElementById("senderChips"),
    styleButtons: document.getElementById("styleButtons"),
    toggleEditMsgBtn: document.getElementById("toggleEditMsgBtn"),
    editMsgBox: document.getElementById("editMsgBox"),
    messageEditor: document.getElementById("messageEditor"),
    resetMsgBtn: document.getElementById("resetMsgBtn"),

    guestInput: document.getElementById("guestInput"),
    buildListBtn: document.getElementById("buildListBtn"),
    appendListBtn: document.getElementById("appendListBtn"),
    clearNamesBtn: document.getElementById("clearNamesBtn"),
    replaceWarnBox: document.getElementById("replaceWarnBox"),
    replaceWarnText: document.getElementById("replaceWarnText"),
    warnAppendBtn: document.getElementById("warnAppendBtn"),
    warnReplaceBtn: document.getElementById("warnReplaceBtn"),
    warnCancelBtn: document.getElementById("warnCancelBtn"),

    sendSection: document.getElementById("sendSection"),
    progressSummary: document.getElementById("progressSummary"),
    progressFill: document.getElementById("progressFill"),
    clearListBtn: document.getElementById("clearListBtn"),

    upNextCard: document.getElementById("upNextCard"),
    upNextLabel: document.getElementById("upNextLabel"),
    upNextName: document.getElementById("upNextName"),
    upNextPhone: document.getElementById("upNextPhone"),
    sendNextBtn: document.getElementById("sendNextBtn"),
    sendNextBtnText: document.getElementById("sendNextBtnText"),
    skipNextBtn: document.getElementById("skipNextBtn"),
    doneCard: document.getElementById("doneCard"),

    searchInput: document.getElementById("searchInput"),
    guestRows: document.getElementById("guestRows"),
    previewSection: document.getElementById("previewSection"),
    previewSubtitle: document.getElementById("previewSubtitle"),
    previewBannerImg: document.getElementById("previewBannerImg"),
    previewBannerFallback: document.getElementById("previewBannerFallback"),
    previewBubbleText: document.getElementById("previewBubbleText"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.remove("show");
    }, 2600);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeName(raw) {
    return String(raw || "").replace(/\s+/g, " ").trim();
  }

  function buildPersonalLink(guestName) {
    const clean = normalizeName(guestName);
    const plusEncoded = encodeURIComponent(clean).replace(/%20/g, "+");
    const sep = BASE_URL.includes("?") ? "&" : "?";
    let url = clean ? `${BASE_URL}${sep}f=${plusEncoded}` : BASE_URL;
    if (state.styleKey === "kannada") {
      url += `${url.includes("?") ? "&" : "?"}lang=kn`;
    }
    return url;
  }

  function activeTemplate() {
    if (state.customMessage.trim()) return state.customMessage;
    return TEMPLATES[state.styleKey] || TEMPLATES.english;
  }

  function formatWhatsAppMessage(guestName) {
    const cleanName = normalizeName(guestName) || "Rahul Sharma";
    const personalLink = buildPersonalLink(cleanName);
    let body = activeTemplate().trim();

    body = body.replace(/\{name\}/g, cleanName);
    if (body.includes("{link}")) {
      body = body.replace(/\{link\}/g, personalLink);
    } else {
      body = `${body}\n\n${personalLink}`;
    }

    const sender = normalizeName(state.senderName);
    if (sender) {
      const signLine =
        state.styleKey === "kannada"
          ? `💝 ಪ್ರೀತಿಯಿಂದ,\n*${sender}*`
          : `💝 Warmly,\n*${sender}*`;
      const lines = body.split("\n");
      const lastIdx = (() => {
        for (let i = lines.length - 1; i >= 0; i--) {
          if (lines[i].trim() !== "") return i;
        }
        return -1;
      })();

      if (lastIdx > 0 && lines[lastIdx].trim() === personalLink) {
        lines.splice(lastIdx, 0, `${signLine}\n`);
        body = lines.join("\n").replace(/\n{3,}/g, "\n\n");
      } else {
        body = `${body}\n\n${signLine}`;
      }
    }

    return body;
  }

  function parsePhone(rawPhone) {
    const raw = String(rawPhone || "").trim();
    if (!raw) return "";
    const hasPlus = raw.startsWith("+");
    const digits = raw.replace(/[^\d]/g, "");
    if (digits.length < 10) return "";
    if (!hasPlus && DEFAULT_COUNTRY === "91") {
      if (digits.length === 10) return `91${digits}`;
      if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
    }
    return digits;
  }

  function parseGuestLines(rawText) {
    return String(rawText || "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        let name = line;
        let phone = "";

        const commaIdx = line.lastIndexOf(",");
        if (commaIdx > 0) {
          const tail = line.slice(commaIdx + 1).trim();
          if (parsePhone(tail)) {
            name = line.slice(0, commaIdx).trim();
            phone = tail;
          }
        } else {
          const dashMatch = line.match(/^(.+?)\s+[-–]\s+(\+?\d[\d\s-]{8,})$/);
          if (dashMatch && parsePhone(dashMatch[2])) {
            name = dashMatch[1].trim();
            phone = dashMatch[2].trim();
          }
        }

        return {
          id: `${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          name: normalizeName(name),
          phone,
          sent: false
        };
      })
      .filter((item) => item.name.length > 0);
  }

  function buildWhatsAppUrl(message, phone) {
    const digits = parsePhone(phone);
    const encoded = encodeURIComponent(message);
    // Use api.whatsapp.com/send directly because wa.me's 302 redirect corrupts UTF-8 emojis into U+FFFD on WhatsApp Web
    return digits
      ? `https://api.whatsapp.com/send?phone=${digits}&text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;
  }

  function saveSettings() {
    // Keep all selections in memory for the current session only so every launch starts clean
  }

  function saveQueue() {
    // Queue is kept in memory for the current session only so every new launch starts clean
  }

  function loadState() {
    try {
      [
        STORAGE_KEY,
        QUEUE_KEY,
        "kajal_anmol_bulk_sender_v2",
        "kajal_anmol_bulk_sender_v3",
        "kajal_anmol_bulk_sender_v4"
      ].forEach((k) => localStorage.removeItem(k));
    } catch (_) {}
  }

  function renderSenderChips() {
    const active = normalizeName(state.senderName);
    el.senderChips.innerHTML = SIGNATURES.map((sig) => {
      const isActive = active === sig;
      return `<button type="button" class="chip-btn ${isActive ? "active" : ""}" data-sig="${escapeHtml(sig)}">${escapeHtml(sig)}</button>`;
    }).join("");
  }

  function renderStep1() {
    el.senderNameInput.value = state.senderName;
    renderSenderChips();

    el.styleButtons.querySelectorAll(".style-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.style === state.styleKey);
    });

    el.messageEditor.value = activeTemplate();
  }

  function renderPreview() {
    if (state.queue.length === 0) {
      el.previewSection.hidden = true;
      return;
    }

    el.previewSection.hidden = false;
    const firstGuest = state.queue[0];
    const sampleName = firstGuest.name;
    const message = formatWhatsAppMessage(sampleName);
    const link = buildPersonalLink(sampleName);

    el.previewSubtitle.innerHTML = `Sample preview for <strong>${escapeHtml(sampleName)}</strong>`;

    const escapedMsg = escapeHtml(message);
    const escapedLink = escapeHtml(link);
    el.previewBubbleText.innerHTML = escapedMsg.replace(
      escapedLink,
      `<span class="wa-link">${escapedLink}</span>`
    );
  }

  function renderQueue() {
    const total = state.queue.length;
    el.sendSection.hidden = total === 0;
    el.appendListBtn.hidden = total === 0;

    if (total === 0) {
      el.guestRows.innerHTML = "";
      renderPreview();
      return;
    }

    const sentCount = state.queue.filter((g) => g.sent).length;
    const pct = Math.round((sentCount / total) * 100);
    el.progressSummary.textContent = `${sentCount} of ${total} sent`;
    el.progressFill.style.width = `${pct}%`;

    const nextIdx = state.queue.findIndex((g) => !g.sent);
    const nextGuest = nextIdx >= 0 ? state.queue[nextIdx] : null;

    if (nextGuest) {
      el.upNextCard.hidden = false;
      el.doneCard.hidden = true;
      el.upNextLabel.textContent = `UP NEXT (${nextIdx + 1} OF ${total})`;
      el.upNextName.textContent = nextGuest.name;
      if (nextGuest.phone) {
        el.upNextPhone.textContent = `WhatsApp: ${nextGuest.phone}`;
        el.upNextPhone.hidden = false;
      } else {
        el.upNextPhone.hidden = true;
      }
      el.sendNextBtnText.textContent = `Send to ${nextGuest.name} on WhatsApp`;
    } else {
      el.upNextCard.hidden = true;
      el.doneCard.hidden = false;
    }

    el.searchInput.hidden = total <= 6;

    const query = state.search.trim().toLowerCase();
    const filtered = state.queue
      .map((guest, idx) => ({ guest, num: idx + 1 }))
      .filter(({ guest }) => {
        if (state.filter === "pending" && guest.sent) return false;
        if (state.filter === "sent" && !guest.sent) return false;
        if (query && !guest.name.toLowerCase().includes(query)) return false;
        return true;
      });

    if (filtered.length === 0) {
      el.guestRows.innerHTML = `<li class="guest-row"><div class="guest-info"><div class="guest-title">No guests in this view</div></div></li>`;
      renderPreview();
      return;
    }

    el.guestRows.innerHTML = filtered
      .map(({ guest, num }) => {
        const isNext = nextGuest && nextGuest.id === guest.id;
        const rowClass = guest.sent ? "is-sent" : isNext ? "is-next" : "";
        const statusText = guest.sent
          ? "Sent ✓"
          : guest.phone
            ? guest.phone
            : isNext
              ? "Up Next"
              : "Waiting";

        return `
          <li class="guest-row ${rowClass}" data-id="${escapeHtml(guest.id)}">
            <div class="guest-row-left">
              <input
                type="checkbox"
                class="guest-checkbox"
                data-action="toggle"
                data-id="${escapeHtml(guest.id)}"
                ${guest.sent ? "checked" : ""}
                aria-label="Mark ${escapeHtml(guest.name)} as sent"
              />
              <div class="guest-info">
                <div class="guest-title">${num}. ${escapeHtml(guest.name)}</div>
                <div class="guest-meta">${escapeHtml(statusText)}</div>
              </div>
            </div>
            <div class="guest-row-actions">
              <button type="button" class="btn btn-wa btn-sm" data-action="send" data-id="${escapeHtml(guest.id)}">
                ${guest.sent ? "Send Again" : "Send"}
              </button>
              <button type="button" class="btn btn-remove btn-sm" data-action="remove" data-id="${escapeHtml(guest.id)}" aria-label="Remove ${escapeHtml(guest.name)}">
                Remove
              </button>
            </div>
          </li>
        `;
      })
      .join("");

    renderPreview();
  }

  function hideReplaceWarn() {
    el.replaceWarnBox.hidden = true;
  }

  function replaceQueueWithItems(items) {
    state.queue = items;
    state.filter = "all";
    state.search = "";
    el.searchInput.value = "";
    el.guestInput.value = "";
    hideReplaceWarn();
    saveQueue();
    renderQueue();
    el.sendSection.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast(`${items.length} personal invite${items.length > 1 ? "s" : ""} ready!`);
  }

  function appendItemsToQueue(items) {
    const existingKeys = new Set(
      state.queue.map((g) => `${g.name.toLowerCase()}|${parsePhone(g.phone)}`)
    );
    const uniqueNew = items.filter((item) => {
      const key = `${item.name.toLowerCase()}|${parsePhone(item.phone)}`;
      if (existingKeys.has(key)) return false;
      existingKeys.add(key);
      return true;
    });

    el.guestInput.value = "";
    hideReplaceWarn();
    if (uniqueNew.length === 0) {
      showToast("Those guests are already in your invite list.");
      return;
    }
    state.queue = state.queue.concat(uniqueNew);
    saveQueue();
    renderQueue();
    const skipped = items.length - uniqueNew.length;
    const msg =
      skipped > 0
        ? `Added ${uniqueNew.length} new guest${uniqueNew.length > 1 ? "s" : ""} (${skipped} duplicate skipped).`
        : `Added ${uniqueNew.length} more guest${uniqueNew.length > 1 ? "s" : ""}.`;
    showToast(msg);
  }

  function sendGuest(guest) {
    if (!guest) return;
    const msg = formatWhatsAppMessage(guest.name);
    guest.sent = true;
    saveQueue();
    renderQueue();
    window.open(buildWhatsAppUrl(msg, guest.phone), "_blank", "noopener");
  }

  function attachEvents() {
    el.previewBannerImg.addEventListener("error", () => {
      el.previewBannerImg.hidden = true;
      el.previewBannerFallback.hidden = false;
    });

    el.shareHelperBtn.addEventListener("click", () => {
      if (window.location.protocol === "file:") {
        showToast("Put this folder online (GitHub Pages or Netlify) first to share the link.");
        return;
      }
      const appUrl = window.location.href.split("#")[0];
      const text =
        `Here is our *WhatsApp Invite Sender* for Kajal & Anmol's wedding 💍✨\n\nJust tap your name, paste the guest names, and tap Send one by one — everyone gets their own personal invite:\n\n${appUrl}`;
      window.open(buildWhatsAppUrl(text, ""), "_blank", "noopener");
    });

    el.senderNameInput.addEventListener("input", () => {
      state.senderName = el.senderNameInput.value;
      saveSettings();
      renderSenderChips();
      renderPreview();
    });

    el.senderChips.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip-btn");
      if (!btn) return;
      const sig = btn.dataset.sig || "";
      state.senderName = normalizeName(state.senderName) === sig ? "" : sig;
      el.senderNameInput.value = state.senderName;
      saveSettings();
      renderSenderChips();
      renderPreview();
    });

    el.styleButtons.addEventListener("click", (e) => {
      const btn = e.target.closest(".style-btn");
      if (!btn) return;
      state.styleKey = btn.dataset.style === "kannada" ? "kannada" : "english";
      state.customMessage = "";
      saveSettings();
      renderStep1();
      renderPreview();
    });

    el.toggleEditMsgBtn.addEventListener("click", () => {
      const willOpen = el.editMsgBox.hidden;
      el.editMsgBox.hidden = !willOpen;
      el.toggleEditMsgBtn.setAttribute("aria-expanded", String(willOpen));
    });

    el.messageEditor.addEventListener("input", () => {
      state.customMessage = el.messageEditor.value;
      saveSettings();
      renderPreview();
    });

    el.resetMsgBtn.addEventListener("click", () => {
      state.customMessage = "";
      saveSettings();
      el.messageEditor.value = activeTemplate();
      renderPreview();
      showToast("Default message restored.");
    });

    el.guestInput.addEventListener("input", hideReplaceWarn);

    el.buildListBtn.addEventListener("click", () => {
      const items = parseGuestLines(el.guestInput.value);
      if (items.length === 0) {
        el.guestInput.focus();
        showToast("Please type or paste at least one guest name.");
        return;
      }
      if (state.queue.length > 0) {
        el.replaceWarnText.textContent = `You already have ${state.queue.length} guest${state.queue.length > 1 ? "s" : ""} in your list below. Add these ${items.length} new name${items.length > 1 ? "s" : ""} to the current list, or replace the old list?`;
        el.replaceWarnBox.hidden = false;
        return;
      }
      replaceQueueWithItems(items);
    });

    el.appendListBtn.addEventListener("click", () => {
      const items = parseGuestLines(el.guestInput.value);
      if (items.length === 0) {
        el.guestInput.focus();
        showToast("Type or paste names first to add them.");
        return;
      }
      appendItemsToQueue(items);
    });

    el.warnAppendBtn.addEventListener("click", () => {
      const items = parseGuestLines(el.guestInput.value);
      if (items.length === 0) {
        hideReplaceWarn();
        return;
      }
      appendItemsToQueue(items);
    });

    el.warnReplaceBtn.addEventListener("click", () => {
      const items = parseGuestLines(el.guestInput.value);
      if (items.length === 0) {
        hideReplaceWarn();
        return;
      }
      replaceQueueWithItems(items);
    });

    el.warnCancelBtn.addEventListener("click", hideReplaceWarn);

    el.clearNamesBtn.addEventListener("click", () => {
      el.guestInput.value = "";
      hideReplaceWarn();
      el.guestInput.focus();
      showToast("Names cleared.");
    });

    el.clearListBtn.addEventListener("click", () => {
      state.queue = [];
      hideReplaceWarn();
      saveQueue();
      renderQueue();
      showToast("Invite list cleared.");
    });

    el.sendNextBtn.addEventListener("click", () => {
      const next = state.queue.find((g) => !g.sent);
      sendGuest(next);
    });

    el.skipNextBtn.addEventListener("click", () => {
      const next = state.queue.find((g) => !g.sent);
      if (!next) return;
      next.sent = true;
      saveQueue();
      renderQueue();
      showToast(`Marked ${next.name} as sent.`);
    });

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.filter;
        document.querySelectorAll(".filter-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.filter === state.filter);
        });
        renderQueue();
      });
    });

    el.searchInput.addEventListener("input", () => {
      state.search = el.searchInput.value;
      renderQueue();
    });

    el.guestRows.addEventListener("click", (e) => {
      const target = e.target.closest("[data-action]");
      if (!target) return;
      const guest = state.queue.find((g) => g.id === target.dataset.id);
      if (!guest) return;

      const action = target.dataset.action;
      if (action === "toggle") {
        guest.sent = target.checked;
        saveQueue();
        renderQueue();
      } else if (action === "send") {
        sendGuest(guest);
      } else if (action === "remove") {
        state.queue = state.queue.filter((g) => g.id !== guest.id);
        saveQueue();
        renderQueue();
        showToast(`Removed ${guest.name}.`);
      }
    });
  }

  function init() {
    loadState();
    el.guestInput.value = "";
    renderStep1();
    renderQueue();
    attachEvents();
  }

  init();
})();
