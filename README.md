# Himma · همّة

A daily training plan for losing weight and getting fit again, built around one person: sex, age, height, weight, goal, country, sleep, days and minutes. Same spirit as [Hsab](https://github.com/jouamou/hsab) and [Irtaqi](https://github.com/jouamou/irtaqi): no build step, no account, no ads, works offline.

**No personal data lives in this repository.** Everything you enter stays in your browser. Only the radio goes online: the list from [Radio Browser](https://www.radio-browser.info) gets a country or search word, and the station you play sees your connection. Never commit a backup file here.

## What it does
- **Guided session:** warm-up, strength, short intervals, stretching. Dumbbell and bodyweight moves alternate, every exercise or every other day.
- **Timer and counter:** counts reps and pauses hands-free, with a moving figure, voice, beeps and vibration. The screen stays on.
- **The colour is the effort:** calm teal while it is easy, blue and plum as it builds, red only for the hardest minutes near the end, then back to calm. A pale screen means rest.
- **Switch position:** one tap swaps a move for another one for the same muscles, standing or on the floor. Some intervals change by themselves halfway; Settings can turn that off.
- **Gets harder by itself:** after the last set you say how many more you could have done. First more reps, then more weight. Moves change every four weeks and every fifth week is easier.
- **Adapts each day:** time available, a short night, fasting, hot season.
- **Calories and forecast:** a daily target with protein, and a curve that bends as the body gets lighter. After three weeks of weigh-ins it offers a correction.
- **A goal that fits your body:** pick slim, athletic, belly or fuller, then lose fat, build muscle or stay and get fitter. Food, sets, pauses and forecast follow.
- **Full body every time:** legs, hips, push, pull and core in every strength session from 15 minutes up, with the sets per muscle each week.
- **Food by typing:** "2 eggs, half a khobz, coffee with milk" in English, Arabic or French becomes calories and protein. Foods you add yourself are remembered.
- **Deficit at a glance:** eaten against burned today, walks and training included, and the last seven days.
- **Free radio** while you train, quieter when the voice speaks.
- **A sarcastic coach** with a good heart: an original 3D character that does every exercise, has a silly name for each one, reacts to weigh-ins and pokes, and mocks excuses, never bodies or meals. It is Moroccan: it pours tea from a height, haggles over sets, takes off a slipper when you have been away, trains on a mountain rug, and jokes in light Darija when the app is in Arabic. It has no face and dresses modestly: a cream ankle-length djellaba, leather belgha and a long beard, or a hijab and a belted, patterned ankle-length dress when the profile is a woman. The robe hitches up on wide steps so the move stays readable. Drag it to see a move from another side. It can be set to calm.
- **Levels:** points for training, walking, writing things down and coming back after a break. A missed day costs nothing, and weight or eating less never earns points. Levels dress the coach.
- **Meal ideas** from the region you live in. Calories shown are the budget for the meal, not a measurement of the dish.

- **Your day follows Fajr and Isha:** wake, training and sleep times move every day with the prayer times of your city, worked out on the device. Fixed hours are possible too.
- **Daily words:** one ayah, hadith or known saying a day, with its source. Each kind can be turned off.
- **Posture:** how to sit, silent two-minute breaks for the office, four minutes for home, and one posture move in every warm-up. Reminders work while the page is open, or through your calendar.

- **English and Arabic:** switch on the first screen or in Settings. Arabic mirrors the layout, speaks to men and women correctly, and accepts Arabic digits.

## Safety limits
Never below 1,200 kcal (women) or 1,500 kcal (men), never more than 1% of body weight a week, no calorie cut in pregnancy, breastfeeding, a history of eating disorder, or when underweight. Adults only. General guidance, not medical care.

## How the numbers are made
| Part | Method |
| --- | --- |
| Energy at rest | [Mifflin-St Jeor](https://pubmed.ncbi.nlm.nih.gov/23631843/), times 1.4, 1.55 or 1.7 for the kind of day |
| Exercise energy | [2024 Compendium](https://pacompendium.com/conditioning-exercise), only what exercise adds, cautious values |
| Forecast | Day by day; burns 22 kcal less for each kg lost ([Hall](https://pmc.ncbi.nlm.nih.gov/articles/PMC3880593)), 7,700 kcal per kg |
| Full body | [Split or full body, 14 studies](https://pubmed.ncbi.nlm.nih.gov/38595233/), [ACSM 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823) |
| Building muscle | 5 to 15% above what you burn, at most 0.5% of body weight a week ([surplus trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC10620361/)) |
| Food values | [USDA FoodData Central](https://fdc.nal.usda.gov/), SR Legacy, public domain, as packaged by [TempoLife](https://tempolife.app) (CC BY 4.0). Dishes are home-recipe estimates |
| Levels | [Games and activity, 16 trials](https://pmc.ncbi.nlm.nih.gov/articles/PMC8767479/), [small reward for coming back, 61,293 people](https://www.hks.harvard.edu/publications/megastudies-improve-impact-applied-behavioural-science), [recording progress, 138 studies](https://eprints.whiterose.ac.uk/id/eprint/91437/). The point values are our own |
| Protein | [1.6 g per kg](https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/), counted on an adjusted weight |
| Weekly movement | [WHO 2020](https://www.ncbi.nlm.nih.gov/books/NBK566048/) |
| Prayer times | Sun position with [each country's angles](https://praytimes.org/docs/methods), tested against adhan-js and a printed Moroccan timetable. An estimate: your mosque comes first |
| Posture | [HSE sitting guidance](https://hse.gov.uk/msd/dse/good-posture.htm), [review of 22 trials](https://pmc.ncbi.nlm.nih.gov/articles/PMC10832142) |
| Healthy range | [NICE NG246](https://www.nice.org.uk/guidance/NG246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity) |

Design choices without a single source behind them: set and pause lengths, starting dumbbell weights, the day-type multipliers, the two-thirds line, and which months count as hot in each country.

## Words
Quran text: Uthmani, compared between two published copies; meaning by Saheeh International. Some entries are part of a longer ayah. Hadith: Bukhari, Muslim and Tirmidhi, Arabic and English cut by script from [hadith-api](https://github.com/fawazahmed0/hadith-api). The English of Al-Mutanabbi is our own.

## Files
`engine.js` all the reasoning · `data.js` exercises, countries, food · `foods.js` and `foodlog.js` foods and typed entries · `radio.js` radio · `coach.js` jokes and levels · `figure.js` the coach in 3D (WebGL, no library) · `parts.js` its parts, made in Blender by `tools/parts.py` · `heat.js` effort and its colours · `prayer.js` prayer times · `cities.js` towns (GeoNames, CC BY 4.0) · `words.js` daily words · `lang.js` and `ar.js` Arabic · `app.js` screens and player · `sw.js` offline use. Bump the version in `sw.js` when files are added.

Rebuild the parts: `blender -b --factory-startup -P tools/parts.py -- parts.js`.

Tests: `node --test "tests/*.test.mjs"`. Fonts: Lexend, Readex Pro and Amiri Quran (SIL Open Font License).
