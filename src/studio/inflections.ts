export const groups = [
  "Godan",
  "Ichidan",
  "Irregular",
  "い-adjective",
  "な-adjective",
] as const;
export type Group = (typeof groups)[number];
export type Entry = {
  base: string;
  kana: string;
  meaning: string;
  group: Group;
};
function entries(group: Group, data: string): Entry[] {
  return data.split("|").map((item) => {
    const [base, kana, meaning] = item.split(" ");
    return { base, kana, meaning: meaning.replaceAll("_", " "), group };
  });
}
export const lexicon = [
  ...entries(
    "Godan",
    "行く いく go|書く かく write|働く はたらく work|歩く あるく walk|聞く きく listen|泳ぐ およぐ swim|急ぐ いそぐ hurry|話す はなす speak|貸す かす lend|出す だす take_out|待つ まつ wait|立つ たつ stand|持つ もつ hold|買う かう buy|会う あう meet|使う つかう use|歌う うたう sing|思う おもう think|帰る かえる return_home|走る はしる run|作る つくる make|乗る のる ride|曲がる まがる turn|切る きる cut|入る はいる enter|読む よむ read|飲む のむ drink|休む やすむ rest|住む すむ live|遊ぶ あそぶ play|呼ぶ よぶ call|選ぶ えらぶ choose|死ぬ しぬ die",
  ),
  ...entries(
    "Ichidan",
    "食べる たべる eat|起きる おきる get_up|寝る ねる sleep|見る みる see|着る きる wear|開ける あける open|閉める しめる close|教える おしえる teach|借りる かりる borrow|降りる おりる get_off|覚える おぼえる memorize|忘れる わすれる forget|出る でる exit|考える かんがえる think_over|信じる しんじる believe|始める はじめる start",
  ),
  ...entries(
    "Irregular",
    "する する do|来る くる come|勉強する べんきょうする study|旅行する りょこうする travel|練習する れんしゅうする practice|運動する うんどうする exercise|料理する りょうりする cook|電話する でんわする phone|予約する よやくする reserve",
  ),
  ...entries(
    "い-adjective",
    "高い たかい high_or_expensive|安い やすい inexpensive|大きい おおきい big|小さい ちいさい small|暑い あつい hot_weather|寒い さむい cold_weather|新しい あたらしい new|古い ふるい old|楽しい たのしい enjoyable|難しい むずかしい difficult|忙しい いそがしい busy|おいしい おいしい delicious|いい いい good|早い はやい early|面白い おもしろい interesting|かわいい かわいい cute",
  ),
  ...entries(
    "な-adjective",
    "静か しずか quiet|元気 げんき energetic|便利 べんり convenient|有名 ゆうめい famous|好き すき liked|きれい きれい pretty_or_clean|大切 たいせつ important|簡単 かんたん simple|親切 しんせつ kind|安全 あんぜん safe",
  ),
];
const godan: Record<string, string[]> = {
  う: ["わ", "い", "え", "お", "って"],
  く: ["か", "き", "け", "こ", "いて"],
  ぐ: ["が", "ぎ", "げ", "ご", "いで"],
  す: ["さ", "し", "せ", "そ", "して"],
  つ: ["た", "ち", "て", "と", "って"],
  ぬ: ["な", "に", "ね", "の", "んで"],
  ぶ: ["ば", "び", "べ", "ぼ", "んで"],
  む: ["ま", "み", "め", "も", "んで"],
  る: ["ら", "り", "れ", "ろ", "って"],
};
export const forms = {
  polite: "Polite present",
  negative: "Plain negative",
  past: "Plain past",
  negativePast: "Plain past negative",
  politePast: "Polite past",
  politeNegative: "Polite negative",
  politeNegativePast: "Polite past negative",
  link: "て-form",
  conditional: "ば conditional",
  ifPast: "たら conditional",
  potential: "Potential",
  volitional: "Volitional",
  suggest: "Polite invitation",
  passive: "Passive",
  causative: "Causative",
  continuous: "ている form",
  desire: "Want to",
  request: "Polite request",
  adverb: "Adverbial",
  noun: "Before a noun",
};
export type Form = keyof typeof forms;
export const formOrder = Object.keys(forms) as Form[];
type Paradigm = Partial<Record<Form, string>>;
function inflect(entry: Entry, base: string): Paradigm {
  let root = base.slice(0, -1);
  if (entry.group === "い-adjective") {
    if (base === "いい") root = "よ";
    return {
      polite: base + "です",
      negative: root + "くない",
      past: root + "かった",
      negativePast: root + "くなかった",
      politePast: root + "かったです",
      politeNegative: root + "くないです",
      politeNegativePast: root + "くなかったです",
      link: root + "くて",
      conditional: root + "ければ",
      ifPast: root + "かったら",
      adverb: root + "く",
      noun: base,
    };
  }
  if (entry.group === "な-adjective")
    return {
      polite: base + "です",
      negative: base + "じゃない",
      past: base + "だった",
      negativePast: base + "じゃなかった",
      politePast: base + "でした",
      politeNegative: base + "ではありません",
      politeNegativePast: base + "ではありませんでした",
      link: base + "で",
      conditional: base + "ならば",
      ifPast: base + "だったら",
      adverb: base + "に",
      noun: base + "な",
    };
  let stem = root,
    neg = root,
    link = root + "て",
    potential = root + "られる",
    passive = potential,
    causative = root + "させる",
    volitional = root + "よう",
    conditional = root + "れば";
  if (entry.group === "Godan") {
    const [a, i, e, o, t] = godan[base.slice(-1)];
    stem = root + i;
    neg = root + a;
    link = root + (entry.base === "行く" ? "って" : t);
    potential = root + e + "る";
    passive = neg + "れる";
    causative = neg + "せる";
    volitional = root + o + "う";
    conditional = root + e + "ば";
  } else if (entry.base === "来る") {
    stem = base === "来る" ? "来" : "き";
    neg = base === "来る" ? "来" : "こ";
    link = stem + "て";
    potential = passive = neg + "られる";
    causative = neg + "させる";
    volitional = neg + "よう";
  } else if (entry.group === "Irregular") {
    root = base.slice(0, -2);
    stem = neg = root + "し";
    link = stem + "て";
    potential = root + "できる";
    passive = root + "される";
    causative = root + "させる";
    volitional = stem + "よう";
    conditional = root + "すれば";
  }
  const past = link.slice(0, -1) + (link.endsWith("で") ? "だ" : "た");
  return {
    polite: stem + "ます",
    negative: neg + "ない",
    past,
    negativePast: neg + "なかった",
    politePast: stem + "ました",
    politeNegative: stem + "ません",
    politeNegativePast: stem + "ませんでした",
    link,
    conditional,
    ifPast: past + "ら",
    potential,
    passive,
    causative,
    volitional,
    suggest: stem + "ましょう",
    continuous: link + "いる",
    desire: stem + "たい",
    request: link + "ください",
  };
}
export const paradigms = lexicon.map((entry) => ({
  ...entry,
  written: inflect(entry, entry.base),
  readings: inflect(entry, entry.kana),
}));
export type ParadigmEntry = (typeof paradigms)[number];
export function explain(entry: ParadigmEntry, form: Form) {
  if (entry.base === "いい")
    return "いい keeps its plain shape before a noun and in いいです. Use よ as the stem for changes such as よかった.";
  if (entry.group === "な-adjective")
    return "Attach な before a noun, に to modify a verb and で to connect descriptions. For a predicate, change the ending after the adjective.";
  if (entry.group === "い-adjective")
    return "Keep the final い before a noun or です. For negative, past and linking forms, drop the final い before adding the new ending.";
  if (entry.base === "来る")
    return "来 changes sound. Compare きます and きて with こない and こよう. The ば form is くれば.";
  if (entry.group === "Irregular")
    return "する changes to し before ます, ない and て. Compare できる for ability, される for passive, させる for causative and すれば for a condition.";
  if (entry.group === "Ichidan")
    return (
      "Drop る and add the ending to " +
      entry.written.polite!.slice(0, -2) +
      ". Standard potential and passive both use られる."
    );
  const last = entry.base.slice(-1),
    [a, i, e, o, t] = godan[last];
  if (["past", "link", "ifPast", "request", "continuous"].includes(form))
    return (
      (entry.base === "行く"
        ? "行く is exceptional. Use 行って instead of the usual く → いて."
        : "For " +
          last +
          " verbs, change " +
          last +
          " to " +
          t +
          " for the て-form.") + " For plain past, change て to た or で to だ."
    );
  return (
    "Change " +
    last +
    " to " +
    i +
    " before ます or たい, " +
    a +
    " before ない, れる or せる, " +
    e +
    " for potential or ば, and " +
    o +
    " before volitional う."
  );
}
