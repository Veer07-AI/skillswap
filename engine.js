/**
 * Centralized business logic for SkillSwap.
 * Keeping all booking, cancellation, completion, rating, and wallet rules
 * in one pure module guarantees that balances and ledgers never disagree.
 */

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export const VALID_LEVELS = ["Beginner", "Intermediate", "Advanced"];
export const VALID_DURATIONS = [30, 60];
export const VALID_CATEGORIES = [
  "Programming",
  "Design",
  "Music",
  "Gaming",
  "Languages",
  "Academics",
  "Career"
];

export function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

export function getMember(state, memberId) {
  return state.members.find((m) => m.id === memberId) || null;
}

export function getMemberLedger(state, memberId) {
  return state.ledger
    .filter((tx) => tx.memberId === memberId)
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/**
 * Single source of truth for wallet balance:
 * balance = startingCredits (10) + sum(all ledger entries for member).
 */
export function getMemberBalance(state, memberId) {
  const member = getMember(state, memberId);
  if (!member) return 0;
  const ledgerSum = state.ledger
    .filter((tx) => tx.memberId === memberId)
    .reduce((sum, tx) => sum + tx.amount, 0);
  return member.startingCredits + ledgerSum;
}

export function getActiveBookingsForMember(state, memberId) {
  return state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === "Booked"
  );
}

export function getOfferStats(offer, nowMs = Date.now()) {
  const count = offer.ratings.length;
  const averageRating =
    count > 0
      ? Math.round((offer.ratings.reduce((s, r) => s + r, 0) / count) * 10) / 10
      : 0;
  const openSlots = offer.slots.filter(
    (slot) => slot.bookedBy === null && new Date(slot.startTime).getTime() > nowMs
  );
  return {
    averageRating,
    ratingCount: count,
    openSlotsCount: openSlots.length,
    isFullyBooked: openSlots.length === 0
  };
}

export function filterAndSortOffers(
  state,
  { search = "", category = "All", level = "All", sortBy = "rating-desc", nowMs = Date.now() } = {}
) {
  const query = search.trim().toLowerCase();
  const memberById = new Map(state.members.map((m) => [m.id, m]));

  const enriched = state.offers
    .map((offer) => {
      const mentor = memberById.get(offer.mentorId);
      const stats = getOfferStats(offer, nowMs);
      return {
        ...offer,
        mentorName: mentor ? mentor.name : "Unknown Mentor",
        ...stats
      };
    })
    .filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (level !== "All" && item.level !== level) return false;
      if (query) {
        const hay = `${item.title} ${item.mentorName} ${item.category}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

  enriched.sort((a, b) => {
    if (sortBy === "cost-asc") return a.creditCost - b.creditCost || b.averageRating - a.averageRating;
    if (sortBy === "cost-desc") return b.creditCost - a.creditCost || b.averageRating - a.averageRating;
    if (sortBy === "rating-asc") return a.averageRating - b.averageRating || a.creditCost - b.creditCost;
    // Default: rating-desc
    return b.averageRating - a.averageRating || a.creditCost - b.creditCost;
  });

  return enriched;
}

export function bookSlot(state, { memberId, offerId, slotId, nowMs = Date.now() }) {
  const member = getMember(state, memberId);
  if (!member) return { ok: false, error: "Selected member not found." };

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) return { ok: false, error: "Skill offer not found." };

  // Block 5: Cannot book own offer
  if (offer.mentorId === memberId) {
    return { ok: false, error: "You cannot book your own skill offer." };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) return { ok: false, error: "Time slot not found." };

  const slotStartMs = new Date(slot.startTime).getTime();
  const slotEndMs = slotStartMs + offer.duration * 60 * 1000;

  // Block 2: Slot already taken or in the past
  if (slot.bookedBy !== null) {
    return { ok: false, error: "Slot unavailable: this time slot is already booked." };
  }
  if (Number.isNaN(slotStartMs) || slotStartMs <= nowMs) {
    return { ok: false, error: "Slot unavailable: this time slot is in the past." };
  }

  // Block 3: Max 3 active bookings per learner
  const activeBookings = getActiveBookingsForMember(state, memberId);
  if (activeBookings.length >= 3) {
    return {
      ok: false,
      error: "Booking limit reached: you already have 3 active bookings."
    };
  }

  // Block 4: Overlapping session time
  const overlapping = activeBookings.find((b) => {
    const bStart = new Date(b.startTime).getTime();
    const bEnd = bStart + b.duration * 60 * 1000;
    return slotStartMs < bEnd && slotEndMs > bStart;
  });
  if (overlapping) {
    return {
      ok: false,
      error: `Time overlap: this slot overlaps with your booked session "${overlapping.skillTitle}".`
    };
  }

  // Block 1: Enough credits
  const balance = getMemberBalance(state, memberId);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      error: `Not enough credits: you have ${balance} credits, but this session costs ${offer.creditCost}.`
    };
  }

  const next = cloneState(state);
  const targetOffer = next.offers.find((o) => o.id === offerId);
  const targetSlot = targetOffer.slots.find((s) => s.id === slotId);
  targetSlot.bookedBy = memberId;

  const bookingId = `BK-${next.nextBookingSeq++}`;
  const txId = `TX-${next.nextTxSeq++}`;
  const createdAt = new Date(nowMs).toISOString();

  const booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId: memberId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    startTime: slot.startTime,
    duration: offer.duration,
    credits: offer.creditCost,
    status: "Booked",
    rating: null,
    createdAt
  };

  next.bookings.push(booking);
  next.ledger.push({
    id: txId,
    memberId,
    type: "booking",
    amount: -offer.creditCost,
    bookingId,
    description: `Booked: ${offer.title}`,
    ruleNote: "Booked slot — credits deducted immediately",
    createdAt
  });

  return {
    ok: true,
    state: next,
    booking,
    message: `Booking confirmed! ID: ${bookingId} (-${offer.creditCost} credits).`
  };
}

export function cancelBooking(state, { memberId, bookingId, nowMs = Date.now() }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) return { ok: false, error: "Booking not found." };
  if (booking.learnerId !== memberId) {
    return { ok: false, error: "Only the learner who booked this session can cancel it." };
  }
  if (booking.status !== "Booked") {
    return {
      ok: false,
      error: `Cannot cancel: session is already ${booking.status}.`
    };
  }

  const startMs = new Date(booking.startTime).getTime();
  const timeUntilStart = startMs - nowMs;
  const isFullRefund = timeUntilStart >= TWO_HOURS_MS;
  const refundAmount = isFullRefund
    ? booking.credits
    : Math.floor(booking.credits * 0.5);

  const next = cloneState(state);
  const targetBooking = next.bookings.find((b) => b.id === bookingId);
  targetBooking.status = "Cancelled";

  // Free the slot so it becomes available again
  const targetOffer = next.offers.find((o) => o.id === booking.offerId);
  if (targetOffer) {
    const targetSlot = targetOffer.slots.find((s) => s.id === booking.slotId);
    if (targetSlot) targetSlot.bookedBy = null;
  }

  const txId = `TX-${next.nextTxSeq++}`;
  const ruleLabel = isFullRefund ? "100% refund (>=2h notice)" : "50% refund (<2h notice)";
  const ruleNote = isFullRefund
    ? `Cancelled >= 2h before start: 100% refunded (${refundAmount} cr)`
    : `Cancelled < 2h before start: 50% of ${booking.credits} cr rounded down = ${refundAmount} cr`;
  next.ledger.push({
    id: txId,
    memberId,
    type: "refund",
    refundKind: isFullRefund ? "full" : "partial",
    amount: refundAmount,
    bookingId,
    description: `Cancelled (${ruleLabel}): ${booking.skillTitle}`,
    ruleNote,
    createdAt: new Date(nowMs).toISOString()
  });

  return {
    ok: true,
    state: next,
    refundAmount,
    isFullRefund,
    message: `Session ${bookingId} cancelled. ${refundAmount} credit(s) refunded (${ruleLabel}), and the slot is open again.`
  };
}

export function completeBooking(state, { mentorId, bookingId, nowMs = Date.now() }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) return { ok: false, error: "Booking not found." };
  if (booking.mentorId !== mentorId) {
    return { ok: false, error: "Only the session mentor can mark it as Completed." };
  }
  if (booking.status === "Cancelled") {
    return { ok: false, error: "Cannot complete a Cancelled session." };
  }
  if (booking.status === "Completed") {
    return { ok: false, error: "This session is already Completed." };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (nowMs < startMs) {
    return {
      ok: false,
      error: "Cannot mark as Completed before the session start time."
    };
  }

  const next = cloneState(state);
  const targetBooking = next.bookings.find((b) => b.id === bookingId);
  targetBooking.status = "Completed";

  const txId = `TX-${next.nextTxSeq++}`;
  next.ledger.push({
    id: txId,
    memberId: mentorId,
    type: "earning",
    amount: booking.credits,
    bookingId,
    description: `Completed teaching: ${booking.skillTitle}`,
    ruleNote: "Completed after start time — credits transferred to mentor",
    createdAt: new Date(nowMs).toISOString()
  });

  return {
    ok: true,
    state: next,
    message: `Session ${bookingId} marked Completed! +${booking.credits} credits added to your wallet.`
  };
}

export function rateBooking(state, { memberId, bookingId, rating }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) return { ok: false, error: "Booking not found." };
  if (booking.learnerId !== memberId) {
    return { ok: false, error: "Only the learner can rate this session." };
  }
  if (booking.status !== "Completed") {
    return { ok: false, error: "You can only rate a session after it is Completed." };
  }
  if (booking.rating !== null) {
    return { ok: false, error: "You have already rated this completed session." };
  }
  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return { ok: false, error: "Rating must be a whole number from 1 to 5." };
  }

  const next = cloneState(state);
  const targetBooking = next.bookings.find((b) => b.id === bookingId);
  targetBooking.rating = numericRating;

  const targetOffer = next.offers.find((o) => o.id === booking.offerId);
  if (targetOffer) {
    targetOffer.ratings.push(numericRating);
  }

  return {
    ok: true,
    state: next,
    message: `Thanks! You rated "${booking.skillTitle}" ${numericRating}/5.`
  };
}

export function createOffer(
  state,
  { mentorId, title, category, level, duration, creditCost, slotStartTimes, nowMs = Date.now() }
) {
  const cleanTitle = (title || "").trim();
  const cleanCategory = (category || "").trim();
  const cleanLevel = (level || "").trim();
  const numDuration = Number(duration);
  const numCost = Number(creditCost);

  if (!cleanTitle || cleanTitle.length < 3) {
    return { ok: false, error: "Please enter a skill title (at least 3 characters)." };
  }
  if (!VALID_CATEGORIES.includes(cleanCategory)) {
    return { ok: false, error: "Please select a valid category." };
  }
  if (!VALID_LEVELS.includes(cleanLevel)) {
    return { ok: false, error: "Please select a valid level (Beginner, Intermediate, or Advanced)." };
  }
  if (!VALID_DURATIONS.includes(numDuration)) {
    return { ok: false, error: "Duration must be 30 or 60 minutes." };
  }
  if (!Number.isInteger(numCost) || numCost < 1 || numCost > 5) {
    return { ok: false, error: "Credit cost must be between 1 and 5 credits." };
  }
  if (!Array.isArray(slotStartTimes) || slotStartTimes.length === 0) {
    return { ok: false, error: "Please add at least one valid time slot." };
  }

  const normalizedSlots = [];
  const seen = new Set();
  for (const raw of slotStartTimes) {
    const ms = new Date(raw).getTime();
    if (Number.isNaN(ms) || ms <= nowMs) {
      return { ok: false, error: "All time slots must be valid future dates and times." };
    }
    const iso = new Date(ms).toISOString();
    if (seen.has(iso)) {
      return { ok: false, error: "Duplicate time slots are not allowed." };
    }
    seen.add(iso);
    normalizedSlots.push(iso);
  }

  const next = cloneState(state);
  const offerId = `off-${next.nextOfferSeq++}`;
  const offer = {
    id: offerId,
    title: cleanTitle,
    mentorId,
    category: cleanCategory,
    level: cleanLevel,
    duration: numDuration,
    creditCost: numCost,
    ratings: [],
    slots: normalizedSlots.map((iso) => ({
      id: `slot-${next.nextSlotSeq++}`,
      startTime: iso,
      bookedBy: null
    }))
  };

  next.offers.unshift(offer);

  return {
    ok: true,
    state: next,
    offer,
    message: `Offer "${cleanTitle}" published with ${offer.slots.length} time slot(s).`
  };
}

export function deleteOffer(state, { mentorId, offerId }) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) return { ok: false, error: "Course offer not found." };
  if (offer.mentorId !== mentorId) {
    return { ok: false, error: "Only the mentor who created this course can delete it." };
  }

  const activeBookings = state.bookings.filter(
    (b) => b.offerId === offerId && b.status === "Booked"
  );
  if (activeBookings.length > 0) {
    return {
      ok: false,
      error: `Cannot delete "${offer.title}": it has ${activeBookings.length} active Booked session(s). Complete or cancel them first.`
    };
  }

  const next = cloneState(state);
  next.offers = next.offers.filter((o) => o.id !== offerId);

  return {
    ok: true,
    state: next,
    message: `Course "${offer.title}" deleted.`
  };
}

export function deleteMentorBooking(state, { mentorId, bookingId, nowMs = Date.now() }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) return { ok: false, error: "Booking not found." };
  if (booking.mentorId !== mentorId) {
    return { ok: false, error: "Only the session mentor can delete this booking." };
  }

  const next = cloneState(state);

  if (booking.status === "Booked") {
    const targetOffer = next.offers.find((o) => o.id === booking.offerId);
    if (targetOffer) {
      const targetSlot = targetOffer.slots.find((s) => s.id === booking.slotId);
      if (targetSlot) targetSlot.bookedBy = null;
    }

    const txId = `TX-${next.nextTxSeq++}`;
    next.ledger.push({
      id: txId,
      memberId: booking.learnerId,
      type: "refund",
      refundKind: "full",
      amount: booking.credits,
      bookingId: booking.id,
      description: `Booking removed by mentor: ${booking.skillTitle}`,
      ruleNote: "Mentor removed active booking — 100% refunded to learner",
      createdAt: new Date(nowMs).toISOString()
    });
  }

  next.bookings = next.bookings.filter((b) => b.id !== bookingId);

  return {
    ok: true,
    state: next,
    refundedLearner: booking.status === "Booked" ? booking.credits : 0,
    message:
      booking.status === "Booked"
        ? `Booking ${bookingId} deleted. Slot reopened and ${booking.credits} credit(s) refunded to learner.`
        : `Booking ${bookingId} record removed.`
  };
}

export function getRecommendedOffers(state, memberId, nowMs = Date.now()) {
  const memberOfferIds = new Set(
    state.bookings.filter((b) => b.learnerId === memberId).map((b) => b.offerId)
  );
  const bookedCategories = new Set(
    state.offers
      .filter((o) => memberOfferIds.has(o.id))
      .map((o) => o.category)
  );

  const candidates = filterAndSortOffers(state, { sortBy: "rating-desc", nowMs }).filter(
    (o) => o.mentorId !== memberId && !o.isFullyBooked
  );

  if (bookedCategories.size === 0) {
    return candidates.slice(0, 3);
  }

  const matching = candidates.filter((o) => bookedCategories.has(o.category));
  return (matching.length > 0 ? matching : candidates).slice(0, 3);
}

export function getMentorLeaderboard(state) {
  return state.members
    .map((m) => {
      const completedCount = state.bookings.filter(
        (b) => b.mentorId === m.id && b.status === "Completed"
      ).length;
      const creditsEarned = state.ledger
        .filter((tx) => tx.memberId === m.id && tx.type === "earning")
        .reduce((sum, tx) => sum + tx.amount, 0);
      const mentorOffers = state.offers.filter((o) => o.mentorId === m.id);
      const allRatings = mentorOffers.flatMap((o) => o.ratings);
      const avgRating =
        allRatings.length > 0
          ? Math.round((allRatings.reduce((s, r) => s + r, 0) / allRatings.length) * 10) / 10
          : 0;
      return {
        id: m.id,
        name: m.name,
        completedCount,
        avgRating,
        offerCount: mentorOffers.length,
        creditsEarned
      };
    })
    .sort(
      (a, b) =>
        b.completedCount - a.completedCount ||
        b.avgRating - a.avgRating ||
        b.creditsEarned - a.creditsEarned
    );
}

export function exportLedgerCsv(state, memberId) {
  const rows = getMemberLedger(state, memberId);
  const header = "Transaction ID,Date,Type,Amount,Booking ID,Description";
  const lines = rows.map((tx) => {
    const desc = `"${String(tx.description).replace(/"/g, '""')}"`;
    return [tx.id, tx.createdAt, tx.type, tx.amount, tx.bookingId || "", desc].join(",");
  });
  return [header, ...lines].join("\n");
}
