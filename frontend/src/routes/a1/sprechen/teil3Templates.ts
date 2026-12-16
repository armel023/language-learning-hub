// Sentence templates for A1 Sprechen Teil 3, transcribed from "Templates/Questions Template_1.jpg"
// and "Questions Template_2.jpg". Used only in the review ("Vorlagen") view, not during practice.

export interface Teil3Template {
  title: string;
  lines: string[];
}

export const TEIL3_TEMPLATES: Teil3Template[] = [
  {
    title: "Nach dem Weg fragen",
    lines: [
      "Wo ist bitte …?",
      "Wo finde ich …?",
      "Wo kann ich … finden?",
      "Ist … hier in der Nähe?",
      "Wie komme ich zum/zur …?",
    ],
  },
  {
    title: "Um etwas bitten",
    lines: [
      "Kann ich bitte … haben?",
      "Kann ich bitte … benutzen?",
      "Können Sie mir bitte … geben?",
      "Können Sie bitte … öffnen?",
      "Darf ich bitte …?",
      "Haben Sie … für mich?",
      "Ich möchte bitte …",
    ],
  },
];
