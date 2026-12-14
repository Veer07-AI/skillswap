import { createInitialState } from "./seed.js";
import {
  VALID_CATEGORIES,
  VALID_DURATIONS,
  VALID_LEVELS,
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  deleteMentorBooking,
  deleteOffer,
  exportLedgerCsv,
  filterAndSortOffers,
  getActiveBookingsForMember,
  getMember,
  getMemberBalance,
  getMemberLedger,
  getMentorLeaderboard,
  getOfferStats,
  getRecommendedOffers,
  rateBooking
} from "./engine.js";

const STORAGE_KEY = "skillswap_state_v3";
const THEME_KEY = "skillswap_theme_v1";

let state;
let activeTab = "marketplace";
let modalOfferId = null;
let draftSlots = [];
let walletFilter = "all";
let showMyCreatedCourses = false;
let confirmDeleteOfferId = null;
let confirmDeleteBookingId = null;

state = loadState();

const filters = {
  search: "",
  category: "All",
  level: "All",
  sortBy: "rating-desc"
};

const CATEGORY_IMAGES = {
  Programming: "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?auto=format&fit=crop&w=700&q=80",
  Design: "https://images.unsplash.com/photo-1659893982132-e8eb8f92048f?auto=format&fit=crop&w=700&q=80",
  Music: "https://images.unsplash.com/photo-1647583293447-5a76fa530d55?auto=format&fit=crop&w=700&q=80",
  Gaming: "https://www.hexcal.com/cdn/shop/files/20251030-160010_1080x.jpg?v=1761811227",
  Languages: "https://images.unsplash.com/photo-1478104718532-efe04cc3ff7f?auto=format&fit=crop&w=700&q=80",
  Academics: "https://images.unsplash.com/photo-1565022536102-f7645c84354a?auto=format&fit=crop&w=700&q=80",
  Career: "https://images.unsplash.com/photo-1567897768408-abe366f62586?auto=format&fit=crop&w=700&q=80"
};

const CATEGORY_SVGS = {
  Programming: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="8 7 3 12 8 17"/><polyline points="16 7 21 12 16 17"/><line x1="14" y1="5" x2="10" y2="19"/></svg>`,
  Design: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><circle cx="11" cy="11" r="2"/></svg>`,
  Music: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  Gaming: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="5"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1"/><circle cx="17.5" cy="13" r="1"/></svg>`,
  Languages: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a13 13 0 010 18M12 3a13 13 0 000 18"/></svg>`,
  Academics: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 7l10-4 10 4-10 4-10-4z"/><path d="M6 10v5c0 2 2.7 4 6 4s6-2 6-4v-5"/></svg>`,
  Career: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>`
};

const ICONS = {
  clock: `<svg class="inline-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M10 5.5v4.8l3 1.7"/></svg>`,
  coin: `<svg class="inline-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M10 6v8M7.8 8.2c0-.9 1-1.5 2.2-1.5s2.2.6 2.2 1.5-1 1.5-2.2 1.5-2.2.6-2.2 1.5 1 1.5 2.2 1.5 2.2-.6 2.2-1.5"/></svg>`,
  star: `<svg class="inline-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 2.5l2.3 4.7 5.2.8-3.8 3.7.9 5.2L10 14.4l-4.6 2.5.9-5.2L2.5 8l5.2-.8L10 2.5z"/></svg>`,
  calendar: `<svg class="inline-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="14" height="13" rx="2"/><path d="M7 2.5v3M13 2.5v3M3 8.5h14"/></svg>`,
  check: `<svg class="inline-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M6.8 10.2l2.1 2.1 4.3-4.5"/></svg>`,
  alert: `<svg class="inline-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M10 6.2v4.3M10 13.5h.01"/></svg>`,
  tool: `<svg class="inline-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4.5a4 4 0 00-4.9 4.9L3.5 13.5a1.5 1.5 0 002.1 2.1l4.1-4.1a4 4 0 004.9-4.9l-2 2-2.1-2.1 2-2z"/></svg>`
};

const CATEGORY_DEFAULTS = {
  Programming: { learn: ["Core syntax & problem solving", "Hands-on debugging walkthrough"], tools: ["Code Editor", "Terminal"] },
  Design: { learn: ["Layout hierarchy & spacing", "Interactive prototyping"], tools: ["Figma", "Modern Browser"] },
  Music: { learn: ["Technique & rhythm drills", "Live chord progression practice"], tools: ["Instrument", "Metronome"] },
  Gaming: { learn: ["Tactical positioning & team comms", "Mechanical drills & HUD tuning"], tools: ["Gaming Device", "Headset"] },
  Languages: { learn: ["Everyday conversation phrases", "Pronunciation & listening"], tools: ["Mic / Headset", "Notebook"] },
  Academics: { learn: ["Concept intuition & proofs", "Worked exam problems"], tools: ["Notebook", "Calculator"] },
  Career: { learn: ["Portfolio & resume structure", "Actionable peer feedback"], tools: ["Resume PDF", "Portfolio Link"] }
};

function getOfferDetails(offer) {
  const def = CATEGORY_DEFAULTS[offer.category] || CATEGORY_DEFAULTS.Programming;
  return {
    learnOutcomes: Array.isArray(offer.learnOutcomes) && offer.learnOutcomes.length ? offer.learnOutcomes : def.learn,
    toolsRequired: Array.isArray(offer.toolsRequired) && offer.toolsRequired.length ? offer.toolsRequired : def.tools
  };
}

function getOfferImage(offer) {
  return offer.imageUrl || CATEGORY_IMAGES[offer.category] || CATEGORY_IMAGES.Programming;
}

function getCategorySvg(category, cls = "") {
  const svg = CATEGORY_SVGS[category] || CATEGORY_SVGS.Programming;
  return cls ? svg.replace("<svg ", `<svg class="${cls}" `) : svg;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.offers)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to fresh seed
  }
  const fresh = createInitialState();
  saveState(fresh);
  return fresh;
}

function saveState(nextState) {
  state = nextState;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function formatCountdown(iso, nowMs = Date.now()) {
  const diff = new Date(iso).getTime() - nowMs;
  if (Number.isNaN(diff)) {
    return { text: "Invalid time", cls: "started", diffMs: 0 };
  }
  if (diff <= 0) {
    const agoMin = Math.floor(Math.abs(diff) / 60000);
    const agoText =
      agoMin < 60
        ? `Started ${agoMin}m ago`
        : `Started ${Math.floor(agoMin / 60)}h ${agoMin % 60}m ago`;
    return { text: agoText, cls: "started", diffMs: diff };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hrs = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, "0");
  const timePart = `${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
  const text = days > 0 ? `Starts in ${days}d ${timePart}` : `Starts in ${timePart}`;
  const cls = diff < 2 * 60 * 60 * 1000 ? "soon" : "";
  return { text, cls, diffMs: diff };
}

function getHorizonMetrics(iso, credits, nowMs = Date.now()) {
  const diffMs = new Date(iso).getTime() - nowMs;
  const windowMs = 6 * 60 * 60 * 1000; // 6h window -> 2h mark sits at 66.67%
  const twoHoursMs = 2 * 60 * 60 * 1000;
  if (diffMs <= 0) {
    return {
      pct: 100,
      cls: "started",
      label: "Past start · Ready for Mentor Completion"
    };
  }
  const clamped = Math.min(Math.max(windowMs - diffMs, 0), windowMs);
  const pct = Math.max(6, Math.round((clamped / windowMs) * 100));
  if (diffMs < twoHoursMs) {
    const partial = Math.floor(Number(credits || 0) * 0.5);
    return {
      pct,
      cls: "soon",
      label: `< 2h window · 50% refund (${partial} cr)`
    };
  }
  return {
    pct,
    cls: "",
    label: `≥ 2h window · 100% refund (${credits} cr)`
  };
}

function renderTimeHorizon(iso, credits) {
  return `
    <div class="time-horizon" data-horizon-iso="${escapeHtml(iso)}" data-horizon-credits="${credits}">
      <div class="horizon-top">
        <span class="horizon-status">Calculating...</span>
      </div>
      <div class="horizon-track">
        <div class="horizon-fill" style="width: 10%;"></div>
        <div class="horizon-threshold" title="2-hour cancellation refund threshold"></div>
      </div>
      <div class="horizon-labels">
        <span>6h+</span>
        <span>2h rule</span>
        <span>Start</span>
      </div>
    </div>
  `;
}

function updateLiveClockAndCountdowns() {
  const now = new Date();
  const clockEl = document.getElementById("liveClockPill");
  if (clockEl) {
    const datePart = now.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const timePart = now.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    clockEl.textContent = `${datePart} · ${timePart}`;
  }

  const nowMs = now.getTime();
  document.querySelectorAll("[data-countdown-iso]").forEach((el) => {
    const { text, cls } = formatCountdown(el.dataset.countdownIso, nowMs);
    el.textContent = text;
    el.className = `countdown-pill${cls ? ` ${cls}` : ""}`;
  });

  document.querySelectorAll("[data-horizon-iso]").forEach((el) => {
    const { pct, cls, label } = getHorizonMetrics(
      el.dataset.horizonIso,
      el.dataset.horizonCredits,
      nowMs
    );
    const statusEl = el.querySelector(".horizon-status");
    const fillEl = el.querySelector(".horizon-fill");
    if (statusEl) {
      statusEl.textContent = label;
      statusEl.className = `horizon-status${cls ? ` ${cls}` : ""}`;
    }
    if (fillEl) {
      fillEl.style.width = `${pct}%`;
      fillEl.className = `horizon-fill${cls ? ` ${cls}` : ""}`;
    }
  });
}

function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  const msgEl = document.getElementById("toastMessage");
  msgEl.textContent = message;
  toast.className = `toast ${type}`;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 5000);
}

function renderHeader() {
  const select = document.getElementById("memberSelect");
  select.innerHTML = state.members
    .map((m) => {
      const bal = getMemberBalance(state, m.id);
      const selected = m.id === state.currentMemberId ? "selected" : "";
      return `<option value="${m.id}" ${selected}>${escapeHtml(m.name)} · ${bal} cr</option>`;
    })
    .join("");

  const balance = getMemberBalance(state, state.currentMemberId);
  const activeCount = getActiveBookingsForMember(state, state.currentMemberId).length;
  const statusPill = document.getElementById("heroStatusPill");
  if (statusPill) statusPill.textContent = `${activeCount} / 3 active · ${balance} cr`;

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === activeTab);
  });
}

function renderLeaderboardSection(title = "Top Mentors Leaderboard") {
  const leaderboard = getMentorLeaderboard(state);
  return `
    <section class="card" style="margin-top: 24px;">
      <div class="section-head" style="margin-bottom: 10px;">
        <h3 class="section-title" style="font-size: 1rem;">${ICONS.star} ${escapeHtml(title)}</h3>
        <span style="font-size: 0.76rem; color: var(--muted);">Ranked by completed sessions, rating &amp; credits earned</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Mentor</th>
              <th>Completed Sessions</th>
              <th>Avg Rating</th>
              <th>Active Offers</th>
              <th>Credits Earned</th>
            </tr>
          </thead>
          <tbody>
            ${leaderboard
              .map((m, idx) => {
                const rank = idx + 1;
                const rankCls = rank <= 3 ? `rank-${rank}` : "";
                return `
                <tr>
                  <td><span class="rank-badge ${rankCls}">#${rank}</span></td>
                  <td><strong>${escapeHtml(m.name)}</strong></td>
                  <td>${m.completedCount}</td>
                  <td>${m.avgRating ? `★ ${m.avgRating}` : "—"}</td>
                  <td>${m.offerCount}</td>
                  <td class="amt-pos">+${m.creditsEarned} cr</td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderMarketplace(root) {
  const nowMs = Date.now();
  const memberId = state.currentMemberId;
  const offers = filterAndSortOffers(state, { ...filters, nowMs });
  const recommended = getRecommendedOffers(state, memberId, nowMs);

  const recHtml =
    recommended.length > 0
      ? `
      <div class="rec-strip">
        <div style="font-weight: 700; font-size: 0.94rem; display: flex; align-items: center; gap: 6px;">
          <span style="color: var(--accent);">${ICONS.star}</span> Recommended for You
        </div>
        <div class="rec-grid">
          ${recommended
            .map(
              (o) => `
            <div class="rec-item">
              <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
                <div class="cat-icon-badge">${getCategorySvg(o.category)}</div>
                <div style="min-width: 0;">
                  <div style="font-weight: 700; font-size: 0.88rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(o.title)}</div>
                  <div style="font-size: 0.78rem; color: var(--muted);">${escapeHtml(o.mentorName)} · ${o.creditCost} cr · ★ ${o.averageRating || "New"}</div>
                </div>
              </div>
              <button type="button" class="btn btn-sm btn-primary" data-open-offer="${o.id}">View</button>
            </div>`
            )
            .join("")}
        </div>
      </div>`
      : "";

  const cardsHtml =
    offers.length === 0
      ? `<div class="empty-state">No skill offers match your search and filters. Try clearing a filter.</div>`
      : `<div class="offers-grid">
          ${offers
            .map((o) => {
              const isOwn = o.mentorId === memberId;
              const ratingLabel =
                o.ratingCount > 0 ? `${o.averageRating} (${o.ratingCount})` : "New";
              const slotBadge = o.isFullyBooked
                ? `<span class="badge badge-danger">Fully Booked</span>`
                : `<span class="badge badge-success">${o.openSlotsCount} open slot${o.openSlotsCount === 1 ? "" : "s"}</span>`;
              const actionLabel = o.isFullyBooked
                ? "Fully Booked"
                : isOwn
                ? "Your Offer"
                : "Book Session";
              const actionDisabled = o.isFullyBooked ? "disabled" : "";
              const details = getOfferDetails(o);
              return `
              <article class="card offer-card" data-open-offer="${o.id}">
                <div class="offer-photo-wrap">
                  <img
                    class="offer-photo"
                    src="${escapeHtml(getOfferImage(o))}"
                    alt="${escapeHtml(o.title)}"
                    loading="lazy"
                    onerror="this.style.display='none'"
                  />
                  <div class="offer-photo-scrim"></div>
                  <div class="offer-photo-badges">
                    <span class="badge badge-primary">${getCategorySvg(o.category, "inline-icon")} ${escapeHtml(o.category)}</span>
                    ${slotBadge}
                  </div>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
                  <h3 class="offer-title">${escapeHtml(o.title)}</h3>
                  ${isOwn ? `<span class="badge badge-accent">Your Offer</span>` : ""}
                </div>
                <div class="offer-meta">
                  <span class="meta-pill">Mentor: <strong style="color: var(--text);">${escapeHtml(o.mentorName)}</strong></span>
                  <span class="meta-pill">Level: <strong style="color: var(--text);">${escapeHtml(o.level)}</strong></span>
                  <span class="meta-pill">${ICONS.clock} <strong style="color: var(--text);">${o.duration} min</strong></span>
                  <span class="meta-pill" style="color: var(--warning);">${ICONS.star} <strong style="color: var(--text);">${ratingLabel}</strong></span>
                </div>
                <div class="card-editorial-preview">
                  <div style="color: var(--muted);">
                    <strong style="color: var(--accent);">Learn:</strong> ${escapeHtml(details.learnOutcomes[0])}
                  </div>
                  <div class="card-tools-row">
                    ${details.toolsRequired
                      .map((t) => `<span class="tool-chip">${ICONS.tool} ${escapeHtml(t)}</span>`)
                      .join("")}
                  </div>
                </div>
                <div class="card-footer">
                  <span style="font-weight: 800; font-size: 1rem; color: var(--accent); display: inline-flex; align-items: center; gap: 5px;">
                    ${ICONS.coin} ${o.creditCost} credit${o.creditCost === 1 ? "" : "s"}
                  </span>
                  <button
                    type="button"
                    class="btn ${isOwn || o.isFullyBooked ? "" : "btn-primary"}"
                    data-open-offer="${o.id}"
                    ${actionDisabled}
                  >${actionLabel}</button>
                </div>
              </article>`;
            })
            .join("")}
        </div>`;

  root.innerHTML = `
    ${recHtml}
    <div class="section-head">
      <h2 class="section-title">Skill Marketplace (${offers.length} offer${offers.length === 1 ? "" : "s"})</h2>
    </div>
    <div class="filters-bar">
      <input
        type="text"
        id="searchInput"
        placeholder="Search by skill title or mentor name..."
        value="${escapeHtml(filters.search)}"
        aria-label="Search skill offers"
      />
      <select id="categoryFilter" aria-label="Filter by category">
        <option value="All">All Categories</option>
        ${VALID_CATEGORIES.map(
          (c) => `<option value="${c}" ${filters.category === c ? "selected" : ""}>${c}</option>`
        ).join("")}
      </select>
      <select id="levelFilter" aria-label="Filter by level">
        <option value="All">All Levels</option>
        ${VALID_LEVELS.map(
          (l) => `<option value="${l}" ${filters.level === l ? "selected" : ""}>${l}</option>`
        ).join("")}
      </select>
      <select id="sortSelect" aria-label="Sort offers">
        <option value="rating-desc" ${filters.sortBy === "rating-desc" ? "selected" : ""}>Highest Rated</option>
        <option value="cost-asc" ${filters.sortBy === "cost-asc" ? "selected" : ""}>Credit Cost: Low to High</option>
        <option value="cost-desc" ${filters.sortBy === "cost-desc" ? "selected" : ""}>Credit Cost: High to Low</option>
      </select>
    </div>
    ${cardsHtml}
    ${renderLeaderboardSection("Top Mentors Leaderboard")}
  `;

  document.getElementById("searchInput").addEventListener("input", (e) => {
    filters.search = e.target.value;
    renderMarketplace(root);
    const input = document.getElementById("searchInput");
    input.focus();
    input.setSelectionRange(filters.search.length, filters.search.length);
  });
  document.getElementById("categoryFilter").addEventListener("change", (e) => {
    filters.category = e.target.value;
    renderMarketplace(root);
  });
  document.getElementById("levelFilter").addEventListener("change", (e) => {
    filters.level = e.target.value;
    renderMarketplace(root);
  });
  document.getElementById("sortSelect").addEventListener("change", (e) => {
    filters.sortBy = e.target.value;
    renderMarketplace(root);
  });

  root.querySelectorAll("[data-open-offer]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (e.target.closest("button") && el !== e.target.closest("button")) return;
      openBookingModal(el.dataset.openOffer);
    });
  });
}

function getTxDisplayMeta(tx) {
  if (tx.type === "booking") {
    return {
      label: "Booking",
      badgeCls: "badge-danger",
      ruleNote: tx.ruleNote || "Booked slot — credits deducted immediately"
    };
  }
  if (tx.type === "earning") {
    return {
      label: "Mentor Earning",
      badgeCls: "badge-success",
      ruleNote: tx.ruleNote || "Completed after start time — credits transferred to mentor"
    };
  }
  if (tx.type === "refund") {
    const isPartial =
      tx.refundKind === "partial" || String(tx.description || "").includes("50%");
    return {
      label: isPartial ? "Partial Refund (50%)" : "Full Refund (100%)",
      badgeCls: isPartial ? "badge-warning" : "badge-success",
      ruleNote:
        tx.ruleNote ||
        (isPartial
          ? "Cancelled < 2h before start: 50% rounded down"
          : "Cancelled >= 2h before start: 100% refunded")
    };
  }
  return {
    label: tx.type,
    badgeCls: "badge",
    ruleNote: tx.ruleNote || ""
  };
}

function renderWallet(root) {
  const member = getMember(state, state.currentMemberId);
  const ledger = getMemberLedger(state, member.id);
  const netChange = ledger.reduce((s, tx) => s + tx.amount, 0);
  const balance = getMemberBalance(state, member.id);
  const reconciled = member.startingCredits + netChange === balance;

  const counts = {
    all: ledger.length,
    booking: ledger.filter((t) => t.type === "booking").length,
    refund: ledger.filter((t) => t.type === "refund").length,
    earning: ledger.filter((t) => t.type === "earning").length
  };

  const filteredLedger =
    walletFilter === "all"
      ? ledger
      : ledger.filter((tx) => tx.type === walletFilter);

  const rowsHtml =
    filteredLedger.length === 0
      ? `<div class="empty-state">No ${walletFilter === "all" ? "" : `${walletFilter} `}transactions yet. Book a session, cancel one, or complete teaching a session to see entries here.</div>`
      : `<div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Type</th>
                <th>Session / Booking ID</th>
                <th>Details &amp; Rule Note</th>
                <th>Credit Delta</th>
              </tr>
            </thead>
            <tbody>
              ${filteredLedger
                .map((tx) => {
                  const sign = tx.amount > 0 ? `+${tx.amount}` : `${tx.amount}`;
                  const cls = tx.amount >= 0 ? "amt-pos" : "amt-neg";
                  const meta = getTxDisplayMeta(tx);
                  return `
                  <tr>
                    <td>${escapeHtml(formatDateTime(tx.createdAt))}</td>
                    <td><span class="badge ${meta.badgeCls}">${escapeHtml(meta.label)}</span></td>
                    <td><code>${escapeHtml(tx.bookingId || "—")}</code></td>
                    <td>
                      <div style="font-weight: 600;">${escapeHtml(tx.description)}</div>
                      <div class="tx-rule-note">${escapeHtml(meta.ruleNote)}</div>
                    </td>
                    <td class="${cls}">${sign} cr</td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>`;

  root.innerHTML = `
    <div class="section-head">
      <h2 class="section-title">${ICONS.coin} Credit Wallet — ${escapeHtml(member.name)}</h2>
      <button type="button" class="btn btn-sm" id="exportCsvBtn">Export Ledger CSV</button>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">${ICONS.coin} Current Balance</div>
        <div class="stat-value" style="color: var(--accent);">${balance} credits</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Starting Credits</div>
        <div class="stat-value">${member.startingCredits} credits</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Net Ledger Change</div>
        <div class="stat-value">${netChange >= 0 ? `+${netChange}` : netChange} credits</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${ICONS.check} Ledger Reconciliation</div>
        <div class="stat-value" style="font-size: 0.98rem; color: var(--success);">
          ${reconciled ? `10 + (${netChange >= 0 ? `+${netChange}` : netChange}) = ${balance} ✓` : "Mismatch"}
        </div>
      </div>
    </div>

    <div class="tx-filter-bar">
      <h3 class="section-title" style="font-size: 1rem;">Transaction &amp; Refund History</h3>
      <div class="tx-filter-pills" role="group" aria-label="Filter transactions by type">
        <button type="button" class="tx-pill ${walletFilter === "all" ? "active" : ""}" data-tx-filter="all">All (${counts.all})</button>
        <button type="button" class="tx-pill ${walletFilter === "booking" ? "active" : ""}" data-tx-filter="booking">Bookings (${counts.booking})</button>
        <button type="button" class="tx-pill ${walletFilter === "refund" ? "active" : ""}" data-tx-filter="refund">Refunds (${counts.refund})</button>
        <button type="button" class="tx-pill ${walletFilter === "earning" ? "active" : ""}" data-tx-filter="earning">Earnings (${counts.earning})</button>
      </div>
    </div>
    ${rowsHtml}
  `;

  root.querySelectorAll("[data-tx-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      walletFilter = btn.dataset.txFilter;
      renderWallet(root);
    });
  });

  document.getElementById("exportCsvBtn").addEventListener("click", () => {
    const csv = exportLedgerCsv(state, member.id);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `skillswap-ledger-${member.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Ledger exported as CSV.", "success");
  });
}

function renderSessions(root) {
  const nowMs = Date.now();
  const memberId = state.currentMemberId;
  const memberById = new Map(state.members.map((m) => [m.id, m]));
  const myBookings = state.bookings
    .filter((b) => b.learnerId === memberId)
    .slice()
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  if (myBookings.length === 0) {
    root.innerHTML = `
      <div class="section-head"><h2 class="section-title">${ICONS.calendar} My Sessions</h2></div>
      <div class="empty-state">
        You haven't booked any sessions yet. Visit the <strong>Skill Marketplace</strong> to book your first session!
      </div>`;
    return;
  }

  root.innerHTML = `
    <div class="section-head">
      <h2 class="section-title">${ICONS.calendar} My Sessions (${myBookings.length})</h2>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Booking ID</th>
            <th>Skill</th>
            <th>Mentor</th>
            <th>Time</th>
            <th>Credits</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${myBookings
            .map((b) => {
              const mentor = memberById.get(b.mentorId);
              const startMs = new Date(b.startTime).getTime();
              const isFullRefund = startMs - nowMs >= 2 * 60 * 60 * 1000;
              const refundPreview = isFullRefund ? b.credits : Math.floor(b.credits * 0.5);
              const statusBadge =
                b.status === "Booked"
                  ? `<span class="badge badge-primary">Booked</span>`
                  : b.status === "Completed"
                  ? `<span class="badge badge-success">${ICONS.check} Completed</span>`
                  : `<span class="badge badge-danger">Cancelled</span>`;

              let actionHtml = `<span style="color: var(--muted); font-size: 0.82rem;">No actions</span>`;
              if (b.status === "Booked") {
                actionHtml = `
                  <button type="button" class="btn btn-sm btn-danger" data-cancel-booking="${b.id}">
                    Cancel (${refundPreview} cr refund)
                  </button>`;
              } else if (b.status === "Completed") {
                if (b.rating === null) {
                  actionHtml = `
                    <div class="rating-stars">
                      <select data-rate-select="${b.id}" aria-label="Select rating for ${escapeHtml(b.skillTitle)}">
                        <option value="5">5 ★</option>
                        <option value="4">4 ★</option>
                        <option value="3">3 ★</option>
                        <option value="2">2 ★</option>
                        <option value="1">1 ★</option>
                      </select>
                      <button type="button" class="btn btn-sm btn-primary" data-rate-btn="${b.id}">Rate</button>
                    </div>`;
                } else {
                  actionHtml = `<span class="badge badge-warning">${ICONS.star} Rated ${b.rating}/5</span>`;
                }
              }

              const countdownHtml =
                b.status === "Booked"
                  ? `<div style="margin-top: 4px;"><span class="countdown-pill" data-countdown-iso="${escapeHtml(b.startTime)}">Calculating...</span></div>
                     ${renderTimeHorizon(b.startTime, b.credits)}`
                  : "";

              return `
              <tr>
                <td><code>${escapeHtml(b.id)}</code></td>
                <td><strong>${escapeHtml(b.skillTitle)}</strong></td>
                <td>${escapeHtml(mentor ? mentor.name : "Unknown")}</td>
                <td>
                  <div>${ICONS.clock} ${escapeHtml(formatDateTime(b.startTime))} (${b.duration}m)</div>
                  ${countdownHtml}
                </td>
                <td>${b.credits} cr</td>
                <td>${statusBadge}</td>
                <td>${actionHtml}</td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  root.querySelectorAll("[data-cancel-booking]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const res = cancelBooking(state, {
        memberId: state.currentMemberId,
        bookingId: btn.dataset.cancelBooking,
        nowMs: Date.now()
      });
      if (!res.ok) {
        showToast(res.error, "error");
        return;
      }
      saveState(res.state);
      showToast(res.message, "success");
      render();
    });
  });

  root.querySelectorAll("[data-rate-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bookingId = btn.dataset.rateBtn;
      const select = root.querySelector(`[data-rate-select="${bookingId}"]`);
      const res = rateBooking(state, {
        memberId: state.currentMemberId,
        bookingId,
        rating: Number(select.value)
      });
      if (!res.ok) {
        showToast(res.error, "error");
        return;
      }
      saveState(res.state);
      showToast(res.message, "success");
      render();
    });
  });
}

function toLocalInputValue(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function renderMentorDesk(root) {
  const nowMs = Date.now();
  const memberId = state.currentMemberId;
  const memberById = new Map(state.members.map((m) => [m.id, m]));
  const myCreatedOffers = state.offers.filter((o) => o.mentorId === memberId);
  const mentorBookings = state.bookings
    .filter((b) => b.mentorId === memberId)
    .slice()
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  const leaderboard = getMentorLeaderboard(state);

  const createdCoursesHtml =
    myCreatedOffers.length === 0
      ? `<div class="empty-state">You haven't created any courses yet. Click <strong>+ Create New Course</strong> to publish one.</div>`
      : `<div style="display: flex; flex-direction: column; gap: 10px;">
          ${myCreatedOffers
            .map((o) => {
              const stats = getOfferStats(o, nowMs);
              const totalBookings = state.bookings.filter((b) => b.offerId === o.id).length;
              const activeCount = state.bookings.filter(
                (b) => b.offerId === o.id && b.status === "Booked"
              ).length;
              const isConfirming = confirmDeleteOfferId === o.id;
              const deleteControls = isConfirming
                ? `<div style="display: flex; gap: 6px; align-items: center;">
                    <button type="button" class="btn btn-sm btn-danger" data-confirm-delete="${o.id}">Confirm Delete</button>
                    <button type="button" class="btn btn-sm" data-cancel-delete="${o.id}">Cancel</button>
                  </div>`
                : `<button type="button" class="btn btn-sm btn-danger" data-request-delete="${o.id}">Delete Offer</button>`;

              return `
              <div class="created-course-row">
                <div>
                  <div style="font-weight: 600; font-size: 0.96rem;">${escapeHtml(o.title)}</div>
                  <div style="font-size: 0.8rem; color: var(--muted); margin-top: 3px;">
                    ${escapeHtml(o.category)} · ${escapeHtml(o.level)} · ${o.duration} min · ${o.creditCost} cr ·
                    ${stats.openSlotsCount} open slot(s) · ${totalBookings} booking(s)${activeCount ? ` (${activeCount} active)` : ""}
                  </div>
                </div>
                ${deleteControls}
              </div>`;
            })
            .join("")}
        </div>`;

  const bookingsHtml =
    mentorBookings.length === 0
      ? `<div class="empty-state">No learners have booked your offers yet.</div>`
      : `<div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Skill</th>
                <th>Learner</th>
                <th>Start Time</th>
                <th>Credits</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${mentorBookings
                .map((b) => {
                  const learner = memberById.get(b.learnerId);
                  const statusBadge =
                    b.status === "Booked"
                      ? `<span class="badge badge-primary">Booked</span>`
                      : b.status === "Completed"
                      ? `<span class="badge badge-success">${ICONS.check} Completed</span>`
                      : `<span class="badge badge-danger">Cancelled</span>`;
                  const isConfirmingDel = confirmDeleteBookingId === b.id;
                  const completeBtn =
                    b.status === "Booked"
                      ? `<button type="button" class="btn btn-sm btn-success" data-complete-booking="${b.id}">${ICONS.check} Mark Completed</button>`
                      : "";
                  const deleteBookingBtn = isConfirmingDel
                    ? `<button type="button" class="btn btn-sm btn-danger" data-confirm-del-booking="${b.id}">Confirm</button>
                       <button type="button" class="btn btn-sm" data-cancel-del-booking="${b.id}">Cancel</button>`
                    : `<button type="button" class="btn btn-sm btn-danger" data-request-del-booking="${b.id}">Delete Booking</button>`;
                  return `
                  <tr>
                    <td><code>${escapeHtml(b.id)}</code></td>
                    <td><strong>${escapeHtml(b.skillTitle)}</strong></td>
                    <td>${escapeHtml(learner ? learner.name : "Unknown")}</td>
                    <td>${ICONS.clock} ${escapeHtml(formatDateTime(b.startTime))}</td>
                    <td>${b.credits} cr</td>
                    <td>${statusBadge}</td>
                    <td>
                      <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
                        ${completeBtn}
                        ${deleteBookingBtn}
                      </div>
                    </td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>`;

  const defaultSlotTime = toLocalInputValue(new Date(Date.now() + 3 * 60 * 60 * 1000));

  root.innerHTML = `
    <div class="section-head">
      <h2 class="section-title">Mentor Desk</h2>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <button type="button" class="btn btn-sm ${!showMyCreatedCourses ? "btn-primary" : ""}" id="showDeskWorkspaceBtn">
          + Create &amp; Bookings
        </button>
        <button type="button" class="btn btn-sm ${showMyCreatedCourses ? "btn-primary" : ""}" id="toggleMyCoursesBtn">
          My Created Courses (${myCreatedOffers.length})
        </button>
      </div>
    </div>

    ${
      showMyCreatedCourses
        ? `<section class="card" style="margin-bottom: 20px;">
            <div class="section-head" style="margin-bottom: 8px;">
              <h3 style="font-size: 1rem;">Courses Created by You (${myCreatedOffers.length})</h3>
              <span style="font-size: 0.78rem; color: var(--muted);">Courses with active Booked sessions cannot be deleted until completed or cancelled.</span>
            </div>
            ${createdCoursesHtml}
          </section>`
        : `<div class="desk-grid">
      <section class="card">
        <h3 style="font-size: 1.05rem;">Create a Skill Offer</h3>
        <form id="createOfferForm">
          <div class="form-group">
            <label for="offerTitle">Skill Title</label>
            <input type="text" id="offerTitle" placeholder="e.g., Intro to TypeScript" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="offerCategory">Category</label>
              <select id="offerCategory">
                ${VALID_CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label for="offerLevel">Level</label>
              <select id="offerLevel">
                ${VALID_LEVELS.map((l) => `<option value="${l}">${l}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="offerDuration">Duration</label>
              <select id="offerDuration">
                ${VALID_DURATIONS.map((d) => `<option value="${d}">${d} minutes</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label for="offerCost">Credit Cost (1–5)</label>
              <input type="number" id="offerCost" min="1" max="5" value="2" required />
            </div>
          </div>
          <div class="form-group">
            <label for="slotPicker">Add Time Slot(s)</label>
            <div style="display: flex; gap: 8px;">
              <input type="datetime-local" id="slotPicker" value="${defaultSlotTime}" style="flex: 1;" />
              <button type="button" class="btn btn-sm" id="addSlotBtn">+ Add Slot</button>
            </div>
            <div class="slot-chip-list" id="draftSlotsList"></div>
          </div>
          <div id="offerFormError"></div>
          <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 8px;">Publish Skill Offer</button>
        </form>
      </section>

      <div style="display: flex; flex-direction: column; gap: 18px;">
        <section>
          <h3 style="font-size: 1.05rem; margin-bottom: 10px;">Bookings on Your Offers (${mentorBookings.length})</h3>
          ${bookingsHtml}
        </section>

        <section class="card">
          <div class="section-head" style="margin-bottom: 8px;">
            <h3 style="font-size: 1rem;">My Created Offers (${myCreatedOffers.length})</h3>
            <span style="font-size: 0.76rem; color: var(--muted);">Active bookings must be completed, cancelled, or deleted before removing an offer.</span>
          </div>
          ${createdCoursesHtml}
        </section>

        ${renderLeaderboardSection("Top Mentors Leaderboard")}
      </div>
    </div>`
    }
  `;

  document.getElementById("showDeskWorkspaceBtn").addEventListener("click", () => {
    showMyCreatedCourses = false;
    confirmDeleteOfferId = null;
    renderMentorDesk(root);
  });

  document.getElementById("toggleMyCoursesBtn").addEventListener("click", () => {
    showMyCreatedCourses = true;
    confirmDeleteOfferId = null;
    renderMentorDesk(root);
  });

  root.querySelectorAll("[data-request-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      confirmDeleteOfferId = btn.dataset.requestDelete;
      renderMentorDesk(root);
    });
  });
  root.querySelectorAll("[data-cancel-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      confirmDeleteOfferId = null;
      renderMentorDesk(root);
    });
  });
  root.querySelectorAll("[data-confirm-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const res = deleteOffer(state, {
        mentorId: state.currentMemberId,
        offerId: btn.dataset.confirmDelete
      });
      confirmDeleteOfferId = null;
      if (!res.ok) {
        showToast(res.error, "error");
        renderMentorDesk(root);
        return;
      }
      saveState(res.state);
      showToast(res.message, "success");
      render();
    });
  });

  if (showMyCreatedCourses) {
    return;
  }

  root.querySelectorAll("[data-request-del-booking]").forEach((btn) => {
    btn.addEventListener("click", () => {
      confirmDeleteBookingId = btn.dataset.requestDelBooking;
      renderMentorDesk(root);
    });
  });
  root.querySelectorAll("[data-cancel-del-booking]").forEach((btn) => {
    btn.addEventListener("click", () => {
      confirmDeleteBookingId = null;
      renderMentorDesk(root);
    });
  });
  root.querySelectorAll("[data-confirm-del-booking]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const res = deleteMentorBooking(state, {
        mentorId: state.currentMemberId,
        bookingId: btn.dataset.confirmDelBooking,
        nowMs: Date.now()
      });
      confirmDeleteBookingId = null;
      if (!res.ok) {
        showToast(res.error, "error");
        renderMentorDesk(root);
        return;
      }
      saveState(res.state);
      showToast(res.message, "success");
      render();
    });
  });

  function renderDraftSlots() {
    const list = document.getElementById("draftSlotsList");
    if (draftSlots.length === 0) {
      list.innerHTML = `<span style="font-size: 0.78rem; color: var(--muted);">No slots added yet (at least 1 required).</span>`;
      return;
    }
    list.innerHTML = draftSlots
      .map(
        (iso, idx) => `
      <span class="slot-chip">
        ${escapeHtml(formatDateTime(iso))}
        <button type="button" data-remove-slot="${idx}" aria-label="Remove slot">×</button>
      </span>`
      )
      .join("");
    list.querySelectorAll("[data-remove-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        draftSlots.splice(Number(btn.dataset.removeSlot), 1);
        renderDraftSlots();
      });
    });
  }

  renderDraftSlots();

  document.getElementById("addSlotBtn").addEventListener("click", () => {
    const raw = document.getElementById("slotPicker").value;
    const errBox = document.getElementById("offerFormError");
    errBox.innerHTML = "";
    if (!raw) {
      errBox.innerHTML = `<div class="inline-error">${ICONS.alert} Please pick a date and time first.</div>`;
      return;
    }
    const ms = new Date(raw).getTime();
    if (Number.isNaN(ms) || ms <= Date.now()) {
      errBox.innerHTML = `<div class="inline-error">${ICONS.alert} Time slot must be in the future.</div>`;
      return;
    }
    const iso = new Date(ms).toISOString();
    if (draftSlots.includes(iso)) {
      errBox.innerHTML = `<div class="inline-error">${ICONS.alert} That time slot is already added.</div>`;
      return;
    }
    draftSlots.push(iso);
    renderDraftSlots();
  });

  document.getElementById("createOfferForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const res = createOffer(state, {
      mentorId: state.currentMemberId,
      title: document.getElementById("offerTitle").value,
      category: document.getElementById("offerCategory").value,
      level: document.getElementById("offerLevel").value,
      duration: document.getElementById("offerDuration").value,
      creditCost: document.getElementById("offerCost").value,
      slotStartTimes: draftSlots,
      nowMs: Date.now()
    });
    const errBox = document.getElementById("offerFormError");
    if (!res.ok) {
      errBox.innerHTML = `<div class="inline-error">${ICONS.alert} ${escapeHtml(res.error)}</div>`;
      showToast(res.error, "error");
      return;
    }
    draftSlots = [];
    saveState(res.state);
    showToast(res.message, "success");
    render();
  });

  root.querySelectorAll("[data-complete-booking]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const res = completeBooking(state, {
        mentorId: state.currentMemberId,
        bookingId: btn.dataset.completeBooking,
        nowMs: Date.now()
      });
      if (!res.ok) {
        showToast(res.error, "error");
        return;
      }
      saveState(res.state);
      showToast(res.message, "success");
      render();
    });
  });
}

function openBookingModal(offerId, feedbackHtml = "") {
  modalOfferId = offerId;
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) return;
  const mentor = getMember(state, offer.mentorId);
  const activeMember = getMember(state, state.currentMemberId);
  const memberBalance = getMemberBalance(state, state.currentMemberId);
  const activeBookingsCount = getActiveBookingsForMember(state, state.currentMemberId).length;
  const nowMs = Date.now();
  const details = getOfferDetails(offer);

  const openCount = offer.slots.filter(
    (s) => s.bookedBy === null && new Date(s.startTime).getTime() > nowMs
  ).length;
  const ratingText =
    offer.ratings.length > 0
      ? `★ ${(offer.ratings.reduce((a, b) => a + b, 0) / offer.ratings.length).toFixed(1)} (${offer.ratings.length})`
      : "New";

  document.getElementById("folioModalBadges").innerHTML = `
    <span class="badge badge-primary">${getCategorySvg(offer.category, "inline-icon")} ${escapeHtml(offer.category)}</span>
    <span class="badge">${escapeHtml(offer.level)}</span>
    <span class="badge">${ICONS.clock} ${offer.duration} min</span>
    <span class="badge">${ICONS.coin} ${offer.creditCost} cr</span>
    <span class="badge ${openCount === 0 ? "badge-danger" : "badge-success"}">${openCount === 0 ? "Fully Booked" : `${openCount} open`}</span>
  `;

  document.getElementById("bookingModalTitle").textContent = offer.title;
  document.getElementById("bookingModalSub").textContent =
    `Mentor: ${mentor ? mentor.name : "Unknown"} · Rating: ${ratingText}`;

  document.getElementById("folioEditorialDetails").innerHTML = `
    <blockquote class="folio-quote">
      “A focused ${offer.duration}-minute peer session with ${escapeHtml(mentor ? mentor.name : "your mentor")} — ${escapeHtml(details.learnOutcomes[0])}.”
    </blockquote>
    <div class="folio-editorial">
      <div class="folio-box">
        <div class="folio-box-title">What You'll Learn</div>
        <ul class="folio-list">
          ${details.learnOutcomes
            .map((item) => `<li><span style="color: var(--success);">${ICONS.check}</span><span>${escapeHtml(item)}</span></li>`)
            .join("")}
        </ul>
      </div>
      <div class="folio-box">
        <div class="folio-box-title">Instruments / Tools Required</div>
        <ul class="folio-list">
          ${details.toolsRequired
            .map((tool) => `<li><span style="color: var(--muted);">${ICONS.tool}</span><span>${escapeHtml(tool)}</span></li>`)
            .join("")}
        </ul>
      </div>
    </div>
    <div class="folio-box" style="margin-bottom: 12px;">
      <div class="folio-box-title">How the Session Works</div>
      <div style="font-size: 0.8rem; color: var(--muted); line-height: 1.55;">
        1-on-1 live ${offer.duration}-minute session (${offer.creditCost} credit${offer.creditCost === 1 ? "" : "s"}). Credits are deducted on booking and held until the mentor marks the session Completed after start time. Cancelling ≥ 2h prior gives a 100% refund; &lt; 2h gives 50% rounded down.
      </div>
    </div>
  `;

  const myBookedOnOffer = state.bookings.find(
    (b) =>
      b.offerId === offer.id &&
      b.learnerId === state.currentMemberId &&
      b.status === "Booked"
  );

  const bookedCountdownBanner = myBookedOnOffer
    ? `<div class="folio-box" style="margin-bottom: 12px; border-color: rgba(61, 214, 140, 0.35);">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;">
          <span style="font-size: 0.82rem;">Time-Horizon Session Deck (<code>${escapeHtml(myBookedOnOffer.id)}</code>)</span>
          <span class="countdown-pill" data-countdown-iso="${escapeHtml(myBookedOnOffer.startTime)}">Calculating...</span>
        </div>
        ${renderTimeHorizon(myBookedOnOffer.startTime, myBookedOnOffer.credits)}
      </div>`
    : "";

  document.getElementById("bookingModalFeedback").innerHTML = `
    <div class="modal-context-bar">
      <span>Booking as: <strong>${escapeHtml(activeMember ? activeMember.name : "")}</strong></span>
      <span>Balance: <strong>${memberBalance} cr</strong> · Active: <strong>${activeBookingsCount}/3</strong></span>
    </div>
    ${bookedCountdownBanner}
    ${feedbackHtml}
  `;

  const activeLearnerBookings = getActiveBookingsForMember(state, state.currentMemberId);
  const slotsEl = document.getElementById("bookingModalSlots");
  slotsEl.innerHTML = offer.slots
    .map((slot) => {
      const startMs = new Date(slot.startTime).getTime();
      const endMs = startMs + offer.duration * 60 * 1000;
      const isPast = startMs <= nowMs;
      const isTaken = slot.bookedBy !== null;
      const overlapsActive =
        !isPast &&
        !isTaken &&
        activeLearnerBookings.some((b) => {
          const bStart = new Date(b.startTime).getTime();
          const bEnd = bStart + b.duration * 60 * 1000;
          return startMs < bEnd && endMs > bStart;
        });

      const statusText = isTaken
        ? "Already Booked"
        : isPast
        ? "Past Slot"
        : overlapsActive
        ? "Overlaps Active Booking"
        : "Available";
      const badgeCls =
        isTaken || isPast
          ? "badge-danger"
          : overlapsActive
          ? "badge-warning"
          : "badge-success";
      const slotCountdown = !isPast
        ? `<span class="countdown-pill" data-countdown-iso="${escapeHtml(slot.startTime)}">Calculating...</span>`
        : "";
      return `
      <div class="slot-row">
        <div>
          <div style="font-weight: 600;">${ICONS.clock} ${escapeHtml(formatDateTime(slot.startTime))}</div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 5px; align-items: center;">
            <span class="badge ${badgeCls}">${statusText}</span>
            ${slotCountdown}
          </div>
        </div>
        <button
          type="button"
          class="btn btn-sm ${isTaken || isPast || overlapsActive ? "" : "btn-primary"}"
          data-book-slot="${slot.id}"
        >Book Slot</button>
      </div>`;
    })
    .join("");

  updateLiveClockAndCountdowns();

  slotsEl.querySelectorAll("[data-book-slot]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const res = bookSlot(state, {
        memberId: state.currentMemberId,
        offerId: offer.id,
        slotId: btn.dataset.bookSlot,
        nowMs: Date.now()
      });
      if (!res.ok) {
        showToast(res.error, "error");
        openBookingModal(
          offer.id,
          `<div class="inline-error">${ICONS.alert} ${escapeHtml(res.error)}</div>`
        );
        return;
      }
      saveState(res.state);
      showToast(res.message, "success");
      render();
      openBookingModal(
        offer.id,
        `<div class="inline-success">
          ${ICONS.check} <span><strong>Booking Confirmed!</strong> ID: <code>${escapeHtml(res.booking.id)}</code> · -${res.booking.credits} credit(s) deducted.</span>
        </div>`
      );
    });
  });

  const backdrop = document.getElementById("bookingModalBackdrop");
  backdrop.classList.remove("hidden");
  requestAnimationFrame(() => {
    backdrop.classList.add("open");
  });
}

function closeBookingModal() {
  modalOfferId = null;
  const backdrop = document.getElementById("bookingModalBackdrop");
  if (backdrop.classList.contains("hidden")) return;
  backdrop.classList.remove("open");
  const folio = document.getElementById("folioModal");
  const hideTimer = setTimeout(() => {
    backdrop.classList.add("hidden");
  }, 560);
  folio.addEventListener(
    "transitionend",
    (e) => {
      if (e.propertyName === "transform" && !backdrop.classList.contains("open")) {
        clearTimeout(hideTimer);
        backdrop.classList.add("hidden");
      }
    },
    { once: true }
  );
}

function render() {
  renderHeader();
  const root = document.getElementById("viewRoot");
  if (activeTab === "marketplace") renderMarketplace(root);
  else if (activeTab === "wallet") renderWallet(root);
  else if (activeTab === "sessions") renderSessions(root);
  else if (activeTab === "mentor") renderMentorDesk(root);
  updateLiveClockAndCountdowns();
}

// Global event wiring
document.getElementById("memberSelect").addEventListener("change", (e) => {
  saveState({ ...state, currentMemberId: e.target.value });
  draftSlots = [];
  closeBookingModal();
  render();
});

document.querySelectorAll(".nav-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTab = btn.dataset.tab;
    render();
  });
});

function triggerResetDemo() {
  draftSlots = [];
  closeBookingModal();
  saveState(createInitialState());
  showToast("Demo data restored to initial state.", "success");
  render();
}

document.getElementById("resetDemoBtn").addEventListener("click", triggerResetDemo);
document.getElementById("footerResetBtn").addEventListener("click", triggerResetDemo);

document.getElementById("closeModalBtn").addEventListener("click", closeBookingModal);
document.getElementById("bookingModalBackdrop").addEventListener("click", (e) => {
  if (e.target.id === "bookingModalBackdrop") closeBookingModal();
});
document.getElementById("toastCloseBtn").addEventListener("click", () => {
  document.getElementById("toast").classList.add("hidden");
});

function goToMarketplace() {
  if (activeTab !== "marketplace") {
    activeTab = "marketplace";
    render();
  }
  document.getElementById("viewRoot").scrollIntoView({ behavior: "smooth" });
}

document.getElementById("heroBrowseBtn").addEventListener("click", goToMarketplace);

document.getElementById("heroCreateOfferBtn").addEventListener("click", () => {
  activeTab = "mentor";
  render();
  document.getElementById("viewRoot").scrollIntoView({ behavior: "smooth" });
});

document.querySelectorAll("[data-footer-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTab = btn.dataset.footerTab;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// Close folio on Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeBookingModal();
});

render();
setInterval(updateLiveClockAndCountdowns, 1000);
