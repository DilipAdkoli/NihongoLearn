export const particleClinic = [
  [
    "図書館＿本を読みます。",
    "I read a book at the library.",
    "で",
    "で marks the place where the reading happens.",
    "particle:library-reading",
  ],
  [
    "図書館＿本があります。",
    "There is a book in the library.",
    "に",
    "With あります, に marks where something exists.",
    "particle:library-existence",
  ],
  [
    "毎朝、水＿飲みます。",
    "I drink water every morning.",
    "を",
    "Water is the direct object of 飲みます.",
    "particle:drinking",
  ],
  [
    "七時＿起きます。",
    "I get up at seven.",
    "に",
    "に marks the specific time of the action.",
    "particle:wake-time",
  ],
  [
    "バス＿学校に行きます。",
    "I go to school by bus.",
    "で",
    "で marks the means of transport.",
    "particle:transport",
  ],
  [
    "私＿かばんです。",
    "It is my bag.",
    "の",
    "の connects the owner to the thing owned.",
    "particle:ownership",
  ],
  [
    "友達＿映画を見ました。",
    "I watched a film with a friend.",
    "と",
    "と marks the person accompanying the speaker.",
    "particle:companion",
  ],
  [
    "映画＿見ました。",
    "I watched a film.",
    "を",
    "を marks what the speaker watched.",
    "particle:movie-object",
  ],
  [
    "日本語＿先生です。",
    "She is a Japanese-language teacher.",
    "の",
    "の connects the subject taught with the teacher.",
    "particle:subject-teacher",
  ],
  [
    "駅＿友達を待ちます。",
    "I wait for a friend at the station.",
    "で",
    "Waiting is an action. で marks where it happens.",
    "particle:station-wait",
  ],
  [
    "駅＿友達がいます。",
    "My friend is at the station.",
    "に",
    "With います, に marks where a person is.",
    "particle:station-existence",
  ],
  [
    "犬＿猫がいます。",
    "There is a dog and a cat.",
    "と",
    "と joins the two nouns in the list.",
    "particle:animals",
  ],
  [
    "私＿学生です。",
    "As for me, I’m a student. Mark the topic.",
    "は",
    "は introduces what the sentence is about. Read it as wa.",
    "particle:topic",
  ],
  [
    "だれ＿来ましたか。",
    "Who came? Mark the unknown subject.",
    "が",
    "が marks the subject when you ask who did something.",
    "particle:subject",
  ],
  [
    "東京＿ようこそ。",
    "Welcome to Tokyo.",
    "へ",
    "へ points toward a destination. As a particle it sounds like e.",
    "particle:welcome",
  ],
  [
    "私＿行きます。",
    "I am going too.",
    "も",
    "も adds the speaker to the people who are going.",
    "particle:also",
  ],
  [
    "授業は九時＿です。",
    "Class starts at nine. Mark the starting point.",
    "から",
    "から marks the starting time.",
    "particle:from",
  ],
  [
    "図書館は六時＿です。",
    "The library is open until six.",
    "まで",
    "まで marks the endpoint in time.",
    "particle:until",
  ],
  [
    "学生です＿。",
    "Are you a student? Complete a polite question.",
    "か",
    "か turns a polite statement into a question.",
    "particle:question",
  ],
  [
    "姉は私＿背が高いです。",
    "My older sister is taller than me.",
    "より",
    "より follows the person you are comparing against.",
    "particle:comparison",
  ],
] as const;

export const particleOptions = [
  "で",
  "に",
  "を",
  "の",
  "と",
  "は",
  "が",
  "へ",
  "も",
  "から",
  "まで",
  "か",
  "より",
] as const;

const romanized: Record<string, string> = {
  wa: "は",
  ha: "は",
  ga: "が",
  e: "へ",
  he: "へ",
  mo: "も",
  kara: "から",
  made: "まで",
  ka: "か",
  yori: "より",
  de: "で",
  ni: "に",
  wo: "を",
  o: "を",
  no: "の",
  to: "と",
};

export function readParticle(input: string) {
  const normalized = input.normalize("NFKC").trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(romanized, normalized)
    ? romanized[normalized]
    : normalized;
}

export const particleJournal = {
  skill: "Particles",
  href: "/learn",
  groups: [
    {
      lessons: particleClinic.map(([prompt, title, answer, feedback, key]) => ({
        id: key.slice("particle:".length),
        title,
        prompt,
        answer,
        feedback,
        explanation: feedback,
        stem: prompt,
        japanese: prompt.replace("＿", answer),
        english: title,
        choices: particleOptions,
        retry: { pathname: "/learn", params: { particle: key } } as const,
      })),
    },
  ],
} as const;

export const particleIds = particleClinic.map((question) => question[4]);
