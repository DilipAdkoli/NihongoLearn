export type Entry = {
  id: string;
  title: string;
  body: string;
  notes: string;
  date: number;
  prompt: string;
};
export const prompts = [
  ["Free writing", "Choose a topic and try to write three sentences.", ""],
  [
    "My morning",
    "Tell a friend what you do after waking up. Link two actions with the て-form.",
    "毎朝七時に起きて、水を飲みます。それから、朝ご飯を食べます。",
  ],
  [
    "A self-introduction",
    "Give your name, where you are from and one hobby. Use polite endings.",
    "初めまして。ミカです。インドから来ました。趣味は読書です。よろしくお願いします。",
  ],
  [
    "Yesterday",
    "Describe where you went and something you did. Try the polite past.",
    "昨日は友達と図書館に行きました。日本語の本を借りました。",
  ],
  [
    "Weekend invitation",
    "Invite a classmate out. Include a day, a place and a question.",
    "土曜日に駅の近くのカフェで一緒に勉強しませんか。",
  ],
  [
    "A favor",
    "Ask someone to speak slowly. Use a て-form and ください.",
    "すみません、もう少しゆっくり話してください。",
  ],
  [
    "Changing a plan",
    "Write a short apology and suggest a new time.",
    "ごめん、今日はちょっと忙しい。明日の午後三時はどう？",
  ],
  [
    "Ordering food",
    "Order two different items. Include a counter for each.",
    "コーヒーを二つとサンドイッチを一つお願いします。",
  ],
  [
    "A travel memory",
    "Describe a place with two adjectives. Connect your observations.",
    "京都の庭は静かできれいでした。池には魚がたくさんいました。",
  ],
  [
    "Compare two places",
    "Make a comparison with より and explain your preference.",
    "町より田舎のほうが静かです。自然が好きなので、田舎に住みたいです。",
  ],
  [
    "Work message",
    "Write a polite message about a late arrival. Include the reason.",
    "おはようございます。電車が遅れているため、十分ほど遅れます。申し訳ありません。",
  ],
  [
    "A change in habit",
    "Describe something you have started doing. Try ようになりました.",
    "日本語の勉強を始めてから、毎日日本語で日記を書くようになりました。",
  ],
  [
    "Give an opinion",
    "State a position with と思います, then qualify it with ただ.",
    "毎日少しずつ練習することが大切だと思います。ただ、疲れている日は休むことも必要です。",
  ],
  [
    "A counterargument",
    "Describe a benefit and a drawback of studying online. Try 一方で.",
    "オンライン授業には、どこからでも参加できるという利点がある。一方で、友人と直接話す機会が少なくなる。",
  ],
] as const;
export function writingStats(text: string) {
  const normalized = text.normalize("NFKC").trim();
  const kanji = normalized.match(/\p{Script=Han}/gu) ?? [];
  const kana =
    normalized.match(/[\p{Script=Hiragana}\p{Script=Katakana}ー]/gu) ?? [];
  const chars = Array.from(normalized.replace(/\s/g, "")).length;
  const warnings: string[] = [];
  if (normalized) {
    if (!kanji.length && !kana.length)
      warnings.push(
        "Try typing in Japanese. You can convert romaji into kana below.",
      );
    if (!/[。！？!?」』.…]$/u.test(text.trim()))
      warnings.push("If this is a full sentence, check its final punctuation.");
    if (/[a-zA-Z]/.test(normalized))
      warnings.push(
        "Check any remaining Latin letters. Keep names and abbreviations where appropriate.",
      );
    if (/([をがにはで])\1/u.test(normalized))
      warnings.push(
        "A particle appears twice in a row. Check whether both characters belong there.",
      );
    if (
      /(ますです|でしたです|ですです|ましたです|じゃないでした|ませんでしたです)/.test(
        normalized,
      )
    )
      warnings.push(
        "Review your polite endings. For example, 食べました already expresses the polite past.",
      );
    if (/(たべるます|食べるます|行くます|するます|飲むます)/.test(normalized))
      warnings.push(
        "Before ます, use the verb stem. Compare 食べます and 行きます.",
      );
    for (const [left, right] of [
      ["「", "」"],
      ["『", "』"],
      ["(", ")"],
    ])
      if (normalized.split(left).length !== normalized.split(right).length)
        warnings.push("Check the pairing of " + left + right + ".");
  }
  return {
    kana: kana.length,
    kanji: kanji.length,
    unique: [...new Set(kanji)],
    chars,
    warnings,
  };
}
