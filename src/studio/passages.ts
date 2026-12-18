import type { Level, Question } from "./examBank.ts";
export type Passage = {
  id: string;
  level: Level;
  section: "Reading" | "Listening";
  title: string;
  body: string;
  summary: string;
  glossary: string;
  checks: [
    prompt: string,
    answer: string,
    alt: string,
    other: string,
    reason: string,
  ][];
};
export const passages: Passage[] = [
  {
    id: "text-5-1",
    level: "N5",
    section: "Reading",
    title: "The library bag",
    body: "きょうは　土よう日です。あさ、わたしは　としょかんで　本を　二さつ　かりました。あかい　かばんに　本を　いれました。あおい　かばんには　おべんとうが　あります。ひるに　こうえんで　食べます。",
    summary:
      "On Saturday morning I borrowed two books and put them in the red bag. My lunch is in the blue one. I’ll eat at the park at noon.",
    glossary: "二さつ（にさつ）two books · かりる borrow · いれる put in",
    checks: [
      [
        "Which bag holds the library books?",
        "The red one",
        "The blue one",
        "Both bags",
        "あかい　かばんに marks where the speaker put the books.",
      ],
      [
        "Where will the speaker eat?",
        "At the park",
        "In the library",
        "At home",
        "ひるに is when. こうえんで is where.",
      ],
    ],
  },
  {
    id: "text-5-2",
    level: "N5",
    section: "Reading",
    title: "A note on the fridge",
    body: "ゆいさんへ。れいぞうこに　ケーキが　三つ　あります。一つは　お父さんのです。あとの　二つは　ゆいさんと　弟のです。お母さんは　もう　食べました。ごはんの　あとで　食べてね。",
    summary:
      "Yui, one of the three cakes in the fridge is Dad’s. The other two are for you and your younger brother. Mom has already eaten. Eat yours after dinner.",
    glossary:
      "三つ（みっつ）three things · あとで afterwards · 弟（おとうと）younger brother",
    checks: [
      [
        "Who has already eaten?",
        "Mom",
        "Yui",
        "Dad",
        "もう　食べました means already ate.",
      ],
      [
        "How many cakes belong to Yui and her brother together?",
        "Two",
        "Three",
        "One",
        "あとの　二つ means the remaining two after Dad’s portion.",
      ],
    ],
  },
  {
    id: "text-5-3",
    level: "N5",
    section: "Reading",
    title: "The pool notice",
    body: "プールは　火よう日から　日よう日まで　あいています。あさ　九時から　よる　七時までです。日よう日は　ごご　五時に　しまります。月よう日は　やすみです。タオルを　もってきてください。",
    summary:
      "The pool opens Tuesday through Sunday from nine to seven, closing at five on Sunday. Monday is a day off. Bring a towel.",
    glossary: "あいています is open · しまります closes · もってくる bring",
    checks: [
      [
        "When can you swim?",
        "Tuesday at six in the evening",
        "Sunday at six in the evening",
        "Monday at ten in the morning",
        "Sunday hours end early. Monday is a holiday for the pool.",
      ],
      [
        "What must visitors bring?",
        "A towel",
        "A book",
        "A chair",
        "もってきてください asks you to bring the preceding item.",
      ],
    ],
  },
  {
    id: "text-5-4",
    level: "N5",
    section: "Reading",
    title: "How I get to school",
    body: "うちから　学校まで　あるいて　三十分です。バスでは　十分です。いつもは　ともだちと　あるきます。でも、きょうは　あめですから、バスで　行きます。ともだちは　きょう　学校に　来ません。",
    summary:
      "It takes thirty minutes on foot or ten by bus. I usually walk with a friend. Today I’m taking the bus because of the rain. My friend is absent.",
    glossary: "あるいて on foot · いつも usually · あめ rain",
    checks: [
      [
        "How long is the usual trip?",
        "Thirty minutes",
        "Ten minutes",
        "Twenty minutes",
        "いつもは introduces the normal routine, walking.",
      ],
      [
        "Why take the bus today?",
        "It’s raining",
        "School starts early",
        "The friend has a car",
        "あめですから gives the reason directly.",
      ],
    ],
  },
  {
    id: "text-5-5",
    level: "N5",
    section: "Listening",
    title: "The station clock",
    body: "もしもし、けんさん。いま、えきです。えきの　まえに　大きい　とけいが　ありますね。わたしは　その　下に　います。白い　シャツを　きています。",
    summary:
      "Hi Ken, I’m at the station under the big clock out front. I’m wearing a white shirt.",
    glossary: "とけい clock · 下（した）below · 白い（しろい）white",
    checks: [
      [
        "Where is the caller waiting?",
        "Under the clock",
        "On a train",
        "Inside a shop",
        "その refers to the clock. 下に means underneath.",
      ],
      [
        "How can Ken spot the caller?",
        "A white shirt",
        "A white hat",
        "A black shirt",
        "白い describes シャツ.",
      ],
    ],
  },
  {
    id: "text-5-6",
    level: "N5",
    section: "Listening",
    title: "Something to drink",
    body: "おちゃと　コーヒー、どちらが　いいですか。おちゃを　おねがいします。あついのですか。いいえ、つめたいのが　いいです。じゃあ、すこし　まってください。",
    summary:
      "Tea or coffee? Tea, please. Hot? No, cold would be good. Please wait a moment.",
    glossary: "どちら which of two · つめたい cold · すこし a little",
    checks: [
      [
        "What did the customer choose?",
        "Cold tea",
        "Hot tea",
        "Cold coffee",
        "The drink is おちゃ. The customer rejects あつい and chooses つめたい.",
      ],
      [
        "What should the customer do now?",
        "Wait a moment",
        "Buy coffee",
        "Go outside",
        "まってください is a request to wait.",
      ],
    ],
  },
  {
    id: "text-5-7",
    level: "N5",
    section: "Listening",
    title: "An evening call",
    body: "あしたの　えいがは　六時に　はじまります。五時半に　えいがかんの　まえで　あいましょう。きっぷは　わたしが　かいました。お金は　あした　ください。",
    summary:
      "Tomorrow’s movie starts at six. Let’s meet in front of the cinema at five thirty. I bought the tickets. Pay me tomorrow.",
    glossary: "えいが movie · はじまる begin · きっぷ ticket",
    checks: [
      [
        "When should the listener arrive?",
        "5:30",
        "6:00",
        "6:30",
        "五時半 is the meeting time. 六時 is the start.",
      ],
      [
        "What should the listener bring tomorrow?",
        "Money",
        "Tickets for both people",
        "A map",
        "The speaker has bought the tickets and asks for お金.",
      ],
    ],
  },
  {
    id: "text-5-8",
    level: "N5",
    section: "Listening",
    title: "A quick errand",
    body: "スーパーに　行きますが、何か　いりますか。パンを　一つと　りんごを　四つ、おねがいします。牛乳は　どうですか。牛乳は　まだ　ありますから、いいです。",
    summary:
      "I’m going shopping. Need anything? One loaf and four apples, please. Milk? We still have some, so no thanks.",
    glossary: "いります need · 四つ（よっつ）four · 牛乳（ぎゅうにゅう）milk",
    checks: [
      [
        "How many apples are needed?",
        "Four",
        "One",
        "Five",
        "Listen for りんごを　四つ. 一つ belongs to the bread.",
      ],
      [
        "Why skip the milk?",
        "There’s some left",
        "Nobody likes it",
        "It costs too much",
        "まだ　あります means some is still available.",
      ],
    ],
  },
  {
    id: "text-4-1",
    level: "N4",
    section: "Reading",
    title: "A missing umbrella",
    body: "きのう図書館で勉強してから、入口に置いた黒いかさを取りに行きました。でも、同じようなかさが三本あって、どれが自分のか分かりません。私のかさには妹が名前を書いてくれたことを思い出しました。それで間違えずに持って帰ることができました。",
    summary:
      "After studying I found three similar umbrellas at the entrance. I remembered my sister had written my name on mine and got the right one home.",
    glossary:
      "入口（いりぐち）entrance · 思い出す recall · 間違えずに without making a mistake",
    checks: [
      [
        "Why was it hard to choose an umbrella?",
        "Several looked alike",
        "The entrance was locked",
        "It was too dark",
        "同じような means similar. 三本 counts long objects.",
      ],
      [
        "What helped the writer identify it?",
        "A name written by a sister",
        "A different color",
        "A library sticker",
        "名前を書いてくれた describes what the sister did for the writer.",
      ],
    ],
  },
  {
    id: "text-4-2",
    level: "N4",
    section: "Reading",
    title: "Saturday cooking class",
    body: "今週の料理教室では、魚を使わないおすしを作ります。十時に始めますから、十五分前までに二階の教室に来てください。エプロンは貸しますが、手をふく物は自分で用意してください。休む場合は金曜日の夕方までに電話をお願いします。",
    summary:
      "The sushi class uses no fish. Arrive upstairs by 9:45 for a ten o’clock start. Aprons are available. Bring something to dry your hands. Call by Friday evening to cancel.",
    glossary: "貸す lend · ふく wipe · 場合（ばあい）in case",
    checks: [
      [
        "What is the latest requested arrival time?",
        "9:45",
        "10:15",
        "10:00",
        "十五分前までに works back fifteen minutes from ten.",
      ],
      [
        "What should a participant prepare?",
        "A hand towel",
        "An apron",
        "Some fish",
        "手をふく物 is something for wiping hands. The school lends aprons.",
      ],
    ],
  },
  {
    id: "text-4-3",
    level: "N4",
    section: "Reading",
    title: "A better commute",
    body: "前は毎朝電車の中で本を読んでいました。引っ越してからは電車に乗る時間が短くなったので、今は昼休みに読むようにしています。会社の近くに小さい公園があり、天気のいい日はそこで読みます。雨の日だけ会社の食堂を使います。",
    summary:
      "Since moving, my train ride has become shorter. I’ve made a habit of reading at lunch, usually in a park and in the cafeteria when it rains.",
    glossary: "引っ越す move house · ようにする make a habit · 食堂 cafeteria",
    checks: [
      [
        "Why did the writer change reading time?",
        "The train ride is shorter",
        "The train is always packed",
        "There are no books at home",
        "短くなったので gives the cause of the change.",
      ],
      [
        "On a rainy day, where does the writer read?",
        "In the company cafeteria",
        "At the park",
        "On the morning train",
        "雨の日だけ limits cafeteria use to rainy days.",
      ],
    ],
  },
  {
    id: "text-4-4",
    level: "N4",
    section: "Reading",
    title: "A letter from a host family",
    body: "来月こちらへ来ると聞いて、家族みんなで楽しみにしています。駅には父が車で迎えに行く予定でしたが、仕事が入ってしまいました。代わりに兄が行きます。着いたら、駅の外に出ないで、花屋の前で待っていてください。写真で見た青い帽子をかぶって行くそうです。",
    summary:
      "Dad has to work, so my older brother will meet you. Wait inside the station by the flower shop. He says he’ll wear the blue hat you saw in the photo.",
    glossary: "迎えに行く go to meet · 代わりに instead · そうです reportedly",
    checks: [
      [
        "Who is coming to the station?",
        "The older brother",
        "The father",
        "The whole family",
        "予定でしたが marks a plan that changed. 代わりに introduces the replacement.",
      ],
      [
        "Where should the visitor wait?",
        "At the flower shop inside",
        "Outside by the car",
        "At the family home",
        "外に出ないで asks the guest to stay inside.",
      ],
    ],
  },
  {
    id: "text-4-5",
    level: "N4",
    section: "Listening",
    title: "Returning a bicycle",
    body: "自転車は夕方六時までにこちらへ返してください。もし六時に間に合わなかったら、駅の北口の店でも返せます。そちらは八時まで開いています。ただし、どちらの店でも、返すときにこの紙を見せてください。",
    summary:
      "Return the bicycle here by six, or to the shop at the north exit by eight. Show the slip at either shop.",
    glossary: "返す return · 間に合う be on time · ただし however",
    checks: [
      [
        "Where can you go at seven?",
        "The north exit shop",
        "Only the rental counter here",
        "The south exit shop",
        "そちら refers to the second shop, which closes at eight.",
      ],
      [
        "What is required at either location?",
        "Show the slip",
        "Pay again",
        "Make a call",
        "どちらの店でも makes the instruction apply to both.",
      ],
    ],
  },
  {
    id: "text-4-6",
    level: "N4",
    section: "Listening",
    title: "Packing for a hike",
    body: "明日の山、何を持って行けばいい。飲み物とお昼ご飯だね。地図はもう印刷したよ。じゃ、ぼくが二人分のおにぎりを作るよ。ありがとう。飲み物は重いから、一人ずつ持って行こう。",
    summary:
      "We’ll need lunch and drinks. The map is printed. I’ll make rice balls for two. Thanks. Drinks are heavy, so let’s each carry our own.",
    glossary: "二人分 for two · 一人ずつ each person · 印刷する print",
    checks: [
      [
        "What will the second volunteer make for both people?",
        "Rice balls",
        "Drinks",
        "A map",
        "二人分のおにぎり means rice balls for two.",
      ],
      [
        "How will they handle drinks?",
        "Each brings their own",
        "One carries both",
        "They will buy them on the mountain",
        "一人ずつ distributes the task.",
      ],
    ],
  },
  {
    id: "text-4-7",
    level: "N4",
    section: "Listening",
    title: "Calling the clinic",
    body: "もしもし、今日三時に予約した森です。少し遅れそうなんですが。三時半までに来られますか。四時ごろになると思います。では、今日なら五時に空きがあります。明日の午前中も大丈夫ですよ。明日は仕事なので、今日のほうでお願いします。",
    summary:
      "Mori will miss the appointment. Four isn’t offered. The clinic offers five today or tomorrow morning. Mori works tomorrow and chooses today.",
    glossary: "予約（よやく）appointment · 空き opening · 遅れそう likely late",
    checks: [
      [
        "What time is finally chosen?",
        "Five today",
        "Four today",
        "Tomorrow morning",
        "今日のほう selects today’s offered slot, which is five.",
      ],
      [
        "Why reject tomorrow?",
        "Mori has work",
        "The clinic is closed",
        "Only afternoons are free",
        "明日は仕事なので explains the choice.",
      ],
    ],
  },
  {
    id: "text-4-8",
    level: "N4",
    section: "Listening",
    title: "After the school concert",
    body: "昨日のコンサート、どうだった。歌はとてもよかったよ。でも、後ろの席だったから、ピアノを弾いている友達の顔がよく見えなかったんだ。写真は撮れた。ううん、中では写真を撮ってはいけなかったから、終わってから外で一緒に撮ったよ。",
    summary:
      "The singing was good, but from the back I couldn’t see my pianist friend’s face. Photos were banned indoors, so we took one outside afterwards.",
    glossary: "後ろ back · 弾く play an instrument · てはいけない must not",
    checks: [
      [
        "What was difficult from the seat?",
        "Seeing a friend’s face",
        "Hearing the singing",
        "Finding the exit",
        "よく見えなかった reports poor visibility.",
      ],
      [
        "When did they take a photo?",
        "Outside after the show",
        "During the piano piece",
        "Before going inside",
        "終わってから puts the photo after the concert.",
      ],
    ],
  },
  {
    id: "text-3-1",
    level: "N3",
    section: "Reading",
    title: "The unstaffed vegetable stall",
    body: "駅までの道に、畑で取れた野菜を売る小さな台がある。店の人はいないので、買う人が自分で箱にお金を入れる。ある朝、箱の横に「おつりの代わりにどうぞ」と書いた紙と、短いきゅうりが何本か置いてあった。ちょうど百円玉がなくて困っていた私は、二百円を入れ、百五十円のトマトときゅうりを一本もらった。次の朝から、その台を見るのが少し楽しみになった。",
    summary:
      "At an unattended stand, customers could take short cucumbers instead of change. The narrator paid 200 yen for 150-yen tomatoes and took one cucumber. The arrangement made the stop a small pleasure.",
    glossary: "畑（はたけ）field · おつり change · 百円玉 hundred-yen coin",
    checks: [
      [
        "What problem did the sign solve?",
        "Customers lacked exact coins",
        "The stand had no prices",
        "The tomatoes were not for sale",
        "おつりの代わりに offers produce instead of change.",
      ],
      [
        "What best explains the last line?",
        "A small surprise brightened a routine",
        "The writer plans to get free tomatoes",
        "The shop now has a cashier",
        "少し楽しみ signals anticipation after the unusual solution.",
      ],
    ],
  },
  {
    id: "text-3-2",
    level: "N3",
    section: "Reading",
    title: "Changing the book club",
    body: "私たちの読書会では、全員が同じ本を読んでから集まっていた。ところが、忙しくて最後まで読めなかった人が参加をあきらめることが増えた。そこで、今月からは最初の三十ページだけを共通の範囲にした。続きを知っている人は結末を話さないという約束もした。すると、途中で読むのをやめた理由まで話題になり、前よりいろいろな意見が出るようになった。",
    summary:
      "People skipped the club when they couldn’t finish a book. Now only thirty pages are required and endings stay secret. Discussing why people stopped brought more varied opinions.",
    glossary:
      "範囲（はんい）scope · 結末（けつまつ）ending · 話題（わだい）topic",
    checks: [
      [
        "What does a member who finished have to avoid?",
        "Revealing the ending",
        "Attending the meeting",
        "Reading past page thirty",
        "The agreement is 結末を話さない. Reading ahead remains possible.",
      ],
      [
        "What changed unexpectedly?",
        "Abandoning the book became a discussion topic",
        "Everyone finished before coming",
        "Only the leaders gave opinions",
        "理由まで means even the reasons for stopping were discussed.",
      ],
    ],
  },
  {
    id: "text-3-3",
    level: "N3",
    section: "Reading",
    title: "Community hall booking",
    body: "来月から、市民ホールの予約方法が変わります。市内に住む方は、利用日の二か月前の同じ日から申し込めます。その日が休館日の場合は、次に開館する日から受け付けます。市外の方は、これまでどおり一か月前からです。申し込みは窓口でもウェブサイトでもできますが、ピアノを使う場合は、予約後一週間以内に、必ず電話でお知らせください。",
    summary:
      "Residents can book two months ahead, moving to the next open day after a closure. Others can still book one month ahead. Piano users must call within one week of booking.",
    glossary:
      "休館日（きゅうかんび）closed day · 窓口 counter · 以内（いない）within",
    checks: [
      [
        "A resident wants June 12. April 12 is closed and April 13 is open. When can they first apply?",
        "April 13",
        "April 12",
        "May 12",
        "Two months before June 12 gives April 12. The closure shifts it to the next open day.",
      ],
      [
        "An online booking needs a piano. What else is required?",
        "Call within a week of booking",
        "Book again at the counter",
        "Call one month before use",
        "予約後 fixes the starting point for the one-week deadline.",
      ],
    ],
  },
  {
    id: "text-3-4",
    level: "N3",
    section: "Reading",
    title: "Looking back at old photos",
    body: "旅行が好きな父は、行った先で必ず駅の写真を撮る。子どものころの私は、せっかく海まで来たのに、どうしてこんな普通の建物を撮るのだろうと思っていた。先日、久しぶりにその町を訪ねてみると、海の景色は記憶の中とほとんど同じだった。一方、駅は新しくなり、小さな売店も木のベンチもなくなっていた。帰ってから、父のアルバムを開きたくなった。",
    summary:
      "The father photographed ordinary stations on trips. Years later the sea looked the same but the old station had disappeared. The writer now wants to revisit it in the album.",
    glossary:
      "せっかく after going to the trouble · 一方 meanwhile · 売店 kiosk",
    checks: [
      [
        "What puzzled the child?",
        "Photographing an ordinary station by the sea",
        "Traveling without a camera",
        "The lack of a train",
        "こんな普通の建物 expresses the child’s surprise at the subject.",
      ],
      [
        "Why open the album now?",
        "To recover details that disappeared",
        "To compare the price of tickets",
        "To find out whether the sea changed color",
        "The lost kiosk and bench give the old pictures new value.",
      ],
    ],
  },
  {
    id: "text-3-5",
    level: "N3",
    section: "Listening",
    title: "The office handover",
    body: "明日の説明会の準備だけど、資料のコピーはもう済んだ。はい、参加者の分は机に置いてあります。ただ、今日になって三人増えたそうです。じゃあ、予備も入れて五部追加してくれる。机を増やすのは私がやるから。分かりました。終わったら受付を手伝いに行ってもいいですか。うん、助かるよ。",
    summary:
      "Three more people are attending. The assistant will make five extra copies including spares, then help at reception. The supervisor will handle the desks.",
    glossary: "資料 handouts · 予備（よび）spare · 五部 five copies",
    checks: [
      [
        "How many additional copies are requested?",
        "Five",
        "Three",
        "Eight",
        "予備も入れて includes spares in the requested five.",
      ],
      [
        "What should the assistant do after copying?",
        "Help at reception",
        "Set up the desks",
        "Call all the participants",
        "The supervisor takes the desks. The final exchange approves helping at reception.",
      ],
    ],
  },
  {
    id: "text-3-6",
    level: "N3",
    section: "Listening",
    title: "A delay on the local line",
    body: "お客様にお知らせいたします。強い風のため、海岸線の列車は現在、南駅と港駅の間で運転を見合わせています。港駅へお急ぎの方は、南駅西口から出る臨時バスをご利用ください。お手持ちの切符でご乗車いただけます。なお、中央駅方面の列車は、十分ほど遅れておりますが、運転を続けています。",
    summary:
      "Wind has stopped trains between Minami and Minato. A bus leaves the west exit of Minami and accepts rail tickets. Trains toward Central are running ten minutes late.",
    glossary:
      "運転を見合わせる suspend service · 臨時（りんじ）temporary · 方面 direction",
    checks: [
      [
        "How should someone at Minami get to Minato quickly?",
        "Use the west exit bus with their ticket",
        "Buy a second rail ticket",
        "Take the train toward Central",
        "The special bus accepts お手持ちの切符, the ticket already in hand.",
      ],
      [
        "What is happening toward Central?",
        "Trains run with a delay",
        "All trains have stopped",
        "Only buses run",
        "運転を続けています is the key contrast with the suspended section.",
      ],
    ],
  },
  {
    id: "text-3-7",
    level: "N3",
    section: "Listening",
    title: "Where to eat tonight",
    body: "新しくできた駅前の店、今晩行ってみない。行きたいけど、あそこ、予約しないと一時間は待つらしいよ。七時から映画だしね。じゃ、先に映画を見て、そのあとにする。終わるのは九時半だよ。あの店は九時に閉まるんじゃなかった。そうか。今日はいつもの店で軽く食べて、新しい店は週末に予約しようか。うん、そうしよう。",
    summary:
      "The new restaurant has a long wait and closes before the movie ends. They settle on their usual place tonight and a reservation for the weekend.",
    glossary:
      "駅前 in front of the station · 軽く lightly · いつもの the usual",
    checks: [
      [
        "Why is after the movie unsuitable?",
        "The restaurant will be closed",
        "There is no train",
        "The movie starts too late for a reservation at noon",
        "The film ends at 9:30 and the restaurant closes at 9.",
      ],
      [
        "What have they decided for tonight?",
        "Eat something light at their usual place",
        "Wait an hour at the new one",
        "Skip the film",
        "The repeated そうしよう confirms the last proposal.",
      ],
    ],
  },
  {
    id: "text-3-8",
    level: "N3",
    section: "Listening",
    title: "A pottery workshop",
    body: "今日は、まず土で好きな形のカップを作ります。色をつけるのは、乾かして一度焼いたあとですから、来週になります。来週来られない方は、見本の中から今日のうちに色を選んでおいてください。こちらで色をつけておきます。完成したものは、来月五日以降に取りに来てください。ご希望の方には送料をいただいて、お送りします。",
    summary:
      "Shape a cup today and color it after firing next week. Anyone who can’t return should pick a color now. Pickup starts on the fifth next month. Shipping costs extra.",
    glossary: "土 clay · 焼く fire · 送料（そうりょう）postage",
    checks: [
      [
        "If you cannot come next week, what do you do today?",
        "Pick a color from the samples",
        "Paint the wet cup",
        "Take the cup home unpainted",
        "今日のうちに means before today is over. The teacher will color it later.",
      ],
      [
        "How can the finished cup reach your home?",
        "Pay for shipping",
        "Wait for free delivery",
        "Collect it tomorrow",
        "送料をいただいて means the workshop charges postage.",
      ],
    ],
  },
  {
    id: "text-2-1",
    level: "N2",
    section: "Reading",
    title: "A repair shop with a queue",
    body: "駅裏の修理店では、簡単な修理ほど客を待たせることがある。部品の交換なら預かってすぐに済ませられるのに、緩んだねじ一本を締め直すような場合には、店主が手を空けるまで待ってもらうのだ。初めは妙な店だと思った。ところが、隣に座った客の話では、店主は必ず客の目の前で道具の使い方から説明するのだという。「それでは次から商売にならないでしょう」と尋ねると、店主は笑って、「自分で直せると分かれば、少し具合が悪くなったくらいで捨てたりしないでしょう。いよいよ手に負えなくなったときには、またここを思い出してくれますよ」と答えた。",
    summary:
      "A repairer makes customers wait for simple jobs so he can demonstrate the technique. People who maintain things themselves are less likely to discard them and may return for difficult repairs.",
    glossary:
      "緩む（ゆるむ）come loose · 妙（みょう）strange · 手に負えない beyond one’s ability",
    checks: [
      [
        "Why might a single screw take longer?",
        "The owner waits until he can teach the customer",
        "Small parts have to be ordered",
        "Only apprentices can fix it",
        "目の前で and 道具の使い方 establish that the owner demonstrates the process.",
      ],
      [
        "What does the owner expect in the long run?",
        "Self-repair may build trust for harder jobs",
        "Every simple repair will bring repeat fees",
        "Customers will replace objects sooner",
        "いよいよ手に負えなくなったとき links a difficult future problem with remembering the shop.",
      ],
    ],
  },
  {
    id: "text-2-2",
    level: "N2",
    section: "Reading",
    title: "How to read a survey result",
    body: "市は昨年、休日に限って図書館の閉館時刻を二時間延ばした。利用者アンケートでは八割が「今後も続けてほしい」と回答したそうだ。ところが、調査票は延長された時間帯に館内で配られたという。確かに、夜まで残る人々にとって延長がありがたいことは分かる。しかし、市が知りたいのは、限られた予算を延長に使うのと、平日の開館を一時間早めるのとでは、どちらが市民の要望により応えられるかということだったはずだ。現在の開館時間ではそもそも来館できない人に、どう意見を聞くか。そこから調査を設計し直す必要がある。",
    summary:
      "An evening survey found strong support for longer evenings. The author points out it cannot compare that option with earlier weekday opening because people unable to visit were excluded.",
    glossary:
      "閉館（へいかん）closing · 要望（ようぼう）requests · そもそも in the first place",
    checks: [
      [
        "What conclusion is supported by the survey?",
        "Many evening respondents favor the extension",
        "Four fifths of all residents want longer hours",
        "Weekday mornings would cost more",
        "The sample consists of people present during the extended hours.",
      ],
      [
        "What does the author want redesigned?",
        "How opinions are collected",
        "The library building",
        "The evening staff schedule",
        "The last two sentences shift the focus to gathering views from absent residents.",
      ],
    ],
  },
  {
    id: "text-2-3",
    level: "N2",
    section: "Reading",
    title: "Two views on meeting minutes",
    body: "係長のメール。会議の記録を作るのに毎回二時間もかかっているそうですね。今後は、決まったことと担当者、締め切りを一覧にすれば十分だと思います。発言を一つずつ書き取る必要はありません。短い記録なら、欠席者にもその日のうちに目を通してもらえるでしょう。\n\n担当者の返事。確かに今の形式には無駄があります。ただ、半年後に似た提案が出たとき、以前なぜ見送ったか分からず、同じ調査を繰り返したことがありました。一覧に加えて、採用しなかった主な案とその理由だけは、数行で残してはいかがでしょうか。",
    summary:
      "A manager wants brief, actionable minutes. The writer agrees but wants a few lines explaining major rejected proposals so future teams can avoid duplicate research.",
    glossary: "一覧（いちらん）list · 見送る shelve · 目を通す look over",
    checks: [
      [
        "On what do both agree?",
        "The current record can be shortened",
        "Every rejected idea needs a transcript",
        "Absentees should write the record",
        "The reply accepts the criticism of waste before proposing an addition.",
      ],
      [
        "What past cost motivates the reply?",
        "Research was duplicated",
        "A deadline was moved twice",
        "An absent colleague lost a file",
        "同じ調査を繰り返した explains why reasons for rejection matter.",
      ],
    ],
  },
  {
    id: "text-2-4",
    level: "N2",
    section: "Reading",
    title: "The borrowed kitchen",
    body: "共同調理室の利用案内。営利目的の催しにはご利用いただけません。ただし、材料費の実費のみを参加者から集める料理教室については、この限りではありません。利用時間には準備と清掃の時間も含まれます。延長を希望する場合は、終了予定時刻の三十分前までに受付にお申し出ください。後に予約が入っていない場合に限り、三十分単位で一時間まで延長できます。なお、午後八時以降は、清掃を含め一切の作業ができません。ごみは各自でお持ち帰りください。",
    summary:
      "Commercial events are excluded, but classes may recover actual ingredient costs. Setup and cleanup count. Apply at least thirty minutes before the end for extensions in half-hour blocks, up to one hour if free. All work ends by eight.",
    glossary:
      "営利（えいり）profit · 実費（じっぴ）actual costs · この限りではない exception to the rule",
    checks: [
      [
        "Which class is allowed?",
        "A class charging only for ingredients",
        "A profitable tasting event",
        "A lesson charging a separate teaching fee",
        "The exception specifically permits 材料費の実費のみ.",
      ],
      [
        "A booking ends at 7:30 pm and the room is free after. What is possible?",
        "Request by 7 and finish cleaning by 8",
        "Request at 7:15 and leave at 8",
        "Request by 7 and clean until 8:30",
        "Both the thirty-minute notice rule and the absolute eight o’clock cutoff apply.",
      ],
    ],
  },
  {
    id: "text-2-5",
    level: "N2",
    section: "Listening",
    title: "The product launch",
    body: "展示会の見本ですが、予定どおり来週には届くんですよね。ええ、本体は。ただ、箱の印刷に使う紙が手に入らなくて、そちらだけ再来週になるそうです。箱までそろうのを待っていたら、写真の撮影に間に合わないな。去年みたいに、先に本体だけ撮って、箱の写真はあとで追加しましょうか。いや、今年は表紙に箱を開けるところを載せたいんだ。印刷会社に、撮影用に一つだけ別の紙で作れないか聞いてみて。それが無理なら、表紙の案を変えよう。",
    summary:
      "The product will arrive, but packaging paper is delayed. The manager first wants to ask for one substitute box for the cover photo. A new cover is the fallback.",
    glossary:
      "本体（ほんたい）main unit · 表紙（ひょうし）cover · そろう come together",
    checks: [
      [
        "What should be done first?",
        "Ask about one box using another paper",
        "Photograph only the product",
        "Redesign the cover immediately",
        "聞いてみて is the immediate instruction. The redesign is conditional.",
      ],
      [
        "Why is last year’s solution unsuitable?",
        "The cover needs the opening of a box",
        "The product is late",
        "The printing company has closed",
        "今年は marks the new requirement that both box and product appear.",
      ],
    ],
  },
  {
    id: "text-2-6",
    level: "N2",
    section: "Listening",
    title: "A museum accessibility talk",
    body: "音声ガイドを短くしたら、最後まで聞く人が増えたんです。それだけ聞くと、説明を減らしたのがよかったように思えますよね。実は、内容はほとんど削っていません。以前は一枚の絵について三分間、続けて話していました。それを、まず三十秒で一つだけ見どころを伝え、興味がわいた人には番号を押して続きを聞いてもらう形にしたんです。結果として、一人が聞く説明の合計時間はむしろ長くなりました。解説をいつ止め、いつ再開するかを、自分で決められるのが大きいようです。",
    summary:
      "The museum split guides into a thirty-second highlight and optional continuations. Visitors finished more segments and spent longer overall. The speaker credits control over timing.",
    glossary: "見どころ highlight · 削る（けずる）cut · むしろ if anything",
    checks: [
      [
        "What actually became shorter?",
        "The initial uninterrupted segment",
        "The whole collection of commentary",
        "The total time each visitor listened",
        "Only the first segment is now thirty seconds. Almost all content remains.",
      ],
      [
        "What explanation does the speaker favor?",
        "Listeners gained control of pacing",
        "The paintings became simpler",
        "Staff forced visitors to listen",
        "The final sentence emphasizes deciding when to stop and resume.",
      ],
    ],
  },
  {
    id: "text-2-7",
    level: "N2",
    section: "Listening",
    title: "Choosing a delivery partner",
    body: "新しい配送会社、料金だけなら青木運送ですね。ただ、土曜日の集荷は別料金で、当日の変更もできません。うち、金曜の夕方に注文が集中するからなあ。緑川便なら土曜も同じ料金ですし、集荷の二時間前まで数を変えられます。でも、平日に毎日使うには少し高いですね。そうだね。契約は一社に絞らなきゃいけないの。いいえ、月に十回以上頼めば青木の割引は受けられます。なら、平日は青木に任せて、土曜だけ緑川に頼む方向で、月の費用を出してくれる。",
    summary:
      "Aoki is cheaper most days. Midorikawa allows short-notice changes on Saturdays. The manager requests a monthly estimate using each where suitable.",
    glossary:
      "集荷（しゅうか）pickup · 絞る（しぼる）narrow down · 見積もり estimate",
    checks: [
      [
        "What makes Midorikawa useful on Saturdays?",
        "Quantities can change until two hours before pickup",
        "It collects for free",
        "It guarantees orders on Friday mornings",
        "Late Friday orders make flexibility valuable.",
      ],
      [
        "What is the next task?",
        "Calculate a split-provider monthly cost",
        "Sign an exclusive Aoki contract",
        "Move all pickups to weekdays",
        "月の費用を出して asks for a calculation before a decision.",
      ],
    ],
  },
  {
    id: "text-2-8",
    level: "N2",
    section: "Listening",
    title: "Weather at the festival",
    body: "実行委員会から明日の出店についてご連絡します。午前中は雨の予報ですが、昼にはやむ見込みですので、開始を二時間遅らせて正午とします。食品を扱う方は、保健所の確認がありますので、当初の予定どおり九時にお集まりください。それ以外の方は十一時で結構です。車で荷物を運び込めるのは十時半までです。十一時にいらっしゃる方で、車の乗り入れが必要な場合は、時間を早めてお越しください。終了時刻に変更はありません。",
    summary:
      "The festival opens at noon. Food stalls still arrive at nine. Others can come at eleven unless they need vehicle access, which ends at ten thirty. Closing is unchanged.",
    glossary:
      "出店（しゅってん）running a stall · 当初（とうしょ）initially · 乗り入れ vehicle access",
    checks: [
      [
        "A craft seller must drive to the stall. Which plan works?",
        "Unload at ten",
        "Drive in at eleven",
        "Drive in just before noon",
        "The vehicle cutoff overrides the usual eleven o’clock arrival.",
      ],
      [
        "What stayed on its original schedule?",
        "The food vendors’ arrival and the closing time",
        "The opening and the closing",
        "All vendors’ arrival times",
        "当初の予定どおり applies to food sellers. The last sentence preserves the closing time.",
      ],
    ],
  },
  {
    id: "text-1-1",
    level: "N1",
    section: "Reading",
    title: "What an empty bench measures",
    body: "広場を改修するにあたり、市はベンチごとの利用率を調べ、着席者の少ないものから撤去する方針を打ち出した。限られた空間をどう配分するかという問いに、数字で答えようとしたわけだ。だが、広場の端、商店街に通じる坂の手前にある一脚について、近所の人たちから思いがけず多くの異論が寄せられた。\n\nある高齢の住民は、買い物の帰りにそこに腰を下ろしたことは一度もないという。ではなぜ残してほしいのかと問われ、「あそこまで行けば休めると思うから、歩いて出かける気になるんです」と答えた。座らずに済んだという事実は、彼女にとって、その日も無理なく買い物に行けたことの証しなのである。\n\nむろん、一人の証言をもってすべてのベンチの存続を正当化することはできない。ただ、撤去によって何が失われるかを論じる際、座った人数だけを数えていたのでは、そもそもその広場に姿を見せなくなった人を、いったいどうやって勘定に入れるのだろう。",
    summary:
      "The option to rest can enable a trip even when the bench is never used. The author accepts the need for allocation but argues that seat counts overlook trips that would disappear after removal.",
    glossary:
      "撤去（てっきょ）removal · 異論（いろん）objection · 証し（あかし）proof · 勘定に入れる take into account",
    checks: [
      [
        "What does the resident’s experience illustrate?",
        "An unused option can influence whether an activity takes place",
        "Removing a seat guarantees more efficient shopping",
        "Few pedestrians know where the bench stands",
        "休めると思うから places the benefit in anticipating rest before leaving home.",
      ],
      [
        "Why concede that a single testimony is insufficient?",
        "To limit the claim while challenging the chosen measure",
        "To withdraw the objection to all removals",
        "To show that only personal stories are reliable",
        "むろん narrows the claim. ただ then targets the blind spot in counting seated people alone.",
      ],
    ],
  },
  {
    id: "text-1-2",
    level: "N1",
    section: "Reading",
    title: "Translating hesitation",
    body: "翻訳の授業で、ある小説の対話から「まあ」や「その」といった語を取り除いてみせたことがある。情報として失われたものを挙げるよう求めると、学生たちはしばらく黙り込んだ。やがて一人が、何を伝えたかは変わらないが、相手に断られるのを覚悟して頼み事をする場面が、部下に用事を言いつける場面になってしまった、と言った。\n\nだからといって、原文のためらい一つ一つに訳語をあてがえば済むわけでもない。ある言語で遠慮を示す言いよどみが、別の言語では相手をじらす余裕の表れと受け取られかねないからだ。時には語を削ったうえで、頼み事を切り出す順序そのものを変える必要さえある。\n\n原文に忠実であろうとする翻訳者が、字面から離れざるを得ないのはこういう場合である。その判断の妥当性を問うには、何語が訳されずに残ったかを調べるよりも、訳文の二人なら、このあとどんな返事を交わしそうかと考えてみるほうがよい。",
    summary:
      "Removing fillers changed a vulnerable request into an order. Equivalent hesitation may carry another social meaning in the target language. The author assesses fidelity by imagining how the translated characters would respond next.",
    glossary:
      "言いよどむ hesitate in speech · じらす keep someone waiting · 字面（じづら）surface wording · 妥当性 validity",
    checks: [
      [
        "What changed in the classroom example?",
        "The relationship implied by the request",
        "The task being requested",
        "The language spoken by the student",
        "The student compares a request that risks refusal with an instruction to a subordinate.",
      ],
      [
        "How does the author propose judging the translation?",
        "Imagine the response invited by its interpersonal tone",
        "Check that every hesitation has a lexical equivalent",
        "Remove every expression with no factual content",
        "The final sentence shifts evaluation to the likely next turn in the exchange.",
      ],
    ],
  },
  {
    id: "text-1-3",
    level: "N1",
    section: "Reading",
    title: "Two letters about an archive",
    body: "甲。市の写真資料を公開するにあたっては、撮影地も年代も特定できない写真こそ、優先して掲載すべきだと思う。看板の片隅の文字や、今は姿を消した橋の欄干に見覚えのある人が、名乗り出てくれるかもしれない。資料を整理し終えてから公開するという従来の手順を守っているうちに、手がかりを持つ世代のほうが先にいなくなってしまう。\n\n乙。公開を急ぐ気持ちは私にもよく分かる。だが、仮の地名が添えられた写真が一度転載されると、後日その地名が訂正されても、転載先には古い説明だけが残りがちだ。かといって、情報が確定するまで倉庫に眠らせておくのも惜しい。まずは地元の集まりで写真を囲み、寄せられた記憶を、互いに食い違うものも含めて記録する。その経緯を写真と切り離さずに示せる仕組みが整った段階で、広く公開してはどうか。",
    summary:
      "Both writers want to recover local memories. A would prioritize online exposure of unidentified photos. B fears detached captions will spread errors and wants conflicting testimony preserved alongside the images before wide release.",
    glossary:
      "欄干（らんかん）railing · 転載（てんさい）republication · 食い違う conflict · 経緯（けいい）how something came about",
    checks: [
      [
        "What do both writers value?",
        "Residents’ memories as evidence for unidentified photos",
        "Withholding everything until dates are verified",
        "Using a single authoritative caption immediately",
        "Both propose gathering memories before complete identification. Their means differ.",
      ],
      [
        "What distinguishes B’s proposal?",
        "It makes the history of uncertainty travel with each photo",
        "It rejects memories that disagree",
        "It gives public circulation priority over collecting context",
        "互いに食い違うものも含めて and 切り離さずに require retaining disagreement and its context.",
      ],
    ],
  },
  {
    id: "text-1-4",
    level: "N1",
    section: "Reading",
    title: "When a shortcut becomes a rule",
    body: "熟練者の手順を映像で記録し、その通りに新人を訓練すれば、長年かけて培われた技術を短期間で継承できる。そう期待した工場で、奇妙なことが起きた。映像を忠実にまねた新人ほど、材料の状態がいつもと違う日に限って不良品を多く出したのである。\n\n調べてみると、撮影に選ばれたのは、材料の質が安定し、作業が滞りなく進んだ日だった。熟練者は、指先に伝わるわずかな抵抗から、普段なら必要な確認をいくつか省いても差し支えないと判断していた。新人が効率的な標準手順として覚えたのは、実のところ、条件に恵まれた日にだけ許される省略の連続だったのだ。\n\n以来この工場では、あえて作業の手を止めた場面を集め、映像をそこで一時停止して、次に何を確かめるかを新人に問うている。技術を伝えるうえで貴重なのは、手がよどみなく動く様子以上に、その動きをいったん疑わせたものが何かということなのだろう。",
    summary:
      "The training video captured ideal conditions where experts could safely skip checks. Novices mistook those omissions for the standard. The factory now pauses on moments of hesitation to ask what evidence warrants checking.",
    glossary:
      "継承（けいしょう）passing on · 滞りなく smoothly · 差し支えない acceptable · 省略 omission",
    checks: [
      [
        "What distorted the apparent standard procedure?",
        "The recording captured conditional shortcuts under favorable conditions",
        "The film had been edited to hide all mistakes",
        "Experts had never checked material quality",
        "The expert used fingertip resistance to decide that some checks could be skipped on that day.",
      ],
      [
        "What does the new exercise seek to transfer?",
        "Judgment about when routine action needs reconsideration",
        "One fixed list of checks to skip",
        "The ability to maintain constant hand speed",
        "Stopping the film at hesitation asks learners to infer the reason for interrupting a routine.",
      ],
    ],
  },
  {
    id: "text-1-5",
    level: "N1",
    section: "Listening",
    title: "The hidden cost of faster replies",
    body: "先月から問い合わせへの初回の返信にかかる時間が、平均で半分になりました。これ自体は担当の皆さんの努力の成果です。ただ、解決までにお客様とやり取りした回数は、逆に増えています。記録をいくつか追ってみると、別の部署に確認すれば一度で済んだところを、ひとまず分かる範囲だけお答えして、残りはお客様から改めて聞かれて初めて調べているんですね。もちろん、調査に何日もかかるなら、先に一報を入れるべきでしょう。そこで来月は、最初の連絡までの時間に加えて、お客様の側から同じ件で何度連絡し直さなければならなかったかも、記録してみてください。評価にどう反映するかは、その結果を見てからにします。",
    summary:
      "First replies are quicker but customers are following up more. The speaker wants both measures tracked before changing evaluations, while retaining early acknowledgments for lengthy investigations.",
    glossary:
      "初回（しょかい）first time · ひとまず for now · 一報を入れる send an initial message · 反映する reflect",
    checks: [
      [
        "Which practice draws criticism?",
        "Waiting for customers to ask again before researching unresolved points",
        "Acknowledging cases that will take days",
        "Checking with another department before answering",
        "改めて聞かれて初めて shows avoidable follow-up work is being shifted to the customer.",
      ],
      [
        "What is being requested for next month?",
        "Track customer-initiated repeat contacts alongside speed",
        "Immediately tie pay to the number of messages",
        "Stop measuring the first response time",
        "に加えて adds the new measure. Evaluation changes are explicitly deferred.",
      ],
    ],
  },
  {
    id: "text-1-6",
    level: "N1",
    section: "Listening",
    title: "A curator revises an exhibit",
    body: "展示の順路の件ですが、試しに年代順をやめて、同じ道具が地域によってどう違うか、一目で分かるように並べてみました。見比べやすくなったという声が多かった一方で、ある地域で生まれた工夫が、時代を経てほかの地域に伝わっていく面白さが見えにくくなった、という指摘もあったんです。では、元の順路に戻しますか。いえ、せっかく横のつながりが見えてきたわけですから、そこは生かしたいんです。例えば、一つの道具にだけ注目してもらって、それがいつ、どこへ伝わったかをたどれるよう、床に印をつけるのはどうでしょう。なるほど。ではまず、印刷物に頼らずにその印の意味が伝わるか、職員以外の人に歩いてもらいましょう。",
    summary:
      "Regional grouping makes comparisons easier but hides historical diffusion. The team proposes a marked route for one tool and will test whether outsiders understand the markings without printed help.",
    glossary:
      "順路（じゅんろ）route · 工夫（くふう）innovation · たどる trace · 印（しるし）mark",
    checks: [
      [
        "What does the proposed change preserve?",
        "Side-by-side regional comparisons",
        "An exclusively chronological layout",
        "A mandatory printed guide",
        "横のつながり refers back to comparing regional versions of the same implement.",
      ],
      [
        "What will be tested first?",
        "Whether visitors understand the marks without printed help",
        "Whether staff can memorize every date",
        "Whether all tools fit in one display",
        "職員以外 and 印刷物に頼らず specify both testers and conditions.",
      ],
    ],
  },
  {
    id: "text-1-7",
    level: "N1",
    section: "Listening",
    title: "What the pilot actually showed",
    body: "先ほど、試験的に在宅勤務を導入した部署では残業が減ったとご報告がありました。これを受けて全社に広げようというご提案ですが、一点、確認させてください。今回、対象になったのは、もともと仕事の進め方を個人で決めやすい部署でしたよね。ええ、取引先と時間を合わせる必要があまりないところです。ですと、今回効果があったのは、働く場所を変えたことなのか、それとも、その際に勤務時間を各自で組み直せるようにしたことなのか、まだ切り分けられないんじゃないでしょうか。在宅勤務そのものに異を唱えているわけではありません。次は、出社を続ける人にも同じように時間を選んでもらったらどうか、ということです。",
    summary:
      "Remote work and schedule freedom changed together in autonomous teams. The speaker suggests letting office workers choose hours too, to help separate the effects.",
    glossary:
      "切り分ける separate · 異を唱える object · 各自（かくじ）each individual · 取引先 client",
    checks: [
      [
        "What prevents a simple conclusion about the drop in overtime?",
        "Location and scheduling freedom changed together",
        "Nobody measured overtime",
        "All employees already worked from home",
        "The speaker explicitly distinguishes changing where people work from reorganizing their hours.",
      ],
      [
        "Which next step fits the speaker’s reasoning?",
        "Give office workers similar control over hours",
        "Cancel remote work for everyone",
        "Require fixed hours only at the office",
        "The final sentence proposes matching schedule freedom for people who still commute.",
      ],
    ],
  },
  {
    id: "text-1-8",
    level: "N1",
    section: "Listening",
    title: "A radio editor on silence",
    body: "インタビューの編集で意見が分かれたのは、最後の質問のあとにあった十秒ほどの沈黙です。放送で十秒というのは、機械が故障したと思われてもおかしくない長さですから、当初は詰めるつもりでした。ところが、間を詰めて聞き直すと、長年続けてきた仕事を辞めたことに悔いはないかと聞かれて、間髪を入れずに、ありません、と言い切っているように聞こえるんですね。ご本人は、答えに迷ったのではなく、これまで一緒に働いた人たちの顔が浮かんだんだとおっしゃっていました。結局、沈黙の長さには手を加えず、そのとき窓の外から聞こえていた子どもたちの声を、ほんの少しだけ大きくしました。時間が流れていることさえ伝われば、聞き手は待ってくれるんじゃないかと思ったんです。",
    summary:
      "Cutting a pause made a reflective answer sound instantaneous. The speaker preserved the silence and raised incidental background voices so listeners could sense time passing without assuming a fault.",
    glossary:
      "間を詰める shorten a pause · 悔い（くい）regret · 間髪を入れず immediately · 浮かぶ come to mind",
    checks: [
      [
        "According to the interviewee, why was there a pause?",
        "Memories of former colleagues surfaced",
        "They were unsure about regretting retirement",
        "They had failed to hear the question",
        "ご本人 introduces the interviewee’s account, which rules out indecision.",
      ],
      [
        "What was the intended effect of raising the background voices?",
        "Signal continuity while preserving the reflective pause",
        "Suggest the interviewee was talking to children",
        "Make a shortened pause sound longer",
        "The editor kept the original duration and wanted listeners to feel that time was still passing.",
      ],
    ],
  },
];
export function comprehension(p: Passage): Question[] {
  return p.checks.map(([prompt, answer, b, c, reason], i) => ({
    id: "exam:" + p.id + "-" + i,
    level: p.level,
    section: p.section,
    passage: p.body,
    prompt,
    answer,
    choices: [answer, b, c],
    reason,
  }));
}
export const passageQuestions = passages.flatMap(comprehension);
