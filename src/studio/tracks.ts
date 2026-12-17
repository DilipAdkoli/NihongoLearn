import { type Level, questions } from "./examBank.ts";
import { clean } from "./cards.ts";
export type Unit = {
  id: string;
  level: Level;
  pattern: string;
  guide: string;
  parts: string[];
  english: string;
  kana: string;
  words: { spelling: string; kana: string; meaning: string }[];
};
type Source = [string, string, string, string, string, string, string];
function band(level: Level, units: Source[]): Unit[] {
  return units.map(([id, pattern, guide, sentence, kana, english, terms]) => ({
    id: "unit:" + level + ":" + id,
    level,
    pattern,
    guide,
    parts: sentence.split("|"),
    kana,
    english,
    words: terms.split("|").map((term) => {
      const [spelling, kana, meaning] = term.split("/");
      return { spelling, kana, meaning };
    }),
  }));
}
export const units = [
  ...band("N5", [
    [
      "location",
      "Place + で",
      "Use で after the place where someone performs an action. Compare に for the location of a stationary object.",
      "図書館で|日本語を|勉強します。",
      "としょかんでにほんごをべんきょうします。",
      "I study Japanese at the library.",
      "図書館/としょかん/library|日本語/にほんご/Japanese language|勉強する/べんきょうする/to study|教室/きょうしつ/classroom",
    ],
    [
      "past",
      "〜ませんでした",
      "For a polite past negative, replace ます with ませんでした. Put a time expression like 昨日 at the start.",
      "昨日は|学校に|行きませんでした。",
      "きのうはがっこうにいきませんでした。",
      "I didn’t go to school yesterday.",
      "昨日/きのう/yesterday|学校/がっこう/school|行く/いく/to go|明後日/あさって/day after tomorrow",
    ],
    [
      "exist",
      "〜がいます",
      "Use います for people and animals. Place に marks where they are and が identifies who is there.",
      "庭に|白い猫が|います。",
      "にわにしろいねこがいます。",
      "There is a white cat in the garden.",
      "庭/にわ/garden|白い/しろい/white|猫/ねこ/cat|姉/あね/my older sister",
    ],
    [
      "weather",
      "い-adjective + かった",
      "Replace the final い with かった to describe the past. Add です for politeness.",
      "昨日は|とても|暑かったです。",
      "きのうはとてもあつかったです。",
      "It was very hot yesterday.",
      "暑い/あつい/hot weather|寒い/さむい/cold weather|雨/あめ/rain|降る/ふる/to fall as rain or snow",
    ],
    [
      "object",
      "Object + を",
      "The object comes before を, pronounced o. The action follows.",
      "駅で|水を|飲みます。",
      "えきでみずをのみます。",
      "I drink water at the station.",
      "駅/えき/station|水/みず/water|飲む/のむ/to drink|食べる/たべる/to eat",
    ],
  ]),
  ...band("N4", [
    [
      "experience",
      "〜たことがある",
      "Put the verb in the plain past before ことがある to talk about life experience.",
      "富士山に|登った|ことが|あります。",
      "ふじさんにのぼったことがあります。",
      "I have climbed Mount Fuji.",
      "登る/のぼる/to climb|富士山/ふじさん/Mount Fuji|経験/けいけん/experience|旅行/りょこう/travel",
    ],
    [
      "permission",
      "〜てもいいですか",
      "Use the て-form followed by もいいですか to ask permission.",
      "ここで|写真を|撮っても|いいですか。",
      "ここでしゃしんをとってもいいですか。",
      "May I take a photo here?",
      "写真/しゃしん/photograph|撮る/とる/to photograph|許可/きょか/permission|気をつける/きをつける/to be careful",
    ],
    [
      "ready",
      "〜ておく",
      "Use the て-form plus おく for an action done in preparation for something.",
      "旅行の前に|ホテルを|予約して|おきます。",
      "りょこうのまえにほてるをよやくしておきます。",
      "I’ll book a hotel ahead of the trip.",
      "予約/よやく/reservation|準備/じゅんび/preparation|切符/きっぷ/ticket|荷物/にもつ/luggage",
    ],
    [
      "before",
      "〜前に",
      "Use dictionary form before 前に even when the main action is in the past.",
      "寝る|前に|本を|返しました。",
      "ねるまえにほんをかえしました。",
      "I returned the book before going to bed.",
      "寝る/ねる/to sleep|前/まえ/before|返す/かえす/to return an item|借りる/かりる/to borrow",
    ],
    [
      "while",
      "〜ながら",
      "Use the stem before ます plus ながら to describe an action done at the same time as another by the same person.",
      "音楽を|聞きながら|料理を|します。",
      "おんがくをききながらりょうりをします。",
      "I cook while listening to music.",
      "音楽/おんがく/music|料理/りょうり/cooking|聞く/きく/to listen|乗り遅れる/のりおくれる/to miss a vehicle",
    ],
  ]),
  ...band("N3", [
    [
      "habit",
      "〜ようにしている",
      "Use a dictionary or negative form with ようにしている to describe a deliberate effort to maintain a habit.",
      "毎朝|予定を|確認する|ようにしています。",
      "まいあさよていをかくにんするようにしています。",
      "I make a point of checking my schedule every morning.",
      "確認/かくにん/confirmation|予定/よてい/schedule|習慣/しゅうかん/habit|毎朝/まいあさ/every morning",
    ],
    [
      "change",
      "〜ようになる",
      "Use ようになる with a potential form for a new ability. Compare ようにする for deliberate effort.",
      "徐々に|漢字が|読める|ようになりました。",
      "じょじょにかんじがよめるようになりました。",
      "I gradually became able to read kanji.",
      "徐々に/じょじょに/gradually|漢字/かんじ/kanji|練習/れんしゅう/practice|上達/じょうたつ/improvement in skill",
    ],
    [
      "recent",
      "〜たばかり",
      "A verb in the plain past plus ばかり describes something that feels recent to the speaker.",
      "先月|この会社に|入った|ばかりです。",
      "せんげつこのかいしゃにはいったばかりです。",
      "I only joined this company last month.",
      "先月/せんげつ/last month|会社/かいしゃ/company|入社/にゅうしゃ/joining a company|向いている/むいている/to be suited to",
    ],
    [
      "contrast",
      "〜のに",
      "Use のに when the outcome goes against an expectation. Use なのに after nouns and な-adjectives in the non-past affirmative.",
      "努力した|のに|結果が|出ませんでした。",
      "どりょくしたのにけっかがでませんでした。",
      "Despite my efforts, I didn’t get results.",
      "努力/どりょく/effort|結果/けっか/result|実る/みのる/to bear fruit|約束/やくそく/promise",
    ],
    [
      "expect",
      "〜はずだ",
      "Use はずだ for an expectation based on evidence. For a noun, use のはずだ.",
      "台風の影響で|試合は|中止に|なるはずです。",
      "たいふうのえいきょうでしあいはちゅうしになるはずです。",
      "I expect the match to be cancelled because of the typhoon.",
      "影響/えいきょう/influence|台風/たいふう/typhoon|試合/しあい/match|中止/ちゅうし/cancellation",
    ],
  ]),
  ...band("N2", [
    [
      "regardless",
      "〜にかかわらず",
      "A noun followed by にかかわらず means that the outcome is independent of that factor. Common in announcements.",
      "天候に|かかわらず、|大会を|開催します。",
      "てんこうにかかわらず、たいかいをかいさいします。",
      "We will hold the event regardless of the weather.",
      "天候/てんこう/weather conditions|大会/たいかい/large event|開催/かいさい/holding an event|見送る/みおくる/to defer",
    ],
    [
      "tendency",
      "〜がち",
      "Attach がち to a noun or a verb stem to describe a frequent tendency, often an undesirable one.",
      "忙しいと|食事を|抜きがちに|なります。",
      "いそがしいとしょくじをぬきがちになります。",
      "When I’m busy I tend to skip meals.",
      "食事/しょくじ/meal|抜く/ぬく/to skip|不足/ふそく/shortage|維持/いじ/maintenance",
    ],
    [
      "limit",
      "〜に限らず",
      "The first noun is one member of a larger group. に限らず extends the statement to other cases too.",
      "経験者に|限らず、|初心者も|参加できます。",
      "けいけんしゃにかぎらず、しょしんしゃもさんかできます。",
      "Both experienced participants and beginners can join.",
      "経験者/けいけんしゃ/experienced person|初心者/しょしんしゃ/beginner|参加/さんか/participation|応募/おうぼ/application",
    ],
    [
      "immediate",
      "〜次第",
      "Put the stem before ます in front of 次第 to promise action immediately after a condition is met.",
      "日程が|決まり次第、|ご連絡|します。",
      "にっていがきまりしだい、ごれんらくします。",
      "I’ll contact you as soon as the dates are set.",
      "日程/にってい/schedule|決まる/きまる/to be decided|連絡/れんらく/contact|辛うじて/かろうじて/barely",
    ],
    [
      "general",
      "〜とは限らない",
      "Use とは限らない to reject a blanket conclusion. The claim may still be true in some cases.",
      "新しい情報が|常に|正確だとは|限りません。",
      "あたらしいじょうほうがつねにせいかくだとはかぎりません。",
      "New information is not always accurate.",
      "情報/じょうほう/information|常に/つねに/always|正確/せいかく/accurate|方針/ほうしん/policy",
    ],
  ]),
  ...band("N1", [
    [
      "trigger",
      "〜を契機に",
      "Use a noun plus を契機に to identify the event that triggered a change. This is common in formal reports.",
      "開業を|契機に、|再開発が|進んだ。",
      "かいぎょうをけいきに、さいかいはつがすすんだ。",
      "The opening spurred redevelopment.",
      "開業/かいぎょう/opening for business|契機/けいき/catalyst|再開発/さいかいはつ/redevelopment|従来/じゅうらい/up to now",
    ],
    [
      "worth",
      "〜に値する",
      "Use に値する with a noun or dictionary form to express that something merits an action or evaluation.",
      "この発見は|十分に|注目に|値する。",
      "このはっけんはじゅうぶんにちゅうもくにあたいする。",
      "This discovery deserves close attention.",
      "発見/はっけん/discovery|注目/ちゅうもく/attention|値する/あたいする/to merit|懐疑的/かいぎてき/skeptical",
    ],
    [
      "only",
      "〜でなければ",
      "でなければ gives a condition after a noun. Pair it with a negative statement to restrict who can do something.",
      "本人で|なければ|知り得ない|事情がある。",
      "ほんにんでなければしりえないじじょうがある。",
      "There are circumstances only the person involved could know.",
      "本人/ほんにん/the person involved|事情/じじょう/circumstances|隔たり/へだたり/gap or difference|慣行/かんこう/customary practice",
    ],
    [
      "disregard",
      "〜をよそに",
      "Use をよそに to describe acting without regard for surrounding reactions or concerns. It can suggest disapproval.",
      "家族の|心配をよそに、|彼は|旅立った。",
      "かぞくのしんぱいをよそに、かれはたびだった。",
      "He set off despite his family’s worries.",
      "心配/しんぱい/concern|旅立つ/たびだつ/to set off|渋々/しぶしぶ/reluctantly|交渉/こうしょう/negotiation",
    ],
    [
      "choice",
      "〜ざるを得ない",
      "Replace ない with ざるを得ない to indicate that circumstances leave no choice. With する use せざるを得ない.",
      "現状を|踏まえ、|計画を|見直さざるを得ない。",
      "げんじょうをふまえ、けいかくをみなおさざるをえない。",
      "Given the current situation, we have no choice but to reconsider the plan.",
      "現状/げんじょう/current situation|踏まえる/ふまえる/to take into account|見直す/みなおす/to reconsider|踏襲/とうしゅう/following a precedent",
    ],
  ]),
];
export function matchesUnit(u: Unit, input: string) {
  const normalize = (t: string) =>
    clean(t).replace(/[\s\p{Punctuation}]/gu, "");
  return [u.parts.join(""), u.kana].some(
    (t) => normalize(t) === normalize(input),
  );
}
export function objectives(level: Level) {
  const grouped = units.filter((u) => u.level === level);
  const skills = grouped.flatMap((u) => [
    u.id,
    ...u.words.map((_, n) => u.id + ":" + n),
  ]);
  return [
    ...skills,
    ...questions.filter((q) => q.level === level).map((q) => q.id),
  ];
}
