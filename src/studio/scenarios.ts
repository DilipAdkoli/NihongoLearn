import { conversation } from "../conversation.ts";
import { clean } from "./cards.ts";
export type Turn = {
  id: string;
  japanese: string;
  english: string;
  prompt: string;
  answer: string;
  answerEnglish: string;
  reading: string;
  choices: readonly string[];
  feedback: string;
};
type Scene = { id: string; title: string; lessons: Turn[] };
type Script = [string, string, string, string, string, string, string, string];
function scenario(id: string, title: string, items: Script[]): Scene {
  return {
    id,
    title,
    lessons: items.map(
      (
        [japanese, english, answerEnglish, answer, reading, x, y, feedback],
        i,
      ) => ({
        id: id + "-" + i,
        japanese,
        english,
        answerEnglish,
        answer,
        reading,
        choices: [answer, x, y],
        prompt: "Say “" + answerEnglish + "”",
        feedback,
      }),
    ),
  };
}
export const scenarios: Scene[] = [
  ...conversation.map((group) => ({
    id: group.id,
    title: group.title,
    lessons: group.lessons.map((t) => ({ ...t, reading: t.answer })),
  })),
  scenario("checkin", "Checking into a hotel", [
    [
      "いらっしゃいませ。",
      "Welcome.",
      "I have a reservation.",
      "予約しています。",
      "よやくしています。",
      "予約しますか。",
      "予約はありません。",
      "The ています form describes a reservation you already have.",
    ],
    [
      "お名前をお願いします。",
      "Your name, please.",
      "I’m Tanaka.",
      "田中です。",
      "たなかです。",
      "田中さんですか。",
      "田中ではありません。",
      "You can give your family name followed by です. Omit さん for yourself.",
    ],
    [
      "こちらが鍵です。",
      "Here is your key.",
      "What time does breakfast start?",
      "朝食は何時からですか。",
      "ちょうしょくはなんじからですか。",
      "朝食はいくらですか。",
      "朝食はどこですか。",
      "何時 asks for the time and から marks the start.",
    ],
  ]),
  scenario("food", "Ordering at a restaurant", [
    [
      "何名様ですか。",
      "How many people?",
      "Two people.",
      "二人です。",
      "ふたりです。",
      "二つです。",
      "二時です。",
      "Use the special reading ふたり to count two people.",
    ],
    [
      "ご注文はお決まりですか。",
      "Have you decided on your order?",
      "One curry, please.",
      "カレーを一つお願いします。",
      "カレーをひとつおねがいします。",
      "カレーはありません。",
      "カレーを二つください。",
      "一つ counts a single item. を connects the order to お願いします.",
    ],
    [
      "ほかに何か。",
      "Anything else?",
      "Water, please.",
      "お水をください。",
      "おみずをください。",
      "お水は結構です。",
      "お茶をください。",
      "The polite prefix お is common when asking for water at a restaurant.",
    ],
  ]),
  scenario("lost", "At the lost and found", [
    [
      "どうしましたか。",
      "What happened?",
      "I lost my bag.",
      "かばんをなくしました。",
      "かばんをなくしました。",
      "かばんを買いました。",
      "かばんを見つけました。",
      "なくす means to lose something. The polite past is なくしました.",
    ],
    [
      "どんなかばんですか。",
      "What kind of bag?",
      "A small black bag.",
      "小さくて黒いかばんです。",
      "ちいさくてくろいかばんです。",
      "大きくて黒いかばんです。",
      "小さくて白いかばんです。",
      "Link the two descriptions by changing 小さい into 小さくて.",
    ],
    [
      "最後にどこで見ましたか。",
      "Where did you last see it?",
      "I saw it on the train.",
      "電車の中で見ました。",
      "でんしゃのなかでみました。",
      "駅の前で見ました。",
      "電車に乗ります。",
      "で marks where an action happened. 電車の中 means inside the train.",
    ],
  ]),
  scenario("work", "At the office", [
    [
      "おはようございます。",
      "Good morning.",
      "Good morning.",
      "おはようございます。",
      "おはようございます。",
      "おやすみなさい。",
      "こんばんは。",
      "Use the polite greeting when addressing a colleague in the morning.",
    ],
    [
      "会議の資料はありますか。",
      "Do you have the meeting materials?",
      "I’ll send them right away.",
      "すぐに送ります。",
      "すぐにおくります。",
      "昨日送りました。",
      "来週送ります。",
      "すぐに means right away. The object is clear so it can be omitted.",
    ],
    [
      "今日はここまでです。",
      "That’s all for today.",
      "Excuse me for leaving before you.",
      "お先に失礼します。",
      "おさきにしつれいします。",
      "お待たせしました。",
      "いただきます。",
      "お先に失礼します acknowledges leaving while others are still at work.",
    ],
  ]),
  scenario("visit", "Visiting a friend’s home", [
    [
      "どうぞ、お入りください。",
      "Please come in.",
      "Thank you for having me. (Entering.)",
      "お邪魔します。",
      "おじゃまします。",
      "ただいま。",
      "いってきます。",
      "Guests often say お邪魔します on entering someone’s home.",
    ],
    [
      "何か飲みますか。",
      "Would you like a drink?",
      "Tea, please.",
      "お茶をお願いします。",
      "おちゃをおねがいします。",
      "飲みません。",
      "水をお願いします。",
      "お茶をお願いします is a polite way to accept an offer of tea.",
    ],
    [
      "また来てくださいね。",
      "Please come again.",
      "Thank you for having me. (Leaving.)",
      "お邪魔しました。",
      "おじゃましました。",
      "お帰りなさい。",
      "お邪魔します。",
      "The past ending しました marks the end of the visit.",
    ],
  ]),
  scenario("casual", "Turning down an invitation", [
    [
      "明日、映画を見に行かない？",
      "Want to see a movie tomorrow?",
      "Sorry, tomorrow’s a bit difficult.",
      "ごめん、明日はちょっと。",
      "ごめん、あしたはちょっと。",
      "うん、明日行こう。",
      "映画を見たよ。",
      "Ending with ちょっと can leave a refusal unstated. ごめん fits close friends.",
    ],
    [
      "じゃあ、いつがいい？",
      "Then when works for you?",
      "How about Sunday?",
      "日曜日はどう？",
      "にちようびはどう？",
      "日曜日はだめ。",
      "土曜日はどう？",
      "はどう？ is a friendly way to suggest an alternative.",
    ],
    [
      "いいよ。何時にする？",
      "Sure. What time?",
      "Let’s meet at two.",
      "二時に会おう。",
      "にじにあおう。",
      "二時に会った。",
      "三時に会おう。",
      "会おう is the casual volitional of 会う. A specific meeting time takes に.",
    ],
  ]),
  scenario("station-delay", "Changing trains", [
    [
      "どちらまでですか。",
      "Where are you heading?",
      "As far as Kyoto.",
      "京都までです。",
      "きょうとまでです。",
      "京都からです。",
      "京都に住んでいます。",
      "まで marks the end of your journey. から marks the starting point.",
    ],
    [
      "途中で乗り換えてください。",
      "Please change trains along the way.",
      "Where do I change?",
      "どこで乗り換えますか。",
      "どこでのりかえますか。",
      "いつ着きますか。",
      "何番線ですか。",
      "乗り換える describes changing vehicles. どこで asks where to do it.",
    ],
    [
      "次の駅です。",
      "At the next station.",
      "Which platform is it?",
      "何番線ですか。",
      "なんばんせんですか。",
      "いくらですか。",
      "何時ですか。",
      "番線 identifies a numbered train track or platform.",
    ],
  ]),
  scenario("mobile", "Making a phone call", [
    [
      "もしもし、鈴木です。",
      "Hello, Suzuki speaking.",
      "Hello, it’s Yamada.",
      "もしもし、山田です。",
      "もしもし、やまだです。",
      "山田さんですか。",
      "鈴木です。",
      "もしもし is used on the phone. Follow it with your own name.",
    ],
    [
      "今、話せますか。",
      "Can you talk now?",
      "Sorry, I’m on the train right now.",
      "すみません、今電車の中です。",
      "すみません、いまでんしゃのなかです。",
      "今、家です。",
      "はい、大丈夫です。",
      "今 sets the time. 電車の中 describes where you are.",
    ],
    [
      "後で大丈夫ですよ。",
      "Later is fine.",
      "I’ll call you back later.",
      "後でかけ直します。",
      "あとでかけなおします。",
      "今から行きます。",
      "また会いましょう。",
      "かけ直す means call again. 後で means later.",
    ],
  ]),
  scenario("post", "Sending a parcel", [
    [
      "今日はどうされましたか。",
      "How can I help today?",
      "I’d like to send this parcel.",
      "この荷物を送りたいです。",
      "このにもつをおくりたいです。",
      "この荷物を受け取りたいです。",
      "この荷物は重いです。",
      "Attach たい to the stem 送り to express what you want to do.",
    ],
    [
      "どちらまでですか。",
      "To where?",
      "To India, please.",
      "インドまでお願いします。",
      "インドまでおねがいします。",
      "インドから来ました。",
      "インドにいます。",
      "Use まで to specify the destination in this exchange.",
    ],
    [
      "航空便でよろしいですか。",
      "Is airmail okay?",
      "Yes. How many days will it take?",
      "はい、何日かかりますか。",
      "はい、なんにちかかりますか。",
      "はい、いくらですか。",
      "いいえ、結構です。",
      "何日 asks how many days. かかる expresses the time needed.",
    ],
  ]),
  scenario("library", "At the library", [
    [
      "何をお探しですか。",
      "What are you looking for?",
      "I’m looking for a dictionary.",
      "辞書を探しています。",
      "じしょをさがしています。",
      "辞書を返しました。",
      "辞書を書いています。",
      "探しています describes a search in progress.",
    ],
    [
      "こちらです。",
      "Here it is.",
      "May I borrow this?",
      "これを借りてもいいですか。",
      "これをかりてもいいですか。",
      "これを貸しましょうか。",
      "これを借りました。",
      "借りる is to borrow. Use てもいいですか to ask permission.",
    ],
    [
      "はい、どうぞ。",
      "Yes, go ahead.",
      "When is it due?",
      "返却日はいつですか。",
      "へんきゃくびはいつですか。",
      "今日は何曜日ですか。",
      "何冊ありますか。",
      "返却日 means the date for returning something. いつ asks when.",
    ],
  ]),
];
export function responseKey(text: string) {
  return clean(text).replace(/[\s\p{Punctuation}]/gu, "");
}
export function matchesModel(turn: Turn, input: string) {
  const guess = responseKey(input);
  return (
    !!guess && [turn.answer, turn.reading].some((t) => responseKey(t) === guess)
  );
}
export function replyDiff(model: string, response: string) {
  const a = Array.from(responseKey(model)),
    b = Array.from(responseKey(response));
  const start = a.findIndex((ch, i) => ch !== b[i]);
  if (start < 0)
    return a.length === b.length
      ? "Matches the model."
      : "The model ends before “" + b.slice(a.length).join("") + "”.";
  return (
    "Compare character " +
    (start + 1) +
    " · " +
    (b[start] || "end of response") +
    " → " +
    a[start] +
    "."
  );
}
