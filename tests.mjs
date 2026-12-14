import assert from "node:assert/strict";
import { createInitialState } from "./seed.js";
import {
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  deleteMentorBooking,
  deleteOffer,
  exportLedgerCsv,
  filterAndSortOffers,
  getMemberBalance,
  getMemberLedger,
  getOfferStats,
  rateBooking
} from "./engine.js";

const HOUR_MS = 60 * 60 * 1000;
const nowMs = Date.UTC(2026, 11, 14, 12, 0, 0);

function assertLedgerReconciles(state) {
  for (const m of state.members) {
    const expected =
      m.startingCredits +
      state.ledger
        .filter((tx) => tx.memberId === m.id)
        .reduce((sum, tx) => sum + tx.amount, 0);
    assert.equal(
      getMemberBalance(state, m.id),
      expected,
      `Ledger mismatch for ${m.id}`
    );
  }
}

// 1. Seed checks
let state = createInitialState(nowMs);
assert.ok(state.offers.length >= 12, "Must have at least 12 offers");
assert.equal(getMemberBalance(state, "m-aarav"), 10, "Aarav starts with 10 credits");
assertLedgerReconciles(state);

// Fully booked offer check (off-8 has 1 slot booked by m-sana)
const off8 = state.offers.find((o) => o.id === "off-8");
assert.equal(getOfferStats(off8, nowMs).isFullyBooked, true);
const bookedAttempt = bookSlot(state, {
  memberId: "m-aarav",
  offerId: "off-8",
  slotId: "slot-8-1",
  nowMs
});
assert.equal(bookedAttempt.ok, false);
assert.match(bookedAttempt.error, /already booked/i);

// 2. Book a 3-credit session with 10 credits -> balance becomes 7, ledger entry added
const resBook1 = bookSlot(state, {
  memberId: "m-aarav",
  offerId: "off-10",
  slotId: "slot-10-1",
  nowMs
});
assert.equal(resBook1.ok, true);
state = resBook1.state;
assert.equal(getMemberBalance(state, "m-aarav"), 7);
assert.equal(getMemberLedger(state, "m-aarav")[0].amount, -3);
assertLedgerReconciles(state);

// 3. Book your own offer -> blocked
const resOwn = bookSlot(state, {
  memberId: "m-aarav",
  offerId: "off-1",
  slotId: "slot-1-1",
  nowMs
});
assert.equal(resOwn.ok, false);
assert.match(resOwn.error, /own skill offer/i);

// 4. Book a slot already taken -> blocked
const resTaken = bookSlot(state, {
  memberId: "m-kabir",
  offerId: "off-10",
  slotId: "slot-10-1",
  nowMs
});
assert.equal(resTaken.ok, false);
assert.match(resTaken.error, /already booked/i);

// 5. Book a 5-credit session with 4 credits -> blocked
// Aarav has 7 credits; book off-13 (3 credits) -> leaves 4 credits, then try off-6 (5 credits)
const resBook2 = bookSlot(state, {
  memberId: "m-aarav",
  offerId: "off-13",
  slotId: "slot-13-1",
  nowMs
});
assert.equal(resBook2.ok, true);
state = resBook2.state;
assert.equal(getMemberBalance(state, "m-aarav"), 4);

const resTooExpensive = bookSlot(state, {
  memberId: "m-aarav",
  offerId: "off-6",
  slotId: "slot-6-1",
  nowMs
});
assert.equal(resTooExpensive.ok, false);
assert.match(resTooExpensive.error, /not enough credits/i);

// 6. Hold 3 active bookings and try a fourth -> blocked
const resBook3 = bookSlot(state, {
  memberId: "m-aarav",
  offerId: "off-5",
  slotId: "slot-5-1",
  nowMs
});
assert.equal(resBook3.ok, true);
state = resBook3.state;

const resFourth = bookSlot(state, {
  memberId: "m-aarav",
  offerId: "off-12",
  slotId: "slot-12-1",
  nowMs
});
assert.equal(resFourth.ok, false);
assert.match(resFourth.error, /3 active bookings/i);

// 7. Overlapping times -> blocked (using m-kabir)
// off-1 slot-1-2 is at +5h (60 min), off-4 slot-4-1 is at +5h (60 min)
const resKabir1 = bookSlot(state, {
  memberId: "m-kabir",
  offerId: "off-1",
  slotId: "slot-1-2",
  nowMs
});
assert.equal(resKabir1.ok, true);
state = resKabir1.state;

const resOverlap = bookSlot(state, {
  memberId: "m-kabir",
  offerId: "off-4",
  slotId: "slot-4-1",
  nowMs
});
assert.equal(resOverlap.ok, false);
assert.match(resOverlap.error, /overlap/i);

// 8. Cancel 5 hours before start (cost 3) -> full refund of 3 credits, slot reopens
const resCancelFull = cancelBooking(state, {
  memberId: "m-kabir",
  bookingId: resKabir1.booking.id,
  nowMs
});
assert.equal(resCancelFull.ok, true);
assert.equal(resCancelFull.refundAmount, 3);
state = resCancelFull.state;
assert.equal(getMemberBalance(state, "m-kabir"), 10);
assert.equal(
  state.offers.find((o) => o.id === "off-1").slots.find((s) => s.id === "slot-1-2").bookedBy,
  null
);
assertLedgerReconciles(state);

// 9. Cancel 1 hour before start (cost 3) -> 50% rounded down = 1 credit
const resKabirShort = bookSlot(state, {
  memberId: "m-kabir",
  offerId: "off-1",
  slotId: "slot-1-1", // +1h from nowMs, cost 3
  nowMs
});
assert.equal(resKabirShort.ok, true);
state = resKabirShort.state;
const resCancelHalf = cancelBooking(state, {
  memberId: "m-kabir",
  bookingId: resKabirShort.booking.id,
  nowMs
});
assert.equal(resCancelHalf.ok, true);
assert.equal(resCancelHalf.refundAmount, 1);
state = resCancelHalf.state;
assert.equal(getMemberBalance(state, "m-kabir"), 8); // 10 - 3 + 1 = 8
assertLedgerReconciles(state);

// 10. Mentor marks a session Completed BEFORE it starts -> blocked
const resCompleteEarly = completeBooking(state, {
  mentorId: "m-rohan",
  bookingId: resBook1.booking.id, // +2d 6h in future
  nowMs
});
assert.equal(resCompleteEarly.ok, false);
assert.match(resCompleteEarly.error, /before the session start time/i);

// 11. Mentor marks a session Completed AFTER it starts -> mentor wallet increases + ledger entry
const resCompletePast = completeBooking(state, {
  mentorId: "m-diya",
  bookingId: "BK-1001", // -2h in past, cost 3
  nowMs
});
assert.equal(resCompletePast.ok, true);
state = resCompletePast.state;
assert.equal(getMemberBalance(state, "m-diya"), 13);
assertLedgerReconciles(state);

// 12. Try to cancel a Completed session -> blocked
const resCancelCompleted = cancelBooking(state, {
  memberId: "m-rohan",
  bookingId: "BK-1001",
  nowMs
});
assert.equal(resCancelCompleted.ok, false);

// 13. Rate a completed session once -> updates offer average rating; second rating blocked
const resRate1 = rateBooking(state, {
  memberId: "m-rohan",
  bookingId: "BK-1001",
  rating: 4
});
assert.equal(resRate1.ok, true);
state = resRate1.state;

const resRate2 = rateBooking(state, {
  memberId: "m-rohan",
  bookingId: "BK-1001",
  rating: 5
});
assert.equal(resRate2.ok, false);
assert.match(resRate2.error, /already rated/i);

// 14. Create offer with no time slot -> rejected
const resBadOffer = createOffer(state, {
  mentorId: "m-aarav",
  title: "TypeScript Generics",
  category: "Programming",
  level: "Intermediate",
  duration: 60,
  creditCost: 3,
  slotStartTimes: [],
  nowMs
});
assert.equal(resBadOffer.ok, false);

// Valid offer creation
const resGoodOffer = createOffer(state, {
  mentorId: "m-aarav",
  title: "TypeScript Generics",
  category: "Programming",
  level: "Intermediate",
  duration: 60,
  creditCost: 3,
  slotStartTimes: [new Date(nowMs + 3 * HOUR_MS).toISOString()],
  nowMs
});
assert.equal(resGoodOffer.ok, true);
state = resGoodOffer.state;

// Search + filter + sort together
const filtered = filterAndSortOffers(state, {
  search: "TypeScript",
  category: "Programming",
  level: "Intermediate",
  sortBy: "cost-asc",
  nowMs
});
assert.equal(filtered.length, 1);
assert.equal(filtered[0].title, "TypeScript Generics");

// CSV export check
const csv = exportLedgerCsv(state, "m-kabir");
assert.match(csv, /^Transaction ID,Date,Type,Amount,Booking ID,Description/);

// Delete course checks
const resDelWrongMentor = deleteOffer(state, {
  mentorId: "m-kabir",
  offerId: resGoodOffer.offer.id
});
assert.equal(resDelWrongMentor.ok, false);

const resDelActive = deleteOffer(state, {
  mentorId: "m-diya",
  offerId: "off-8" // has active BK-1002
});
assert.equal(resDelActive.ok, false);
assert.match(resDelActive.error, /active Booked session/i);

const resDelGood = deleteOffer(state, {
  mentorId: "m-aarav",
  offerId: resGoodOffer.offer.id
});
assert.equal(resDelGood.ok, true);
state = resDelGood.state;
assert.equal(state.offers.some((o) => o.id === resGoodOffer.offer.id), false);
assertLedgerReconciles(state);

// Delete mentor booking checks
// 1) Wrong mentor blocked
const resDelBkWrong = deleteMentorBooking(state, {
  mentorId: "m-aarav",
  bookingId: "BK-1002",
  nowMs
});
assert.equal(resDelBkWrong.ok, false);

// 2) Active Booked booking (BK-1002 by m-sana on m-diya's off-8, cost 4) -> refunds m-sana and reopens slot
const sanaBalBefore = getMemberBalance(state, "m-sana");
const resDelBkActive = deleteMentorBooking(state, {
  mentorId: "m-diya",
  bookingId: "BK-1002",
  nowMs
});
assert.equal(resDelBkActive.ok, true);
assert.equal(resDelBkActive.refundedLearner, 4);
state = resDelBkActive.state;
assert.equal(getMemberBalance(state, "m-sana"), sanaBalBefore + 4);
assert.equal(
  state.offers.find((o) => o.id === "off-8").slots.find((s) => s.id === "slot-8-1").bookedBy,
  null
);
assertLedgerReconciles(state);

// 3) Completed booking (BK-1001) -> removes record without changing settled balances
const diyaBalBefore = getMemberBalance(state, "m-diya");
const rohanBalBefore = getMemberBalance(state, "m-rohan");
const resDelBkDone = deleteMentorBooking(state, {
  mentorId: "m-diya",
  bookingId: "BK-1001",
  nowMs
});
assert.equal(resDelBkDone.ok, true);
assert.equal(resDelBkDone.refundedLearner, 0);
state = resDelBkDone.state;
assert.equal(getMemberBalance(state, "m-diya"), diyaBalBefore);
assert.equal(getMemberBalance(state, "m-rohan"), rohanBalBefore);
assertLedgerReconciles(state);

console.log("ALL 14+ SELF-TEST SCENARIOS PASSED!");
