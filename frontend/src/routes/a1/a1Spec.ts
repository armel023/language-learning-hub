// Placeholder spec for the Goethe-Zertifikat A1 (Start Deutsch 1) modules.
// Nothing here is wired to the backend yet — it only drives the "coming soon" pages.

export type A1Skill = "lesen" | "hoeren" | "schreiben" | "sprechen";

export interface A1Teil {
  teil: number;
  description: string;
  /** Set once the Teil is implemented; the tile then links here. */
  path?: string;
}

export interface A1Module {
  skill: A1Skill;
  label: string;
  summary: string;
  teile: A1Teil[];
}

export const A1_MODULES: A1Module[] = [
  {
    skill: "lesen",
    label: "Lesen",
    summary: "3 Teile · 15 items · ~25 min",
    teile: [
      { teil: 1, description: "Read two short notes or emails and mark 5 statements richtig/falsch." },
      { teil: 2, description: "For 5 situations, choose the right advert or web page (a or b)." },
      { teil: 3, description: "Read 5 signs or notices and mark each statement richtig/falsch." },
    ],
  },
  {
    skill: "hoeren",
    label: "Hören",
    summary: "3 Teile · 15 items · ~20 min",
    teile: [
      { teil: 1, description: "6 short everyday conversations, multiple choice (heard twice)." },
      { teil: 2, description: "4 public announcements, richtig/falsch (heard once)." },
      { teil: 3, description: "5 phone/voicemail messages, multiple choice (heard twice)." },
    ],
  },
  {
    skill: "schreiben",
    label: "Schreiben",
    summary: "2 Teile · ~20 min",
    teile: [
      { teil: 1, description: "Fill 5 gaps in a form using information from a short text." },
      { teil: 2, description: "Write a short message (~30 words) covering 3 given points." },
    ],
  },
  {
    skill: "sprechen",
    label: "Sprechen",
    summary: "3 Teile · group exam · ~15 min",
    teile: [
      { teil: 1, description: "Introduce yourself (Name, Alter, Land, Wohnort, Sprachen, Beruf, Hobby), spell a word, say a number." },
      { teil: 2, description: "Ask and answer questions on a topic using word cards.", path: "/a1/sprechen/teil2" },
      { teil: 3, description: "Make requests (Bitten) from picture cards and respond to them.", path: "/a1/sprechen/teil3" },
    ],
  },
];

export function findA1Module(skill: string | undefined): A1Module | undefined {
  return A1_MODULES.find((m) => m.skill === skill);
}
