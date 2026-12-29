// Edit this file to update the published website. Use verified, consented names only.
window.TOURNAMENT = {
  // First scheduled session: U12 Session 1, 10 AM Malaysia time.
  countdownTo: "2026-12-31T10:00:00+08:00",
  // Four official links supplied by the organiser.
  challonge: { u12s1: "https://challonge.com/Sesi1U12King2026", u12s2: "https://challonge.com/Sesi2U12King2026", u12final: "https://challonge.com/FinalU12King2026", open: "https://challonge.com/OpenKingPeraja2026" },
  participants: [],
  // Example structure (not published): { name: "Name", category: "U12" }
  results: [],
  // Example structure (not published): { category: "Open", place: 1, name: "Name" }
  prizes: {
    U12: [
      { rank: 1, label: "Champion", cash: "RM1,500", items: ["CX 20 + CX16", "Hamper", "Trofi"], image: "assets/u12/trophy-1.png" },
      { rank: 2, label: "2nd Place", cash: "RM500", items: ["UX 10 + BX54", "Hamper", "Trofi"], image: "assets/u12/trophy-2.png" },
      { rank: 3, label: "3rd Place", cash: "RM300", items: ["UX 15 + BX54", "Hamper", "Trofi"], image: "assets/u12/trophy-3.png" },
      { rank: 4, label: "4th Place", cash: "RM50", items: ["UX03", "Medal"], image: "assets/u12/medal-4.png" },
      { rank: 5, label: "5th Place", cash: "RM50", items: ["UX03", "Medal"], image: "assets/u12/medal-5.png" },
      { rank: 6, label: "6th Place", cash: "RM50", items: ["UX03", "Medal"], image: "assets/u12/medal-6.png" },
      { rank: 7, label: "7th Place", cash: "RM50", items: ["UX03", "Medal"], image: "assets/u12/medal-7.png" },
      { rank: 8, label: "8th Place", cash: "RM50", items: ["UX03", "Medal"], image: "assets/u12/medal-8.png" }
    ],
    Open: [
      { rank: 1, label: "Champion", cash: "RM1,000", items: ["CX-20"] },
      { rank: 2, label: "2nd Place", cash: "RM500", items: ["UX-10"] },
      { rank: 3, label: "3rd Place", cash: "RM200", items: ["UX-15"] },
      { rank: "4–8", label: "4th–8th Place", items: ["Random parts from CX-20"] }
    ]
  }
};
