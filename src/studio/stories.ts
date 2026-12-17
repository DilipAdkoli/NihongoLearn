import { type Card } from "./cards.ts";
import { type Exercise } from "./culture.ts";
import { type Book } from "./immersion.ts";
type Pair = [string, string];
type Word = [string, string, string];
type Question = [string, string, string, string, string];
function story(
  id: string,
  title: string,
  topic: string,
  lines: Pair[],
  words: Word[],
  question: Question,
) {
  const book: Book = {
    id: "topic:" + id,
    title: topic + " · " + title,
    cues: lines.map(([text]) => ({ text })),
    translation: lines.map(([, en]) => en).join("\n"),
  };
  const cards = words.map(([front, reading, back], i): Card => ({
    front,
    reading,
    back,
    deck: topic,
    id: "context:" + id + ":" + i,
    note: lines.find(([ja]) => ja.includes(front))?.[0],
  }));
  const gaps = cards.map((card, i): Exercise => ({
    id: "story:gap:" + id + ":" + i,
    skill: topic,
    stem: (card.note ?? "").replaceAll(card.front, "＿＿"),
    prompt: "Which word completes the line? · " + card.back,
    answer: card.front,
    choices: [
      card.front,
      cards[(i + 2) % cards.length].front,
      cards[(i + 4) % cards.length].front,
    ],
    feedback: card.reading + " · " + card.note,
  }));
  const [prompt, answer, b, c, feedback] = question;
  const check: Exercise = {
    id: "story:check:" + id,
    skill: topic,
    stem: lines.map(([ja]) => ja).join("\n"),
    prompt,
    answer,
    choices: [answer, b, c],
    feedback,
  };
  return { id, title, topic, lines, book, cards, gaps, check };
}

export const stories = [
  story(
    "game",
    "One more match",
    "Gaming",
    [
      [
        "今夜、友達とオンラインでゲームをします。",
        "Tonight I’m playing an online game with my friends.",
      ],
      [
        "最初の試合では、チームが二つに分かれました。",
        "In the first match, our team split into two groups.",
      ],
      [
        "一人で進んだ私は、すぐに負けました。",
        "I went ahead alone and lost right away.",
      ],
      ["次は仲間と一緒に動きます。", "Next time I’ll move with my teammates."],
    ],
    [
      ["今夜", "こんや", "tonight"],
      ["友達", "ともだち", "friend"],
      ["最初", "さいしょ", "first"],
      ["試合", "しあい", "match"],
      ["一人", "ひとり", "one person"],
      ["仲間", "なかま", "teammate"],
    ],
    [
      "What will the player do next?",
      "Stay with the team",
      "Play alone",
      "Go to bed",
      "仲間と一緒に means together with the team.",
    ],
  ),
  story(
    "comic",
    "The blank page",
    "Manga",
    [
      [
        "妹は毎週、短い漫画を描きます。",
        "Every week my younger sister draws a short comic.",
      ],
      [
        "今週の主人公は小さな猫です。",
        "This week the main character is a little cat.",
      ],
      [
        "最後のページには絵がありません。",
        "There’s no picture on the last page.",
      ],
      ["読者が自分で結末を描くのです。", "The readers draw their own ending."],
    ],
    [
      ["妹", "いもうと", "younger sister"],
      ["毎週", "まいしゅう", "every week"],
      ["漫画", "まんが", "comic"],
      ["主人公", "しゅじんこう", "main character"],
      ["読者", "どくしゃ", "reader"],
      ["結末", "けつまつ", "ending"],
    ],
    [
      "Who draws the ending?",
      "The readers",
      "The younger sister",
      "The cat",
      "読者が identifies who draws the ending.",
    ],
  ),
  story(
    "anime",
    "A familiar voice",
    "Anime",
    [
      [
        "新しいアニメを字幕なしで見ました。",
        "I watched a new anime without subtitles.",
      ],
      [
        "ロボットの声を聞いて、兄と顔を見合わせました。",
        "When we heard the robot’s voice, my older brother and I looked at each other.",
      ],
      [
        "昔、大好きだった番組の声優さんでした。",
        "It was a voice actor from a show we used to love.",
      ],
      ["二人で昔の歌を歌いました。", "The two of us sang the old song."],
    ],
    [
      ["字幕", "じまく", "subtitles"],
      ["声", "こえ", "voice"],
      ["兄", "あに", "older brother"],
      ["昔", "むかし", "long ago"],
      ["番組", "ばんぐみ", "show"],
      ["声優", "せいゆう", "voice actor"],
    ],
    [
      "Why did they recognize the robot’s voice?",
      "They knew it from an older show",
      "They read the subtitles",
      "Their brother played the role",
      "昔、大好きだった番組 refers to a show they loved long ago.",
    ],
  ),
  story(
    "music",
    "At the station",
    "Music",
    [
      [
        "駅の前で高校生がギターを弾いていました。",
        "A high school student was playing guitar outside the station.",
      ],
      [
        "電車まで五分しかありません。",
        "I only had five minutes until my train.",
      ],
      [
        "でも、好きな曲が始まったので、最後まで聞きました。",
        "But my favorite tune started, so I listened to the end.",
      ],
      ["次の電車に乗りました。", "I took the next train."],
    ],
    [
      ["駅", "えき", "station"],
      ["高校生", "こうこうせい", "high school student"],
      ["電車", "でんしゃ", "train"],
      ["五分", "ごふん", "five minutes"],
      ["曲", "きょく", "tune"],
      ["最後", "さいご", "end"],
    ],
    [
      "Why did the narrator take a later train?",
      "To hear the whole song",
      "The train was cancelled",
      "To buy a guitar",
      "最後まで indicates listening all the way to the end.",
    ],
  ),
  story(
    "campus",
    "A surprise quiz",
    "College",
    [
      [
        "授業の前に、図書館で友達に会いました。",
        "Before class I met a friend at the library.",
      ],
      [
        "今日の小テストについて聞いて、びっくりしました。",
        "I was surprised to hear about today’s quiz.",
      ],
      [
        "二人で昨日のノートを読みました。",
        "We read yesterday’s notes together.",
      ],
      [
        "ところが、テストは来週でした。",
        "It turned out the quiz was next week.",
      ],
    ],
    [
      ["授業", "じゅぎょう", "class"],
      ["図書館", "としょかん", "library"],
      ["今日", "きょう", "today"],
      ["昨日", "きのう", "yesterday"],
      ["ノート", "ノート", "notebook"],
      ["来週", "らいしゅう", "next week"],
    ],
    [
      "When is the actual quiz?",
      "Next week",
      "This morning",
      "Yesterday",
      "ところが signals a surprise. The final sentence corrects the earlier information.",
    ],
  ),
  story(
    "code",
    "The missing zero",
    "Programming",
    [
      [
        "大学で友達と小さなアプリを作っています。",
        "At university I’m building a small app with a friend.",
      ],
      [
        "数字を入力しても、画面に何も出ません。",
        "Even when I enter a number, nothing appears on the screen.",
      ],
      [
        "原因はプログラムの中の小さな間違いでした。",
        "It was a small mistake in the program.",
      ],
      [
        "ゼロを一つ加えると、正しく動きました。",
        "After I added one zero it worked correctly.",
      ],
    ],
    [
      ["大学", "だいがく", "university"],
      ["アプリ", "アプリ", "app"],
      ["数字", "すうじ", "number"],
      ["入力", "にゅうりょく", "input"],
      ["画面", "がめん", "screen"],
      ["原因", "げんいん", "cause"],
    ],
    [
      "How did the narrator fix the problem?",
      "Added a zero",
      "Replaced the screen",
      "Deleted the app",
      "ゼロを一つ加える means to add one zero.",
    ],
  ),
  story(
    "station",
    "A different platform",
    "Travel",
    [
      ["京都行きの電車を待っています。", "I’m waiting for the train to Kyoto."],
      ["切符には三番線と書いてあります。", "My ticket says platform three."],
      [
        "今、駅員さんから変更のお知らせがありました。",
        "A station employee just announced a change.",
      ],
      ["急いで五番線まで走りました。", "I hurried over to platform five."],
    ],
    [
      ["京都", "きょうと", "Kyoto"],
      ["切符", "きっぷ", "ticket"],
      ["三番線", "さんばんせん", "platform three"],
      ["駅員", "えきいん", "station employee"],
      ["変更", "へんこう", "change"],
      ["五番線", "ごばんせん", "platform five"],
    ],
    [
      "Where did the traveler go after the announcement?",
      "Platform five",
      "Platform three",
      "The ticket office",
      "五番線まで gives the destination of the run.",
    ],
  ),
  story(
    "cooking",
    "The secret ingredient",
    "Cooking",
    [
      [
        "日曜日に祖母とカレーを作りました。",
        "On Sunday I made curry with my grandmother.",
      ],
      ["肉と野菜を鍋に入れました。", "We put meat and vegetables in the pot."],
      [
        "祖母は最後にりんごを少し加えました。",
        "My grandmother added a little apple at the end.",
      ],
      ["甘い香りが台所に広がりました。", "A sweet aroma filled the kitchen."],
    ],
    [
      ["日曜日", "にちようび", "Sunday"],
      ["祖母", "そぼ", "grandmother"],
      ["野菜", "やさい", "vegetables"],
      ["鍋", "なべ", "cooking pot"],
      ["香り", "かおり", "aroma"],
      ["台所", "だいどころ", "kitchen"],
    ],
    [
      "What did the grandmother add at the end?",
      "Apple",
      "Meat",
      "Sugar",
      "りんごを少し means a little apple.",
    ],
  ),
  story(
    "work",
    "An early meeting",
    "Work",
    [
      [
        "明日の会議は朝九時からです。",
        "Tomorrow’s meeting starts at nine in the morning.",
      ],
      [
        "先輩に資料の確認をお願いしました。",
        "I asked a senior colleague to check the materials.",
      ],
      [
        "一枚目に古い日付が残っていました。",
        "An old date was still on the first page.",
      ],
      [
        "印刷する前に直せてよかったです。",
        "I’m glad I could fix it before printing.",
      ],
    ],
    [
      ["明日", "あした", "tomorrow"],
      ["会議", "かいぎ", "meeting"],
      ["先輩", "せんぱい", "senior colleague"],
      ["資料", "しりょう", "materials"],
      ["日付", "ひづけ", "date"],
      ["印刷", "いんさつ", "printing"],
    ],
    [
      "What needed correcting?",
      "The date",
      "The price",
      "The room number",
      "古い日付 means an old date.",
    ],
  ),
  story(
    "festival",
    "The sound of summer",
    "Festivals",
    [
      [
        "夏祭りの日、浴衣を着て川へ行きました。",
        "On the day of the summer festival I wore a yukata and went to the river.",
      ],
      ["空には大きな雲が出ていました。", "There were big clouds in the sky."],
      [
        "太鼓の音が止まると、雨が降り始めました。",
        "When the drums stopped, it started to rain.",
      ],
      [
        "花火は明日の夜に延期されました。",
        "The fireworks were postponed until tomorrow night.",
      ],
    ],
    [
      ["夏祭り", "なつまつり", "summer festival"],
      ["浴衣", "ゆかた", "light cotton kimono"],
      ["雲", "くも", "cloud"],
      ["太鼓", "たいこ", "drum"],
      ["花火", "はなび", "fireworks"],
      ["延期", "えんき", "postponement"],
    ],
    [
      "What was postponed?",
      "The fireworks",
      "A boat trip",
      "The drum rehearsal",
      "花火は identifies the event that was postponed.",
    ],
  ),
  story(
    "sport",
    "A borrowed racket",
    "Sports",
    [
      [
        "放課後、体育館で卓球をしました。",
        "After school I played table tennis in the gym.",
      ],
      [
        "ラケットを家に忘れたので、友達に借りました。",
        "I left my racket at home, so I borrowed one from a friend.",
      ],
      [
        "いつものラケットより少し重かったです。",
        "It was a little heavier than my usual racket.",
      ],
      [
        "練習の後で、友達に返しました。",
        "I returned it to my friend after practice.",
      ],
    ],
    [
      ["放課後", "ほうかご", "after school"],
      ["体育館", "たいいくかん", "gymnasium"],
      ["卓球", "たっきゅう", "table tennis"],
      ["ラケット", "ラケット", "racket"],
      ["家", "いえ", "home"],
      ["練習", "れんしゅう", "practice"],
    ],
    [
      "How was the borrowed racket different?",
      "It was heavier",
      "It was lighter",
      "It was broken",
      "重かった is the past tense of 重い, heavy.",
    ],
  ),
  story(
    "shop",
    "A small favor",
    "Shopping",
    [
      [
        "コンビニでお弁当とお茶を買いました。",
        "I bought a boxed lunch and tea at a convenience store.",
      ],
      [
        "店員さんが袋を使うかどうか聞きました。",
        "The clerk asked whether I needed a bag.",
      ],
      [
        "かばんがあるので、袋は断りました。",
        "I declined because I had my own bag.",
      ],
      [
        "でも、箸は一膳もらいました。",
        "I did get one pair of chopsticks, though.",
      ],
    ],
    [
      ["コンビニ", "コンビニ", "convenience store"],
      ["お弁当", "おべんとう", "boxed lunch"],
      ["お茶", "おちゃ", "tea"],
      ["店員", "てんいん", "store clerk"],
      ["袋", "ふくろ", "bag"],
      ["一膳", "いちぜん", "one pair of chopsticks"],
    ],
    [
      "What did the customer accept?",
      "Chopsticks",
      "A shopping bag",
      "A receipt for a return",
      "でも introduces the contrast. The customer declined a bag and accepted chopsticks.",
    ],
  ),
];
export const storyWords = stories.flatMap((s) =>
  s.cards.map((c) => ({ spelling: c.front, kana: c.reading, meaning: c.back })),
);
export function dailyWord(date: Date) {
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000,
  );
  const story = stories[day % stories.length];
  const card =
    story.cards[Math.floor(day / stories.length) % story.cards.length];
  return { story, card };
}
