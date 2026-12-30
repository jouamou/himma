// Foods: id | kcal and grams of protein per 100 g | portions in grams | names in English, Arabic, French | 1 when it is a good suggestion.
// Values: USDA FoodData Central, SR Legacy (public domain), as packaged by TempoLife (tempolife.app, CC BY 4.0).
// Dishes are worked out from a typical home recipe with those values, so treat them as estimates.
export const FOODS = `
egg|155|12.6|pc50|egg;boiled egg;hard boiled egg|بيضة;بيض;بيضات;بيضة مسلوقة;بيض مسلوق|oeuf;oeuf dur|1
friedegg|196|13.6|pc50|fried egg|بيضة مقلية;بيض مقلي|oeuf au plat;oeuf frit
omelette|154|10.6|pc120|omelette;omelet;scrambled eggs;scrambled egg|عجة;أومليت;بيض مخفوق|omelette;oeufs brouilles
vegomelette|112|6|pc230|vegetable omelette;veggie omelette|عجة خضار;عجة بالخضار;عجة بالخضر|omelette aux legumes|1
shakshuka|94|5|plate300|shakshuka;eggs with tomato;chakchouka|شكشوكة;بيض بالطماطم;بيض ومطيشة|chakchouka;oeufs a la tomate|1
khobz|275|9.1|pc170,sl45|khobz;moroccan bread;round bread;flatbread;flat bread;khobza|خبز;خبزة;خبزات;خبز مغربي|khobz;pain marocain;pain;pain rond
batbout|275|9.1|pc60|batbout;pita;pita bread;small flatbread;naan|بطبوط;خبز بيتا;خبز عربي;خبزة صغيرة|batbout;pain pita
wholebread|252|12.5|sl35|wholemeal bread;whole wheat bread;brown bread;wholegrain toast;wholemeal toast;rye bread;whole bread|خبز كامل;خبز أسمر;خبز القمح الكامل;خبز محمص أسمر;خبز أسمر محمص;خبز جاودار|pain complet
barleybread|262|9.8|pc150,sl45|barley bread|خبز شعير;خبز الشعير|pain d'orge
bread|266|8.9|sl28|bread;toast;white bread;slice of bread;sliced bread|توست;خبز أبيض;شريحة خبز|toast;pain de mie;pain blanc
baguette|272|10.8|pc250,sl30|baguette;french bread|باغيت;كوميرة;خبز فرنسي|baguette
msemen|334|6.4|pc90|msemen;msemmen;rghaif|مسمن;مسمنة;رغايف|msemen
baghrir|188|6.3|pc50|baghrir;moroccan pancake|بغرير;بغريرة|baghrir
harcha|337|8.1|pc90|harcha|حرشة|harcha
sfenj|421|6.1|pc60|sfenj;donut;doughnut|سفنج;سفنجة;دونات|sfenj;beignet;donut
croissant|406|8.2|pc57|croissant|كرواصة;كرواسون|croissant
painchoc|426|7.3|pc75|pain au chocolat;chocolate croissant|خبز بالشوكولاتة;كرواسون بالشوكولاتة|pain au chocolat;petit pain
pancake|227|6.4|pc40|pancake|بانكيك;فطيرة|pancake;crepe
tortilla|218|5.7|pc26|tortilla;corn tortilla|تورتيا;خبزة تورتيا;تورتيلا|tortilla
roti|297|11.3|pc45|roti;chapati;chapatti|روتي;خبزة روتي;شباتي|chapati
oats|71|2.5|bowl240|oats;oatmeal;porridge;oat porridge|شوفان;عصيدة شوفان|avoine;flocons d'avoine;porridge|1
dryoats|379|13.2|cup80,tbsp10|dry oats;raw oats|شوفان جاف|avoine crue
muesli|489|13.7|cup60|granola;muesli|غرانولا;ميوسلي|granola;muesli
cornflakes|384|5.9|bowl30|corn flakes;cornflakes;cereal|كورن فليكس;رقائق الذرة;حبوب الفطور|corn flakes;cereales
couscous|112|3.8|bowl200,cup157|plain couscous;couscous grain;semolina|كسكس سادة|couscous nature;semoule
couscousdish|126|7.1|plate450|couscous;couscous with chicken;couscous with vegetables;moroccan couscous|كسكس;كسكسو;طعام;كسكس بالدجاج;كسكس بالخضر|couscous;couscous poulet;couscous legumes
rice|130|2.7|cup158,bowl200,plate250|rice;white rice;fist of rice;boiled rice;basmati|أرز;أرز أبيض;روز;رز;قبضة أرز|riz;riz blanc
brownrice|112|2.3|cup195|brown rice|أرز بني|riz complet
pasta|158|5.8|plate250,cup140|pasta;spaghetti;macaroni;noodles|معكرونة;مقرونة;سباغيتي;نودلز|pates;spaghetti;macaroni;nouilles
bolognese|176|9.3|plate350|bolognese;spaghetti bolognese;pasta with meat;pasta bolognese|سباغيتي بولونيز;معكرونة باللحم;مقرونة بالكفتة|bolognaise;pates bolognaise
quinoa|120|4.4|cup185|quinoa|كينوا|quinoa
bulgur|83|3.1|cup182|bulgur;burghul|برغل|boulgour
potato|86|1.7|pc150|potato;boiled potato;mashed potato;jacket potato;baked potato|بطاطس;بطاطا;بطاطس مسلوقة;بطاطس في الفرن|pomme de terre;patate;puree
sweetpotato|90|2|pc130|sweet potato|بطاطا حلوة|patate douce
fries|312|3.4|plate120|fries;french fries;chips|فريت;بطاطس مقلية;بطاطا مقلية|frites
chicken|165|31|pc150|chicken breast;chicken;grilled chicken;roast chicken;tandoori chicken;shish tawook;turkey breast|دجاج;صدر دجاج;دجاج مشوي;شيش طاووق;دجاج تندوري|poulet;blanc de poulet;escalope;poulet grille|1
thigh|232|23.3|pc120|chicken thigh;chicken leg;chicken drumstick|فخذ دجاج|cuisse de poulet;pilon
friedchicken|260|24.8|pc140|fried chicken;nuggets;chicken nuggets|دجاج مقلي;ناغتس|poulet frit;nuggets
turkey|147|30.1|pc120|turkey|ديك رومي;بيبي;حبش|dinde|1
beef|272|27|pc100|minced beef;ground beef;mince|لحم مفروم|viande hachee
kefta|270|25.8|pc40,plate160|kefta;kofta;kebab;meatball|كفتة;كباب|kefta;boulette;kebab
steak|187|29.3|pc170|steak;beef;lean beef|ستيك;لحم بقري;لحم;لحم بقري قليل الدهن|steak;boeuf;viande
lamb|258|25.6|pc120|lamb;mutton;mechoui|لحم غنم;لحم غنمي;مشوي|agneau;mouton;mechoui
liver|191|29.1|pc100|liver|كبدة|foie
sausage|332|18.2|pc60|sausage;merguez|نقانق;صوصيص;مركاز|saucisse;merguez
coldcuts|95|20.9|sl25|turkey ham;cold cuts;ham;mortadella;kacher|مرتديلا;كاشير;جامبون|jambon;jambon de dinde;charcuterie
tagine|125|9.1|plate380|chicken tagine;tagine;chicken and vegetable tagine;chicken stew|طاجين;طاجين دجاج;طاجين دجاج بالخضر;طجين;يخنة دجاج|tajine;tajine poulet;tajine de poulet|1
meattagine|150|9.4|plate380|meat tagine;lamb tagine;beef tagine;beef stew;stew|طاجين لحم;طاجين اللحم;يخنة لحم;يخنة|tajine viande;tajine boeuf;tajine d'agneau;ragout
keftatagine|157|12.5|plate330|kefta tagine|طاجين كفتة;طاجين الكفتة;كفتة بالبيض|tajine kefta
tanjia|249|20.5|plate250|tanjia|طنجية|tanjia
rfissa|175|10.8|plate450|rfissa|رفيسة|rfissa
pastilla|280|15|pc250|pastilla;bastilla|بسطيلة;بسطيلة دجاج|pastilla
briouat|339|13|pc45|briouat;samosa;spring roll|بريوات;سمبوسة;سمبوسك|briouate;samoussa;nem
harira|92|4.7|bowl300|harira|حريرة|harira|1
bissara|92|4.3|bowl300|bissara;fava soup;baissara|بيصارة;بصارة|bissara|1
lentils|108|6.2|bowl300|lentils;lentil stew;dal;lentil soup;moong dal|عدس;شوربة عدس;يخنة عدس;دال|lentilles;soupe de lentilles|1
loubia|116|6|bowl300|white beans;loubia;beans;bean stew;baked beans;black beans;red beans;kidney beans;rajma|لوبيا;لوبية;فاصوليا;فاصولياء;فاصولياء بيضاء;فاصولياء سوداء;فاصولياء حمراء|haricots blancs;loubia;haricots
chickpeas|164|8.9|cup164,hand40|chickpeas;chick peas;roasted chana;chana masala;chana|حمص مسلوق;حمص محمص|pois chiches|1
ful|118|5.7|bowl300|ful;ful medames;foul;fava beans|فول;فول مدمس|feves;foul|1
hummus|177|4.9|tbsp30,bowl100|hummus;houmous|حمص;حمص بطحينة|houmous
falafel|333|13.3|pc17|falafel|فلافل|falafel
soup|47|0.7|bowl300|soup;vegetable soup|شوربة;حساء;شربة;حساء خضار|soupe;soupe de legumes;veloute
chickensoup|65|6.6|bowl300|chicken soup;chicken and vegetable soup;chicken soup with vegetables|شوربة دجاج;حساء دجاج;حساء دجاج بالخضار;حساء دجاج وخضار|soupe de poulet|1
sardines|200|23.6|pc45,can90|sardines;sardine;grilled sardines|سردين;سردين مشوي;سردينة|sardine;sardines grillees|1
fish|124|23.6|pc150|fish;grilled fish;white fish;baked fish;steamed fish;sea bream;sea bass;fish chermoula|سمك;حوت;سمك مشوي;سمك مبخر;سمك بالشرمولة;سمك في الفرن|poisson;poisson grille;dorade;loup;merlan|1
friedfish|222|20.1|pc150|fried fish|سمك مقلي;حوت مقلي|poisson frit;friture
salmon|206|22.1|pc130|salmon|سلمون|saumon|1
tuna|86|19.4|can110|tuna;canned tuna|تونة;طون;طن|thon|1
shrimp|99|24|plate100|shrimp;prawns;prawn|روبيان;قمرون;جمبري|crevettes;crevette|1
salad|46|1|plate200|salad;green salad;mixed salad;moroccan salad;fattoush;kachumber;tomato salad|سلطة;شلاضة;شلادة;سلاطة;فتوش;سلطة خضراء|salade;salade verte;salade marocaine
chickensalad|96|11|plate330|chicken salad;caesar salad|سلطة دجاج|salade poulet;salade cesar|1
tabbouleh|100|2|bowl200|tabbouleh;tabouli|تبولة|taboule
zaalouk|88|0.9|bowl150|zaalouk;zaalook;aubergine salad;eggplant;aubergine|زعلوك;باذنجان;دنجال|zaalouk;aubergine
taktouka|77|1|bowl150|taktouka|تكتوكة|taktouka
vegetables|65|2.9|plate180|vegetables;mixed vegetables;cooked vegetables;veg;veggies;grilled vegetables;greens;sabzi;leafy greens;steamed vegetables|خضار;خضر;خضروات;خضار مشوية;خضار ورقية;خضر مسلوقة|legumes;legumes cuits;legumes vapeur
tomato|18|0.9|pc120|tomato|طماطم;مطيشة;ماطيشة;بندورة|tomate
cucumber|15|0.7|pc150|cucumber|خيار|concombre
carrot|41|0.9|pc60|carrot|جزر;جزرة;خيزو|carotte
broccoli|35|2.4|cup150|broccoli|بروكلي|brocoli
corn|96|3.4|pc100|corn;sweetcorn|ذرة|mais
avocado|160|2|pc150|avocado|أفوكادو;لافوكا;أفوكا|avocat
olives|116|0.8|pc4,hand30|olives;olive|زيتون;زيتونة|olives;olive
feta|265|14.2|sl30|feta;white cheese|فيتا;جبن الفيتا;جبن أبيض|feta
jben|150|7.5|sl50|jben;fresh cheese;goat cheese|جبن بلدي;جبن;فرماج|jben;fromage frais;fromage blanc
cheese|356|24.9|sl25|cheese;gouda;edam;cheddar;emmental|جبن أحمر;جبن أصفر;غودا;شيدر|fromage;fromage rouge;gouda;edam;emmental
kiri|295|7.1|pc17|cheese triangle;cheese spread;cream cheese;kiri;laughing cow|جبن مثلثات;كيري;مثلث جبن;جبنة كيري|vache qui rit;kiri;fromage a tartiner
mozzarella|254|24.3|sl28|mozzarella|موزاريلا|mozzarella
cottage|81|10.5|cup200,tbsp30|cottage cheese;quark;skyr|جبن قريش;سكير;كوارك|fromage cottage;faisselle;skyr|1
yogurt|61|3.5|pc125,cup245|yogurt;yoghurt;plain yogurt;plain dahi;plain yoghurt;raib;curd;dahi;raita|ياغورت;زبادي;رايب;ياغورت طبيعي;زبادي طبيعي;لبن رائب;دانون;رايتا;رايب أو ياغورت|yaourt;yaourt nature;raib;danone|1
greekyogurt|73|10|pc170|greek yogurt;greek yoghurt|زبادي يوناني;ياغورت يوناني|yaourt grec|1
fruityogurt|102|4.4|pc125|fruit yogurt;flavoured yogurt;sweet yogurt|ياغورت بالفواكه;ياغورت محلى|yaourt aux fruits;yaourt sucre
labneh|97|9|tbsp30|labneh|لبنة|labneh
milk|50|3.3|glass200|milk|حليب;حليبة|lait;lait demi ecreme
buttermilk|40|3.3|glass200|laban;lben;buttermilk;plain laban;ayran|لبن;لبن سادة;اللبن;عيران|lben;lait fermente;petit lait|1
soymilk|54|3.3|glass200|soy milk;unsweetened soy milk|حليب صويا;حليب صويا غير محلى|lait de soja
whey|352|78.1|scoop30|protein powder;whey;protein shake;protein|بروتين;واي بروتين;مسحوق البروتين|proteine;whey;shaker|1
tofu|144|17.3|pc120|tofu;tempeh;paneer|توفو;تيمبيه;بانير|tofu|1
banana|89|1.1|pc118|banana|موز;موزة;بنانة;بنان|banane|1
apple|52|0.3|pc180|apple|تفاح;تفاحة|pomme|1
orange|47|0.9|pc140|orange;mandarin;clementine;tangerine|برتقال;برتقالة;ليمونة;مندرين;كليمانتين|orange;clementine;mandarine|1
fruit|57|0.4|pc150|fruit;pear;a fruit|فاكهة;حبة فاكهة;إجاص;بوعويد;فواكه|fruit;poire
grapes|69|0.7|cup150|grapes|عنب|raisin
watermelon|30|0.6|sl280|watermelon|بطيخ أحمر;دلاح;دلاحة|pasteque
melon|34|0.8|sl160|melon|بطيخ;شمام;سويهلة|melon
strawberry|32|0.7|cup150|strawberries;strawberry;berries|فراولة;توت;فريز|fraise;fruits rouges|1
peach|39|0.9|pc150|peach;nectarine;apricot|خوخ;مشمش;نكتارين|peche;nectarine;abricot
pomegranate|83|1.7|cup170|pomegranate|رمان;رمانة|grenade
kiwi|61|1.1|pc70|kiwi|كيوي|kiwi
mango|60|0.8|pc200|mango;papaya;guava|مانجو;بابايا;جوافة|mangue
fig|74|0.8|pc50|fig|تين;كرموس;تينة|figue
date|282|2.5|pc8|date|تمر;تمرة;تمرات;بلح|datte|1
raisins|299|3.3|hand30|raisins|زبيب|raisins secs
almonds|579|21.2|hand30|almonds;almond;nuts;mixed nuts|لوز;مكسرات;فواكه جافة|amandes;fruits secs;noix melangees|1
walnuts|654|15.2|hand30|walnuts;walnut|جوز;كركاع;الكركاع|noix
peanuts|587|24.4|hand30|peanuts;groundnuts;peanut|فول سوداني;كاوكاو|cacahuetes
seeds|582|19.3|hand30|sunflower seeds;seeds|زريعة;بذور دوار الشمس;بزر|graines de tournesol;graines
chips|532|6.4|bag30,bowl50|crisps;potato chips|شيبس;رقائق البطاطس|chips
popcorn|387|12.9|bowl24|popcorn|فشار;بوب كورن|popcorn
oliveoil|884|0|tbsp14,tsp4.5|olive oil;oil;argan oil|زيت الزيتون;زيت زيتون;زيت;زيت أركان;زيت العود|huile d'olive;huile;huile d'argan
butter|717|0.9|tbsp14,tsp5|butter;smen;ghee|زبدة;سمن|beurre;smen
amlou|627|10.7|tbsp20|amlou|أملو|amlou
peanutbutter|598|22.2|tbsp16|peanut butter|زبدة الفول السوداني;زبدة فول سوداني|beurre de cacahuete
honey|304|0.3|tbsp21,tsp7|honey|عسل|miel
jam|278|0.4|tbsp20,tsp7|jam|مربى;كونفيتير|confiture
sugar|387|0|tsp4,pc6|sugar|سكر;سكرة;قالب سكر|sucre;morceau de sucre
mayo|680|1|tbsp14|mayonnaise;mayo|مايونيز|mayonnaise
ketchup|101|1|tbsp17|ketchup|كيتشب|ketchup
nutella|539|5.4|tbsp19|nutella;chocolate spread|نوتيلا;شوكولاتة للدهن|nutella;pate a tartiner
chocolate|535|7.7|pc7,bar45|chocolate;milk chocolate;chocolate bar|شوكولاتة;شكلاط;شوكولا|chocolat;chocolat au lait
darkchocolate|598|7.8|pc10|dark chocolate|شوكولاتة سوداء;شوكولاتة داكنة|chocolat noir
biscuit|464|5.4|pc12|biscuit;cookie|بسكويت;بيسكوي;كوكيز|biscuit;cookie
cake|379|3.2|sl80|cake;slice of cake;birthday cake|كيك;حلوى;كعكة;كيكة;طارطة|gateau;cake;tarte
chebakia|419|6.1|pc35|chebakia|شباكية|chebakia
kaab|465|11.4|pc30|kaab el ghazal;gazelle horn;baklava;ghriba|كعب الغزال;غريبة;بقلاوة|corne de gazelle;ghriba;baklava
sellou|493|11.5|tbsp20|sellou;sfouf|سلو;سفوف;زميتة|sellou;sfouf
icecream|207|3.5|scoop66|ice cream|مثلجات;آيس كريم;لاكلاص;بوظة|glace;creme glacee
pudding|130|1.5|pc120|pudding;flan;cream dessert|فلان;كريم;مهلبية|flan;creme dessert
pizza|266|11.4|sl107,pc600|pizza|بيتزا;بيتزة|pizza
burger|297|16.5|pc130|burger;hamburger|برغر;همبرغر|burger;hamburger
cheeseburger|282|16.2|pc155|cheeseburger;double burger|تشيز برغر|cheeseburger
shawarma|225|12.8|pc300|shawarma;chicken wrap;wrap;doner|شاورما;شوارما|shawarma;wrap;doner
tacos|234|10.9|pc420|french tacos;tacos|طاكوس;تاكوس|tacos
sandwich|182|9.6|pc250|sandwich;tuna sandwich;tuna wrap|ساندويتش;سندويش;ساندويتش تونة;لفافة تونة|sandwich;sandwich au thon
bocadillo|220|12.4|pc300|kefta sandwich;bocadillo|بوكاديوس;ساندويتش كفتة;بوكاديوس كفتة|bocadillo;sandwich kefta
sushi|155|9|pc30|sushi|سوشي|sushi
currychicken|125|10.4|plate300|chicken curry;curry;fish curry|كاري دجاج;كاري;كاري سمك|curry;poulet curry;curry de poulet
chili|149|11.7|bowl300|chili;chilli;turkey chilli;turkey and bean chilli;chilli with beans|تشيلي|chili con carne;chili
stirfry|127|13|plate300|stir-fry;stir fry;chicken stir-fry|دجاج وخضار مقلاة;مقلاة خضار|wok;poelee|1
water|0|0|glass250|water;sparkling water|ماء;الما;ماء معدني|eau;eau gazeuse
coffee|1|0.1|cup150|coffee;black coffee;espresso;coffee without sugar;americano|قهوة;قهوة سوداء;قهوة كحلة;إسبريسو;قهوة بلا سكر|cafe;cafe noir;expresso;cafe sans sucre
milkcoffee|26|1.7|cup200|coffee with milk;latte;cappuccino;white coffee;nes nes;noss noss;flat white|قهوة بالحليب;نص نص;قهوة حليب;كابتشينو;لاتيه;قهوة مهرسة|cafe au lait;cappuccino;nous nous;cafe creme
tea|1|0.2|cup150|tea without sugar;mint tea without sugar;unsweetened tea;green tea;black tea;tea|شاي بلا سكر;أتاي بلا سكر;شاي بدون سكر;أتاي بدون سكر;شاي أخضر;شاي|the sans sucre;the vert;the;tisane
minttea|22|0.2|glass150|mint tea;moroccan tea;atay;sweet tea;tea with sugar|أتاي;شاي بالنعناع;أتاي بالنعناع;شاي مغربي;شاي بالسكر|the a la menthe;the marocain;the sucre
milktea|31|1.1|cup200|milk tea;chai;tea with milk|شاي بالحليب|the au lait
hotchoc|90|3.1|cup240|hot chocolate;chocolate milk|شوكولاتة ساخنة;حليب بالشوكولاتة|chocolat chaud;lait chocolate
juice|45|0.7|glass250|orange juice;juice;fresh juice;fruit juice|عصير برتقال;عصير;عصير ليمون;عصير طبيعي|jus d'orange;jus;jus de fruit
avocadojuice|95|2.7|glass300|avocado juice;avocado smoothie|عصير أفوكادو;عصير لافوكا|jus d'avocat
smoothie|61|2.3|glass300|smoothie;banana smoothie;banana juice|سموذي;عصير موز;عصير بنان|smoothie;jus de banane
soda|42|0|can330,glass250|soda;coke;cola;coca;pepsi;soft drink;fanta;sprite;lemonade|كوكا;كوكاكولا;مشروب غازي;موناضة;بيبسي;صودا;كولا|coca;soda;limonade;boisson gazeuse;cola;pepsi
dietsoda|0|0|can330|diet soda;coke zero;diet coke;zero;pepsi max|كوكا زيرو;كولا دايت;زيرو|coca zero;soda light
energydrink|43|0.5|can250|energy drink;red bull;monster|مشروب طاقة;ريد بول|boisson energisante;red bull
beer|43|0.5|can330|beer|بيرة|biere
wine|85|0.1|glass150|wine|نبيذ|vin
mujaddara|139|4.9|plate300|mujaddara;lentil and rice mujaddara;lentils and rice|مجدرة;عدس وأرز|mujaddara;riz aux lentilles
cauliflower|23|1.8|cup125|cauliflower|قرنبيط;شيفلور|chou-fleur
spinach|23|3|cup180|spinach|سبانخ|epinards
peas|84|5.4|cup160|peas;green peas|جلبانة;بازلاء|petits pois
beet|44|1.7|cup85|beetroot|باربا;شمندر|betterave`.trim().split('\n').map(l => { const [id, k, p, u, en, ar, fr, good] = l.split('|'); return { id, k: +k, p: +p, u: u.split(',').map(x => { const [, n, g] = x.match(/([a-z]+)([\d.]+)/); return [n, +g]; }), en: en.split(';'), ar: ar.split(';'), fr: fr.split(';'), good: !!good }; });
