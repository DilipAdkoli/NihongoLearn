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
] as const;

export const particleOptions = ["で", "に", "を", "の", "と"] as const;

const romanized: Record<string, string> = {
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

export const particleIds = particleClinic.map((question) => question[4]);
