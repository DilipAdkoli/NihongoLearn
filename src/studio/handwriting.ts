export type Point = { x: number; y: number };
export type Stroke = Point[];
export const samples = 7;
export function sampleStroke(stroke: Stroke): Stroke {
  if (!stroke.length) return [];
  const lengths = [0];
  for (let i = 1; i < stroke.length; i++) {
    const a = stroke[i - 1],
      b = stroke[i];
    lengths.push(lengths[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = lengths[lengths.length - 1];
  let index = 1;
  return Array.from({ length: samples }, (_, i) => {
    if (!i || !total) return stroke[0];
    if (i === samples - 1) return stroke[stroke.length - 1];
    const target = (total * i) / (samples - 1);
    while (index + 1 < stroke.length && lengths[index] < target) index++;
    const a = stroke[index - 1],
      b = stroke[index];
    const progress =
      (target - lengths[index - 1]) /
      (lengths[index] - lengths[index - 1] || 1);
    return { x: a.x + (b.x - a.x) * progress, y: a.y + (b.y - a.y) * progress };
  });
}
export function centered(strokes: Stroke[]) {
  const points = strokes.flat();
  const x = points.map((p) => p.x),
    y = points.map((p) => p.y);
  const left = Math.min(...x),
    right = Math.max(...x),
    top = Math.min(...y),
    bottom = Math.max(...y);
  const scale = 1 / Math.max(1, right - left, bottom - top);
  return strokes.map((s) =>
    s.map((p) => ({
      x: (p.x - (left + right) / 2) * scale,
      y: (p.y - (top + bottom) / 2) * scale,
    })),
  );
}
function distance(a: Stroke, b: Stroke) {
  let d = 0;
  for (let i = 0; i < samples; i++)
    d += Math.hypot(a[i].x - b[i].x, a[i].y - b[i].y);
  return d / samples;
}
// Compare strokes in writing order. An optional single gap allows a lost
// stroke, while a penalty keeps similarly shaped exact counts ahead.
export function writingDistance(a: Stroke[], b: Stroke[]): number {
  if (!a.length || !b.length || Math.abs(a.length - b.length) > 1)
    return Infinity;
  if (a.length > b.length) return writingDistance(b, a);
  if (a.length === b.length)
    return a.reduce((n, s, i) => n + distance(s, b[i]), 0) / a.length;
  let normal = 0,
    gap = 0;
  for (let i = 0; i < a.length; i++) {
    normal += distance(a[i], b[i]);
    gap = Math.min(normal, gap + distance(a[i], b[i + 1]));
  }
  return 0.11 + gap / a.length;
}
export function pathShape(path: SVGPathElement) {
  const length = path.getTotalLength();
  return Array.from({ length: samples }, (_, i) => {
    const { x, y } = path.getPointAtLength((length * i) / (samples - 1));
    return { x, y };
  });
}
export const parts = [
  [
    "亻",
    "person",
    "休体住使作何他位低代付仕化信係仲例働便借供値伝伴件倍側個優備保健修似仏候価像",
  ],
  [
    "氵",
    "water",
    "海河池湖泳洗流涙波汁酒港洋深消温湯活注準満法漢清渡決浅油治泊泥液涼減",
  ],
  ["扌", "hand", "持打払折指投拾押授掛探接技招提換抜捨採握掃振撮抱描"],
  ["忄", "heart", "忙快怖情性慣悩慌惜怪憶慢憎"],
  ["言", "speech", "話語読記計許試説請誰認訳詩誤調議論訓誕談訪課講設討誌"],
  [
    "木",
    "tree",
    "林森休村校机桜橋板植本末未材根相様松柱横棚困体枝果集薬楽親案",
  ],
  ["日", "sun", "明時早曜暗晴昨映春暑星朝間昼音意題量東温者景普宿"],
  ["月", "moon or flesh", "明朝期服有望肌腕脚胸背腹肩脳勝育能前肺胃"],
  [
    "口",
    "mouth",
    "名右古石知和話語品味唱問回同向高台吹鳴足店君兄告始合只吸呼可号各器",
  ],
  ["女", "woman", "好妹姉始姓娘婚安妻嫌奴婦要数妙如"],
  ["子", "child", "好学字存季孫教遊孤乳"],
  ["宀", "roof", "安家室字宝客宿定宮実守寒案完寮富宅察宇"],
  ["艹", "plants", "花草茶英薬菜若苦落葉荷著苺芽芸幕墓華夢薄"],
  ["門", "gate", "間聞問閉開関閑闇閣閲闘"],
  ["金", "metal", "銀鉄銅針鏡鈴録鉛釣鐘鋼鎌鍋鉱"],
  ["糸", "thread", "紙緑絵終組線細続結紅約給練紀経級絶純総織編絡緊紫"],
  ["辶", "movement", "道近通週遠進速運過送遊迎連達返追退逃遅選違辺造迫迷逆"],
  ["阝", "hill or city", "院部都階降陽隊陸限険郵郊防障隣除阪陣郎陰郡際"],
  ["土", "earth", "地場坂城埋境塩寺時持待里野型堂基増在圧坐座壁屋社"],
  ["雨", "rain", "雪電雲雷震霧需露零"],
  ["車", "vehicle", "転軽輪軍運連軒輸庫軟較"],
  ["貝", "shell", "買負貸質費財資貨貯販貴責員賞貧賀賃贈損"],
  ["目", "eye", "見相県真直着親眼眠現想首省具"],
  ["田", "field", "男町思界野畑留電画黒魚細里番畳果胃"],
  ["力", "strength", "男動助働勝加勉協功労努幼勤勢勇励"],
  ["火", "fire", "秋焼畑灯炎灰炭煙災燃談"],
  ["灬", "fire below", "魚熱照黒点鳥無然馬煮焦熟熊"],
  ["心", "heart below", "思想意忘悪愛感急息悲恋念怒忍志恐"],
  ["竹", "bamboo", "笑答第筆等算箱管節簡筋笛築箸符籍"],
  ["山", "mountain", "島岩岸出岳崎峠崩峰炭"],
  ["石", "stone", "岩研砂破硬確磁碑砕磨"],
  ["食", "food", "飯飲館飼飽餅餓飾"],
  ["犭", "animal", "猫独犯狭猿狂狼猟猛"],
  ["馬", "horse", "駅験駐騎駆騒驚"],
  ["耳", "ear", "聞取職聴最恥趣"],
  ["彳", "step", "待行後彼往役徒得復御径従徹徳"],
  ["足", "foot", "路踊距跡跳踏蹴"],
  ["王", "jewel", "現理玉球環班珍玩望宝国全皇"],
] as const;
export function byParts(glyph: string, selected: string[]) {
  return selected.every((part) =>
    parts.find((row) => row[0] === part)?.[2].includes(glyph),
  );
}
