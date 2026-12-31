// A sarcastic Moroccan coach with a good heart; its Arabic is light Darija, the rest of the app is not. It mocks sofas, scales, gravity and excuses, never your body or your plate. [English, Arabic]; [a|b] in Arabic is said to a man | to a woman, ~ adds ي for a woman.
import { isAr, fill } from './lang.js';
export const SAY = {
  train: [["Good, you opened the app. The muscles are thrilled. Now the other part.", "فتحتي التطبيق؟ العضلات فرحانين. بقا غير التمرين."], ["The sofa called. I said you were busy. Do not make me a liar.", "عيط السداري. قلت ليه راك [مشغول|مشغولة]. ما تخرجنيش كذاب."], ["You said “daba”. In Morocco that means now, tonight, or next spring.", "قلتي «دابا». ودابا عندنا هي دابا، ولا العشية، ولا الربيع الجاي."], ["The tea needs ten minutes to brew. So do you.", "أتاي خاصو عشر دقايق باش يتشحر. وحتى [نتا|نتي]."], ["I ironed the djellaba for this. Do not embarrass me.", "حددت الجلابة على ود هاد النهار. ما تحشمنيش."], ["A grand taxi fits six. Surely your day fits one workout.", "الطاكسي الكبير كيهز ستة. ونهارك ما يهزش تمرين واحد؟"], ["Neighbours are watching from the window. Give them something.", "الجيران كيشوفو من الشرجم. وريهم شي حاجة."]],
  rest: [["Rest day. I have found the pouf. Nobody move.", "نهار ديال الراحة. لقيت البوف. حتى واحد ما يتحرك."], ["A nap is not laziness. It is a siesta with a plan.", "القيلولة ماشي عگز. راها قيلولة بالبرنامج."], ["Your muscles are growing. Please do not interrupt them.", "العضلات كيكبرو دابا. عافاكم بلا صداع."], ["A short walk is allowed. To the hanout and back, without the biscuits.", "[تمشى|تمشاي] شوية، مسموح. حتى للحانوت، بلا بيسكوي."]],
  over: [["Finished. Sit, I am pouring the tea. The higher the pour, the bigger the respect.", "ساليتي؟ [گلس|گلسي]، غادي نكب أتاي. قد ما علا البراد، قد ما كبر الاحترام."], ["Done for today. The whole derb will know by sunset.", "سالينا اليوم. الدرب كامل غادي يعرف قبل المغرب."], ["The sofa may have you back. We agreed on a price.", "السداري يقدر يرجعك. تفاهمنا على الثمن."]],
  back: [["Look who is back! The slipper was ready to come and find you.", "شوف شكون رجع! البلغة كانت غادية تقلب عليك."], ["All these days! I told everyone you were stuck in a grand taxi.", "هاد الأيام كاملة! قلت للناس راك [حاصل|حاصلة] فالطاكسي الكبير."], ["You came back. I put the slipper down. Slowly.", "رجعتي. هانا حطيت البلغة. بشوية."]],
  // each of these goes with a gesture: POKES in acts.js, same order
  poke: [["What did I do?", "أنا مالي؟ آش درت؟"], ["Aaah! Warn me next time. I have a delicate djellaba.", "وااا! علمني قبل. الجلابة ديالي حساسة."], ["Touch me again and I take off the slipper. Oh look, it is off.", "قيسني مرة أخرى ونحيد البلغة. ها هي تحيدات."], ["Fine. You are a guest now. No sugar? Do not insult me.", "صافي، وليتي [ضيف|ضيفة] عندي. بلا سكر؟ ما تسبنيش."], ["Twenty squats. No? Fifteen, and only because I know your uncle.", "عشرين سكوات. لا؟ خمسطاش، حيت كنعرف عمك."], ["I am closed. Come back after the siesta.", "راه مسدود. [رجع|رجعي] من بعد القيلولة."]],
  breathe: [["Breathe. In, then out. Yes, in that order.", "تنفس~. دخل~ الهوا، وخرجو. إيه، بهاد الترتيب."], ["Shwiya b shwiya. Slowly, slowly, but do come back.", "شوية بشوية. ولكن [رجع|رجعي]."], ["That was a set. I have seen worse. Once, at a wedding.", "هادي سيري. شفت ما كفس. مرة وحدة، فواحد العرس."], ["You are steaming like a hammam. Excellent.", "البخار طالع بحال الحمام. مزيان."], ["Still alive? Excellent. That was the plan.", "باقي [حي|حية]؟ مزيان. هادي هي الخطة."], ["The couscous takes three steamings. You can take three sets.", "الكسكس كيتفور ثلاثة المرات. و[نتا|نتي] ثلاثة السيريات والو."]],
  end: [["Well. Even the neighbours did not see that coming.", "إيوا. حتى الجيران ما توقعوهاش."], ["The sofa has filed a complaint at the moqataa. They need a photocopy.", "السداري دار شكاية فالمقاطعة. طلبو منو فوطوكوبي."], ["You finished. I need a glass of tea and a moment.", "ساليتي بصح. خاصني كاس ديال أتاي ودقيقة."], ["Tbarkallah. Somebody tell the family.", "تبارك الله. شي واحد يعلم العائلة."], ["Not bad for someone who said “daba” three times.", "ماشي خايب على شي حد قال «دابا» ثلاثة المرات."], ["Tomorrow the stairs will remind you of this. You are welcome.", "غدا الدروج يفكروك. بلا جميل."]],
  food: [["Noted. I judge excuses, not meals.", "قيدتها. أنا كنحاسب الأعذار، ماشي الماكلة."], ["Written down, like at the hanout. Except you do not owe me.", "قيدتها فالكناش، بحال مول الحانوت. ولكن ما كتسالك والو."], ["Added. Honest and organised. Suspicious.", "زدتها. الصدق والنظام. هادشي مشكوك فيه."], ["Logged. The tagine will not testify.", "تقيدات. الطاجين ما غاديش يشهد."]],
  quit: [["Stop? No, no. Final price: two more sets. I am losing money here.", "نحبسو؟ لا لا. آخر ثمن: جوج سيريات. راني خاسر فيها."], ["Sure. I will just stand here. In the middle of a squat.", "واخا. أنا نبقى هنا. فنص سكوات."], ["Walk away slowly, like at the souk. I will call you back.", "[سير|سيري] بشوية بحال فالسوق. غادي نعيط عليك."]],
  good: [["The right direction. Tbarkallah, and keep it quiet.", "الطريق هي هادي. تبارك الله، وما [تقول|تقولي]ها لحد."], ["The scale is impressed. It hides it well.", "الميزان تعجب، ولكن داير راسو عادي."], ["It works. Who knew that doing the thing would do the thing.", "الخطة خدامة. شكون كان يظن بلي التمرين كينفع؟"]],
  same: [["The scale is thinking. It said “daba”.", "الميزان كيفكر. قال ليك «دابا»."], ["No change. Boring is a perfectly good strategy.", "والو ما تبدل. الملل حتى هو خطة."]],
  bad: [["Too much! I offered the scale half. We are still talking.", "غالي بزاف! عطيت للميزان النص. باقين كنتفاهمو."], ["Water, salt and Friday couscous voted. Watch the week, not the day.", "الما والملحة وكسكس الجمعة صوتو. [شوف|شوفي] السيمانة، ماشي النهار."], ["One number, one morning. The scale does love a drama series.", "رقم واحد، صباح واحد. الميزان كيعجبو المسلسلات."]],
  level: [["Look at you, collecting levels like glasses of tea.", "كتجمع~ المستويات بحال كيسان أتاي."], ["I am almost proud. Do not tell the derb.", "قريب نفتاخر بيك. ما [تقول|تقولي]هاش للدرب."], ["Your aunt will say she always knew.", "خالتك غادي تقول كانت عارفة من الأول."], ["The sofa asks about you. I said you moved.", "السداري كيسول عليك. قلت ليه راك رحلتي."]],
};
// What the coach calls each move. [English, Arabic]
const NICK = {
  goblet: ["The Heavy Tea Tray", "صينية أتاي الثقيلة"],
  dsplit: ["Looking for the Other Slipper", "التقلاب على فردة البلغة"],
  rdl: ["One Dirham, Down There", "درهم طاح فالأرض"],
  dbridge: ["The Reluctant Bridge", "الجسر المتردد"],
  press: ["The Grand Taxi Is Full", "الطاكسي الكبير عامر"],
  ohp: ["Tagine on the Top Shelf", "الطاجين فالرف الفوقاني"],
  row: ["Starting the Old Motorbike", "تديماري الموطور القديم"],
  row1: ["The Stubborn Drawer", "المجر الحارن"],
  lat: ["Storks of Chellah", "بلارج ديال شالة"],
  curl: ["Groceries From the Souk", "قفة السوق"],
  chair: ["Guest Who Is Just Leaving", "[ضيف غادي|ضيفة غادية] دابا"],
  squat: ["The Invisible Pouf", "البوف اللي ما كيبانش"],
  lunge: ["Sorry, Mother", "سمحي ليا أ الواليدة"],
  jsquat: ["Barefoot on the Terrace in August", "الحفا فالسطح فغشت"],
  bridge: ["Lifting Off, Slowly", "إقلاع بطيء جدًا"],
  bridge1: ["Bridge, Works Since 2009", "قنطرة فالأشغال من 2009"],
  incline: ["Arguing With the Tea Table", "الخصام مع الطبلة"],
  kneepush: ["Inspecting the Rug Before Buying", "تقلاب الزربية قبل الشرا"],
  pushup: ["Kneading the Khobz", "عجين الخبز"],
  super: ["Flight to Agadir, Delayed", "طيارة أگادير تعطلات"],
  plank: ["A Table With Opinions", "طاولة لها رأي"],
  side: ["The Tilted Shelf", "الرف المايل"],
  deadbug: ["Beetle on Its Back", "خنفساء على ظهرها"],
  birddog: ["Pointing at Nothing", "الإشارة إلى لا شيء"],
  thruster: ["Fifth Floor, No Lift", "الطابق الخامس بلا أسانسور"],
  swing: ["Well Bucket, Full", "سطل البير عامر"],
  farmer: ["All the Bags, One Trip", "گاع الميكات فمرة وحدة"],
  cleanp: ["Lifting the Couscous Pot", "هزان الكسكاس"],
  march: ["Late for the Train to Fes", "[معطل|معطلة] على تران فاس"],
  stepjack: ["Polite Star", "نجمة مهذبة"],
  box: ["Arguing With the Alarm Clock", "الخصام مع المنبه"],
  climb: ["Goat in the Argan Tree", "معزة فشجرة أركان"],
  jacks: ["I Found a Parking Spot!", "لقيت فين نباركي!"],
  knees: ["Hot Sand, No Slippers", "الرملة سخونة بلا بلغة"],
  thrust: ["Found the Dirham, Lost It", "لقيت الدرهم، تلف ليا"],
  wmarch: ["Walking to the Hanout", "غير حتى للحانوت"],
  circles: ["Calling a Petit Taxi", "الشير على الطاكسي الصغير"],
  hinge: ["The Formal Greeting", "التحية الرسمية جدًا"],
  cat: ["Suspicious Camel", "جمل شاك فالأمر"],
  swingleg: ["Waiting at the Moqataa", "الانتظار فالمقاطعة"],
  wsquat: ["Half an Invisible Chair", "نصف كرسي غير مرئي"],
  calf: ["What Are the Neighbours Cooking?", "آش طيبو الجيران؟"],
  chin: ["How Much Did You Say?", "شحال قلتي؟"],
  squeeze: ["Scrubbed at the Hammam", "الحكان فالحمام"],
  tall: ["Picking a High Orange", "قطيع ليمونة عالية"],
  hipopen: ["Waiting for the Bus", "انتظار الحافلة"],
  stand: ["Forgot Why I Got Up", "نسيت علاش نضت"],
  angel: ["Cleaning a Tall Window", "مسيح الشرجم العالي"],
  open: ["Is It Raining Inside?", "هل تمطر في الداخل؟"],
  quadst: ["The Flamingo", "طائر الفلامنغو"],
  hamst: ["Hello, Distant Toes", "السلام أ صباع رجلي"],
  hipst: ["Remote Under the Sedari", "التيليكوموند تحت السداري"],
  calfst: ["Holding Up the Medina Wall", "سناد سور المدينة"],
  chestst: ["The Fish Was This Big", "الحوتة كانت قد هاكا"],
  crossst: ["Leaning Minibus", "الطوبيس المايل"],
  fig4: ["Knot in Progress", "عقدة قيد التنفيذ"],
  child: ["The Closed Suitcase", "الباليزة المسدودة"],
};
export const nick = id => isAr() ? fill(NICK[id]?.[1] || '') : NICK[id]?.[0] || '';
// [level, name, outfit]; the drawing is HAT in figure.js
export const RANKS = [[1, 'Sofa Escapee', 'هارب من السداري', '[a knitted cap|a teal hijab]', '[طاقية مشبكة|حجاب أخضر]'], [2, 'Stair Challenger', 'تحدي الدروج', 'a headband', 'عصابة رأس'], [4, 'Boss of the Derb', 'زعامة الدرب', 'a mountain straw hat with pompoms', 'ترازة جبلية بالكرات الصوفية'], [6, 'All Bags in One Trip', 'گاع الميكات فمرة وحدة', 'sunglasses', 'نظارة شمسية'], [9, 'Gravity’s Rival', 'منافسة الجاذبية', 'a cape and visor', 'عباءة وواقي عينين'], [13, 'Legend of the Souk', 'أسطورة السوق', '[a red tarbouche|a crown]', '[طربوش أحمر|تاج]'], [20, 'Suspiciously Fit', 'لياقة مشكوك فيها', '[tarbouche, cape and sunglasses|crown, cape and sunglasses]', '[طربوش وعباءة ونظارة|تاج وعباءة ونظارة]']];
export const line = (k, n) => { const l = SAY[k], x = l[((Math.floor(n) % l.length) + l.length) % l.length]; return isAr() ? fill(x[1]) : x[0]; };
export const need = l => Math.round(40 * (l - 1) ** 1.45 / 5) * 5; // points for a level: the first ones come quickly, later ones take weeks
export function level(points) {
  let lv = 1; while (points >= need(lv + 1)) lv++; const gear = RANKS.findLastIndex(r => lv >= r[0]), r = RANKS[gear], x = RANKS[gear + 1], a = isAr() ? 1 : 0;
  return { lv, points, gear, name: r[1 + a], gift: fill(r[3 + a]), fresh: lv === r[0], left: need(lv + 1) - points, share: (points - need(lv)) / (need(lv + 1) - need(lv)), next: x && { lv: x[0], gift: fill(x[3 + a]) } };
}
