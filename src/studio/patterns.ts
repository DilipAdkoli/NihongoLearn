import { levels, type Level } from "./examBank.ts";

// The bracketed span is a model completion. The surrounding text stays visible
// during recall, so a learner can practise forms without retyping whole texts.
const sheets: Record<Level, string> = {
  N5: `私[は]学生です。|I’m a student.|Mark the topic with the particle pronounced wa.
これは私[の]本です。|This is my book.|Connect the owner to the object.
妹[も]学生です。|My little sister is a student too.|Add someone to an earlier statement with “also”.
犬[が]います。|There’s a dog.|Mark the subject of an existence statement.
机の上に本が[あります]。|There’s a book on the desk.|Use the polite existence verb for things.
庭に猫が[います]。|There’s a cat in the garden.|Use the polite existence verb for animals.
七時[に]起きます。|I get up at seven.|Mark a specific time.
水[を]飲みます。|I drink water.|Mark the direct object of 飲みます.
バス[で]行きます。|I go by bus.|Indicate the means of transport.
友達[と]帰ります。|I go home with a friend.|Mark the person accompanying you.
九時[から]働きます。|I work from nine.|Mark the starting time.
五時[まで]待ちます。|I’ll wait until five.|Mark the end of an activity.
お茶を[ください]。|Tea, please.|Request an item politely after を.
映画を見[たい]です。|I want to see a movie.|Add the desire ending to the ます stem.
一緒に行き[ませんか]。|Would you like to go together?|Invite someone with a polite negative question.
ここで休み[ましょう]。|Let’s rest here.|Use the polite “let’s” ending.
この本は高[くない]です。|This book isn’t expensive.|Replace the final い with the plain negative form before です.
昨日は暑[かった]です。|It was hot yesterday.|Give an い-adjective its past ending.
静か[な]町です。|It’s a quiet town.|Connect a な-adjective to a noun.
ドアを開け[てください]。|Please open the door.|Complete a polite request using the て-form.`,
  N4: `今、本を読ん[でいます]。|I’m reading a book now.|Use the progressive form of 読む in polite speech.
ここに座って[もいいですか]。|May I sit here?|Ask permission with the て-form.
ここで写真を撮って[はいけません]。|You mustn’t take pictures here.|State a prohibition politely.
早く寝[なければなりません]。|I have to go to bed early.|Use the full polite obligation ending with なければ.
明日は来[なくてもいい]です。|You don’t have to come tomorrow.|Say that doing something is unnecessary.
日本に行った[ことがあります]。|I’ve been to Japan.|Describe a past experience with こと.
週末は本を読んだ[り]、映画を見たりします。|On weekends I do things like read and watch films.|Pair two examples of activities using the past form.
音楽を聞き[ながら]歩きます。|I walk while listening to music.|Join two simultaneous actions by one person.
宿題をして[から]遊びます。|I play after doing homework.|Say what happens after the first action with て.
寝る[まえに]歯を磨きます。|I brush my teeth before bed.|Use “before” after a dictionary form, in kana.
春に[なると]花が咲きます。|Flowers bloom when spring comes.|Use なる and the predictable-result conditional.
雨が降っ[たら]、家にいます。|If it rains, I’ll stay home.|Complete the た-form conditional.
安[ければ]買います。|If it’s cheap, I’ll buy it.|Use the ば conditional with an い-adjective.
京都に行く[つもり]です。|I intend to go to Kyoto.|Give a personal intention after a dictionary form.
今日は雨が降る[かもしれません]。|It might rain today.|Express uncertainty in polite speech.
このケーキはおいし[そう]です。|This cake looks delicious.|Describe appearance after dropping the final い.
窓を開けて[おきます]。|I’ll leave the window open in preparation.|Use the polite preparatory auxiliary.
この靴を履いて[みます]。|I’ll try putting on these shoes.|Use the auxiliary meaning to try doing something.
弟に本を読んで[あげました]。|I read a book to my little brother for him.|Use the polite past form for giving someone the benefit of an action.
母が弁当を作って[くれました]。|My mother made a boxed lunch for me.|The subject did something for me. Use the polite past form.`,
  N3: `日本語が話せる[ようになった]。|I became able to speak Japanese.|Describe a change in ability with よう.
毎日歩く[ようにしている]。|I make a point of walking every day.|Describe a sustained effort to build a habit.
来月引っ越す[ことにした]。|I decided to move next month.|Use こと and する for your own decision in the past.
来月転勤する[ことになった]。|It was decided that I would transfer next month.|Use こと and なる for an arrangement made for you.
この本は読む[たびに]発見がある。|I discover something each time I read this book.|Express “every time” after a verb.
温かい[うちに]食べてください。|Please eat it while it’s hot.|Do something before a state changes.
留守の[あいだに]荷物が届いた。|A parcel arrived while I was out.|A single event occurred during an interval. Use あいだ.
ちょうど出かける[ところ]です。|I’m just about to go out.|A dictionary form marks the moment before an action.
さっき昼ご飯を食べた[ばかり]です。|I’ve only just eaten lunch.|Emphasize how recent a completed action feels.
彼はもう着いた[はず]だ。|He should have arrived by now.|Express an expectation based on evidence.
嫌いな[わけではない]。|It’s not that I dislike it.|Use わけ to reject an inference without asserting its opposite.
先生の[おかげで]合格できました。|I passed thanks to my teacher.|Credit a positive outcome to a cause.
寝不足の[せいで]頭が痛い。|I have a headache from lack of sleep.|Blame a cause for a bad outcome.
雨[なのに]試合は続いた。|The game went on despite the rain.|Show an unexpected result after a noun using のに.
忙しい[ので]、今日は帰れません。|I can’t go home today because I’m busy.|Introduce a reason with the explanatory の form.
日本の歴史[について]調べた。|I researched the history of Japan.|Mark the topic of an investigation with ついて.
私[にとって]家族が一番大切だ。|Family matters most to me.|Specify whose perspective a judgment reflects.
国[によって]習慣が違う。|Customs vary by country.|Mark the factor that accounts for variation.
練習すればする[ほど]上手になる。|The more you practise, the better you get.|Complete the proportional ば…ほど pattern.
試験に合格する[ために]勉強している。|I’m studying to pass the exam.|State a deliberate purpose using ため.`,
  N2: `お忙しい[ところ]、ありがとうございます。|Thank you for taking the time when you’re busy.|Acknowledge someone’s circumstances using ところ.
検討した[うえで]返事をします。|I’ll reply after considering it.|The first action is a necessary step before the second. Use うえ.
留学を[きっかけに]料理を始めた。|Studying abroad prompted me to start cooking.|Identify the trigger for a new activity with きっかけ.
資料が届き[しだい]、連絡します。|I’ll get in touch as soon as the documents arrive.|Use the formal ending after the ます stem for immediate follow-up.
工事[にともない]、道が閉鎖されます。|The road will close in connection with construction.|Use the formal form of 伴う in kana.
年を取る[につれて]早起きになった。|As I got older, I began waking earlier.|Describe parallel gradual change with つれて.
説明書[にしたがって]組み立ててください。|Assemble it according to the instructions.|Follow a prescribed sequence using したがう.
調査結果[にもとづいて]計画を立てた。|We drew up a plan based on the survey results.|Name the factual basis using もとづく.
天候[にかかわらず]開催します。|We’ll hold the event regardless of the weather.|Say that a condition makes no difference using かかわる.
経験の有無[をとわず]応募できます。|You can apply with or without experience.|Use the negative formal form of 問う in kana.
彼は話し方[からして]父親に似ている。|Even the way he speaks resembles his father’s.|Use からして to single out one telling example.
彼は忙しい[にもかかわらず]手伝ってくれた。|He helped despite being busy.|Use the formal concessive phrase containing かかわらず.
全員が賛成する[とはかぎらない]。|It’s not necessarily the case that everyone agrees.|Reject an absolute conclusion with かぎる.
一人では決め[かねます]。|I’m afraid I can’t decide on my own.|Politely express difficulty after a verb stem.
こんな運転では事故を起こし[かねない]。|Driving like this could cause an accident.|Express concern about a possible bad outcome with かねる.
電車が止まり、歩か[ざるをえなかった]。|The train stopped, so I had no choice but to walk.|Use the formal past expression beginning with ざる.
約束した以上、行かない[わけにはいかない]。|Having promised, I can’t simply stay away.|Use わけ to show a social obligation after a negative.
忙しくて旅行[どころではない]。|I’m far too busy to travel.|Say circumstances rule out an activity using どころ.
彼の努力は評価する[にあたいする]。|His effort deserves recognition.|Use あたいする after a dictionary form to convey worth.
この店は味[ばかりでなく]値段もいい。|This shop offers good prices as well as good food.|Add a second merit with the longer ばかり expression.`,
  N1: `開店する[やいなや]客が押し寄せた。|As soon as the store opened, customers poured in.|Use the literary expression beginning with や for immediate succession.
ベルが鳴る[がはやいか]、子供たちは走り出した。|The children dashed off the moment the bell rang.|Use the immediate-succession formula with はやい.
ドアを開ける[なり]、彼は叫んだ。|The instant he opened the door, he shouted.|A sudden second action by the same person follows the dictionary form.
本を読む[かたわら]、書評も書いている。|Alongside reading books, I also write reviews.|Describe a parallel ongoing pursuit using a formal noun for “beside”.
専門家[といえども]間違うことはある。|Even experts sometimes make mistakes.|Make a formal concession with と and the classical form of 言う.
子供[であれ]、約束は守るべきだ。|Even a child should keep a promise.|Use the formal concessive form of である.
この町[ならでは]の料理を楽しんだ。|I enjoyed food unique to this town.|Highlight a distinctive local quality before の.
春[めいた]風が吹いた。|A springlike breeze blew.|Use the past attributive form of めく to suggest a quality.
説明を聞いても疑問は増す[ばかりだ]。|Even after the explanation, my doubts only grow.|Show a change continuing in one direction with ばかり.
彼の勇気には感心[せずにはいられない]。|I can’t help admiring his courage.|Use the ず negative of する to express an irresistible reaction.
この結果には驚き[をきんじえない]。|I can’t suppress my surprise at this result.|Use the formal emotion pattern containing 禁じ得ない in kana.
その光景は見る[にたえない]。|The sight is unbearable to watch.|Use たえる in the negative after a verb.
安全を犠牲にして[まで]急ぐ必要はない。|There’s no need to hurry to the point of sacrificing safety.|Mark an excessive extent immediately after て.
失敗[をものともせず]、挑戦を続けた。|Undeterred by failure, she kept trying.|Use もの and the ず form of する to dismiss an obstacle.
彼は命[をかけて]仲間を守った。|He risked his life to protect his friends.|Mark what was put at stake using かける.
事故の原因は不注意[にほかならない]。|The accident was caused by nothing other than carelessness.|Make an emphatic identification with ほか.
彼の成功は努力の結果[にすぎない]。|His success is simply the result of hard work.|Limit a claim using the negative form of すぎる.
事情を知っている[からこそ]忠告するのだ。|I’m warning you precisely because I know the situation.|Emphasize a reason with こそ.
ご協力[なくして]成功はありえない。|Success is impossible without your cooperation.|Use the formal “without” construction ending in して.
一日[たりとも]練習を休まなかった。|I didn’t skip practice for even one day.|Emphasize the smallest unit with the classical たり before a negative.`,
};
export const patterns = levels.flatMap((level) =>
  sheets[level].split("\n").map((row) => {
    const [text, english, guide] = row.split("|");
    const [before, fill, after] = text.split(/[\[\]]/);
    return {
      id: "pattern:" + level + ":" + fill,
      level,
      english,
      guide,
      fill,
      stem: before + "＿" + after,
      model: before + fill + after,
    };
  }),
);
