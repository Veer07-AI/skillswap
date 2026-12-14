/**
 * Initial seed data for SkillSwap.
 * All times are generated relative to `now` so the 7-day window,
 * <2-hour cancellation rule, and past-start completion demo work
 * immediately whenever the app is opened or reset.
 */

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function isoOffset(nowMs, offsetMs) {
  const d = new Date(nowMs + offsetMs);
  d.setSeconds(0, 0);
  return d.toISOString();
}

export function createInitialState(nowMs = Date.now()) {
  const members = [
    {
      id: "m-aarav",
      name: "Aarush Jain",
      major: "Computer Science",
      startingCredits: 10,
      bio: "Full-stack builder & Python mentor"
    },
    {
      id: "m-diya",
      name: "Hitisha Agrawal",
      major: "Interaction Design",
      startingCredits: 10,
      bio: "Figma systems & UI/UX prototyping"
    },
    {
      id: "m-kabir",
      name: "Prajakta Barik",
      major: "Mathematics & Music",
      startingCredits: 10,
      bio: "Linear algebra & acoustic guitar"
    },
    {
      id: "m-sana",
      name: "Aradhya Agrawal",
      major: "Data Science",
      startingCredits: 10,
      bio: "SQL, Pandas & data visualization"
    },
    {
      id: "m-rohan",
      name: "Mrityunjay Garg",
      major: "Languages & Media",
      startingCredits: 10,
      bio: "Spanish conversation & video editing"
    }
  ];

  // 14 diverse skill offers (>= 12 required)
  const offers = [
    {
      id: "off-1",
      title: "Python Data Structures & Algorithms",
      mentorId: "m-aarav",
      category: "Programming",
      level: "Intermediate",
      duration: 60,
      creditCost: 3,
      learnOutcomes: ["Trees, graphs & recursion patterns","Big-O time & space trade-offs"],
      toolsRequired: ["Python 3.10+","VS Code / Terminal"],
      ratings: [5, 5, 4],
      slots: [
        { id: "slot-1-1", startTime: isoOffset(nowMs, 1 * HOUR_MS), bookedBy: null }, // < 2h for testing 50% refund!
        { id: "slot-1-2", startTime: isoOffset(nowMs, 5 * HOUR_MS), bookedBy: null }, // > 2h for testing full refund!
        { id: "slot-1-3", startTime: isoOffset(nowMs, 1 * DAY_MS + 2 * HOUR_MS), bookedBy: null }
      ]
    },
    {
      id: "off-2",
      title: "Figma Auto-Layout & Design Systems",
      mentorId: "m-diya",
      category: "Design",
      level: "Beginner",
      duration: 60,
      creditCost: 3,
      learnOutcomes: ["Responsive Auto-Layout frames","Reusable token & component libraries"],
      toolsRequired: ["Figma Desktop","Browser"],
      ratings: [5, 4, 5],
      slots: [
        { id: "slot-2-1", startTime: isoOffset(nowMs, -2 * HOUR_MS), bookedBy: "m-rohan" }, // Past-start booked session for Mentor Desk completion test!
        { id: "slot-2-2", startTime: isoOffset(nowMs, 1 * HOUR_MS), bookedBy: null },
        { id: "slot-2-3", startTime: isoOffset(nowMs, 2 * DAY_MS + 3 * HOUR_MS), bookedBy: null }
      ]
    },
    {
      id: "off-3",
      title: "Acoustic Guitar Fingerpicking Basics",
      mentorId: "m-kabir",
      category: "Music",
      level: "Beginner",
      duration: 30,
      creditCost: 2,
      learnOutcomes: ["Travis & Travis-adjacent thumb patterns","Clean chord transitions at tempo"],
      toolsRequired: ["Acoustic Guitar","Capo (optional)"],
      ratings: [5, 5],
      slots: [
        { id: "slot-3-1", startTime: isoOffset(nowMs, 6 * HOUR_MS), bookedBy: null },
        { id: "slot-3-2", startTime: isoOffset(nowMs, 2 * DAY_MS), bookedBy: null }
      ]
    },
    {
      id: "off-4",
      title: "SQL Joins & Query Optimization",
      mentorId: "m-sana",
      category: "Programming",
      level: "Intermediate",
      duration: 60,
      creditCost: 4,
      learnOutcomes: ["Multi-table JOINs & CTEs","EXPLAIN ANALYZE index tuning"],
      toolsRequired: ["PostgreSQL / SQLite","SQL Client"],
      ratings: [4, 5, 4],
      slots: [
        { id: "slot-4-1", startTime: isoOffset(nowMs, 5 * HOUR_MS), bookedBy: null }, // Same time as slot-1-2 to test overlap block!
        { id: "slot-4-2", startTime: isoOffset(nowMs, 3 * DAY_MS + 1 * HOUR_MS), bookedBy: null }
      ]
    },
    {
      id: "off-5",
      title: "Conversational Spanish for Travel",
      mentorId: "m-rohan",
      category: "Languages",
      level: "Beginner",
      duration: 30,
      creditCost: 1,
      learnOutcomes: ["Airport, cafe & direction phrases","Natural pronunciation & rhythm"],
      toolsRequired: ["Headset / Mic","Phrase Notebook"],
      ratings: [5, 4],
      slots: [
        { id: "slot-5-1", startTime: isoOffset(nowMs, 4 * HOUR_MS), bookedBy: null },
        { id: "slot-5-2", startTime: isoOffset(nowMs, 1 * DAY_MS + 5 * HOUR_MS), bookedBy: null }
      ]
    },
    {
      id: "off-6",
      title: "Linear Algebra: Eigenvalues Made Visual",
      mentorId: "m-kabir",
      category: "Academics",
      level: "Advanced",
      duration: 60,
      creditCost: 5,
      learnOutcomes: ["Geometric intuition for eigenvectors","Diagonalization & PCA link"],
      toolsRequired: ["Graph Notebook","Scientific Calculator"],
      ratings: [5, 5, 5],
      slots: [
        { id: "slot-6-1", startTime: isoOffset(nowMs, 8 * HOUR_MS), bookedBy: null },
        { id: "slot-6-2", startTime: isoOffset(nowMs, 4 * DAY_MS), bookedBy: null }
      ]
    },
    {
      id: "off-7",
      title: "React Hooks & State Architecture",
      mentorId: "m-aarav",
      category: "Programming",
      level: "Advanced",
      duration: 60,
      creditCost: 5,
      learnOutcomes: ["Custom hooks & stale-closure fixes","Context vs reducer state patterns"],
      toolsRequired: ["Node.js 18+","React DevTools"],
      ratings: [5, 4, 5],
      slots: [
        { id: "slot-7-1", startTime: isoOffset(nowMs, 1 * DAY_MS + 4 * HOUR_MS), bookedBy: null },
        { id: "slot-7-2", startTime: isoOffset(nowMs, 5 * DAY_MS + 2 * HOUR_MS), bookedBy: null }
      ]
    },
    {
      id: "off-8",
      title: "UI Motion & Micro-interactions",
      mentorId: "m-diya",
      category: "Design",
      level: "Advanced",
      duration: 60,
      creditCost: 4,
      learnOutcomes: ["Spring physics & easing curves","60fps GPU-composited transitions"],
      toolsRequired: ["Figma / CodePen","Modern Browser"],
      ratings: [4, 4],
      slots: [
        // All slots taken -> Fully Booked offer!
        { id: "slot-8-1", startTime: isoOffset(nowMs, 2 * DAY_MS + 1 * HOUR_MS), bookedBy: "m-sana" }
      ]
    },
    {
      id: "off-9",
      title: "Pandas & Data Cleaning Workshop",
      mentorId: "m-sana",
      category: "Programming",
      level: "Beginner",
      duration: 30,
      creditCost: 2,
      learnOutcomes: ["Handling missing & messy CSV data","GroupBy aggregations & merges"],
      toolsRequired: ["Jupyter Notebook","Pandas"],
      ratings: [4, 5],
      slots: [
        { id: "slot-9-1", startTime: isoOffset(nowMs, 10 * HOUR_MS), bookedBy: null },
        { id: "slot-9-2", startTime: isoOffset(nowMs, 3 * DAY_MS + 4 * HOUR_MS), bookedBy: null }
      ]
    },
    {
      id: "off-10",
      title: "Premiere Pro & Short-Form Editing",
      mentorId: "m-rohan",
      category: "Design",
      level: "Intermediate",
      duration: 60,
      creditCost: 3,
      learnOutcomes: ["J-cuts, L-cuts & pacing rhythm","Color grading & audio ducking"],
      toolsRequired: ["Premiere Pro","Sample Footage"],
      ratings: [4, 3, 5],
      slots: [
        { id: "slot-10-1", startTime: isoOffset(nowMs, 2 * DAY_MS + 6 * HOUR_MS), bookedBy: null },
        { id: "slot-10-2", startTime: isoOffset(nowMs, 6 * DAY_MS), bookedBy: null }
      ]
    },
    {
      id: "off-11",
      title: "Music Theory & Chord Progressions",
      mentorId: "m-kabir",
      category: "Music",
      level: "Intermediate",
      duration: 30,
      creditCost: 2,
      learnOutcomes: ["Diatonic chords & Roman numerals","Modal interchange & cadences"],
      toolsRequired: ["Keyboard / Guitar","Staff Notebook"],
      ratings: [5],
      slots: [
        { id: "slot-11-1", startTime: isoOffset(nowMs, 1 * DAY_MS + 8 * HOUR_MS), bookedBy: null },
        { id: "slot-11-2", startTime: isoOffset(nowMs, 4 * DAY_MS + 5 * HOUR_MS), bookedBy: null }
      ]
    },
    {
      id: "off-12",
      title: "Technical Resume & Portfolio Review",
      mentorId: "m-diya",
      category: "Career",
      level: "Beginner",
      duration: 30,
      creditCost: 1,
      learnOutcomes: ["Impact-driven bullet rewrites","Case-study storytelling structure"],
      toolsRequired: ["Resume PDF","Portfolio Link"],
      ratings: [5, 5, 4],
      slots: [
        { id: "slot-12-1", startTime: isoOffset(nowMs, 7 * HOUR_MS), bookedBy: null },
        { id: "slot-12-2", startTime: isoOffset(nowMs, 3 * DAY_MS), bookedBy: null }
      ]
    },
    {
      id: "off-13",
      title: "Probability & Statistics Exam Prep",
      mentorId: "m-sana",
      category: "Academics",
      level: "Intermediate",
      duration: 60,
      creditCost: 3,
      learnOutcomes: ["Bayes theorem & distributions","Hypothesis testing & p-values"],
      toolsRequired: ["Scientific Calculator","Formula Sheet"],
      ratings: [4, 4, 5],
      slots: [
        { id: "slot-13-1", startTime: isoOffset(nowMs, 2 * DAY_MS + 2 * HOUR_MS), bookedBy: null },
        { id: "slot-13-2", startTime: isoOffset(nowMs, 5 * DAY_MS + 4 * HOUR_MS), bookedBy: null }
      ]
    },
    {
      id: "off-14",
      title: "Japanese Hiragana & Everyday Phrases",
      mentorId: "m-rohan",
      category: "Languages",
      level: "Beginner",
      duration: 30,
      creditCost: 2,
      learnOutcomes: ["All 46 Hiragana characters","Essential greetings & polite forms"],
      toolsRequired: ["Grid Notebook","Audio Mic"],
      ratings: [5, 4],
      slots: [
        { id: "slot-14-1", startTime: isoOffset(nowMs, 12 * HOUR_MS), bookedBy: null },
        { id: "slot-14-2", startTime: isoOffset(nowMs, 6 * DAY_MS + 2 * HOUR_MS), bookedBy: null }
      ]
    },
    {
      id: "off-15",
      title: "PUBG Tactical & Squad Strategy",
      mentorId: "m-aarav",
      category: "Gaming",
      level: "Intermediate",
      duration: 60,
      creditCost: 3,
      imageUrl: "https://www.hexcal.com/cdn/shop/files/20251030-160010_1080x.jpg?v=1761811227",
      learnOutcomes: [
        "Zone rotation timings & compound holds",
        "Squad callouts, crossfire & utility usage"
      ],
      toolsRequired: [
        "Gaming phone or PC/controller",
        "Low-latency earphones/headset",
        "Stable internet connection"
      ],
      ratings: [5, 5],
      slots: [
        { id: "slot-15-1", startTime: isoOffset(nowMs, 9 * HOUR_MS), bookedBy: null },
        { id: "slot-15-2", startTime: isoOffset(nowMs, 2 * DAY_MS + 4 * HOUR_MS), bookedBy: null }
      ]
    },
    {
      id: "off-16",
      title: "Free Fire Rush & Movement Mastery",
      mentorId: "m-diya",
      category: "Gaming",
      level: "Beginner",
      duration: 30,
      creditCost: 2,
      imageUrl: "https://in-exstatic-vivofs.vivo.com/bCy1HLzT9bUXp6Mb/IN-IQOO/threadResource/20261212/07561ad9bfa54c828791944c79ae9fc8_w1080_h643.jpg",
      learnOutcomes: [
        "Gloo wall speed-placement & peek angles",
        "Close-range headshot drag & sensitivity setup"
      ],
      toolsRequired: [
        "Mobile device with Free Fire installed",
        "Custom HUD layout ready",
        "Earphones"
      ],
      ratings: [5, 4],
      slots: [
        { id: "slot-16-1", startTime: isoOffset(nowMs, 11 * HOUR_MS), bookedBy: null },
        { id: "slot-16-2", startTime: isoOffset(nowMs, 3 * DAY_MS + 2 * HOUR_MS), bookedBy: null }
      ]
    },
    {
      id: "off-17",
      title: "Flute Session: Bansuri Basics & Breath Control",
      mentorId: "m-kabir",
      category: "Music",
      level: "Beginner",
      duration: 60,
      creditCost: 4,
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/0/02/Bansuri_bamboo_flute_23inch.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
      learnOutcomes: [
        "Steady embouchure & sustained long-note breath control",
        "Sargam fingerings & clean octave transitions"
      ],
      toolsRequired: [
        "Concert/practice flute (bansuri or C flute)",
        "Quiet practice room",
        "Tuner or metronome app"
      ],
      ratings: [5, 5],
      slots: [
        { id: "slot-17-1", startTime: isoOffset(nowMs, 14 * HOUR_MS), bookedBy: null },
        { id: "slot-17-2", startTime: isoOffset(nowMs, 4 * DAY_MS + 3 * HOUR_MS), bookedBy: null }
      ]
    }
  ];

  // Seeded bookings matching the pre-booked slots above so every ledger reconciles!
  const bookings = [
    {
      id: "BK-1001",
      offerId: "off-2",
      slotId: "slot-2-1",
      learnerId: "m-rohan",
      mentorId: "m-diya",
      skillTitle: "Figma Auto-Layout & Design Systems",
      startTime: isoOffset(nowMs, -2 * HOUR_MS),
      duration: 60,
      credits: 3,
      status: "Booked",
      rating: null,
      createdAt: isoOffset(nowMs, -12 * HOUR_MS)
    },
    {
      id: "BK-1002",
      offerId: "off-8",
      slotId: "slot-8-1",
      learnerId: "m-sana",
      mentorId: "m-diya",
      skillTitle: "UI Motion & Micro-interactions",
      startTime: isoOffset(nowMs, 2 * DAY_MS + 1 * HOUR_MS),
      duration: 60,
      credits: 4,
      status: "Booked",
      rating: null,
      createdAt: isoOffset(nowMs, -5 * HOUR_MS)
    }
  ];

  // Ledger entries for those seeded bookings
  const ledger = [
    {
      id: "TX-1001",
      memberId: "m-rohan",
      type: "booking",
      amount: -3,
      bookingId: "BK-1001",
      description: "Booked: Figma Auto-Layout & Design Systems",
      createdAt: isoOffset(nowMs, -12 * HOUR_MS)
    },
    {
      id: "TX-1002",
      memberId: "m-sana",
      type: "booking",
      amount: -4,
      bookingId: "BK-1002",
      description: "Booked: UI Motion & Micro-interactions",
      createdAt: isoOffset(nowMs, -5 * HOUR_MS)
    }
  ];

  return {
    currentMemberId: "m-aarav",
    nextBookingSeq: 1003,
    nextTxSeq: 1003,
    nextOfferSeq: 18,
    nextSlotSeq: 100,
    members,
    offers,
    bookings,
    ledger
  };
}
