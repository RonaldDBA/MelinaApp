# Curriculum

## Basis

- *Programme de formation de l'école québécoise* (PFEQ), first cycle of primary school.
- *Progression des apprentissages* (PDA) for French and math.
- French is treated as **langue d'enseignement**. The materials from Melina's school confirm this: the assessment "Le temps des pommes" is labelled *Français, langue d'enseignement, 2e année*.
- ⚠️ Québec's **new French program** will be mandatory from **2027-2028**. The date was postponed by a year, and the program has been in trial since 2025-26. The French skills must be revised when it comes into force.

> **This catalogue is preliminary.** It is not a complete or certified coverage of the curriculum. All skills have status `to-validate` and must be checked against the official PDA and with the teacher.

## Skills in the initial catalogue (11)

| Id | Subject | Observable description | Levels | Prereq. | Inspired by |
|---|---|---|---|---|---|
| `math.place-value` | Math | Writes the number from tens and ones (and hundreds) and identifies the value of each digit | 1: up to 59 with drawn material · 2: up to 99, written decomposition · 3: up to 999 · 4: role of each digit in 3 digits · 5: exchanges (13 tens = 1 hundred and 3 tens), tens in total | — | La récolte de citrouilles |
| `math.grouping-tens` | Math | How many groups of 10 are needed, including the incomplete group | 1: multiples of 10 · 2: non-multiples · 3: two days added together · 4: from 101 to 399 · 5: boxes and trucks (game: fruits missing in the last box) | place-value | La récolte de citrouilles |
| `math.add-sub` | Math | Addition and subtraction | 1: up to 20 · 2: up to 99 without regrouping · 3: with regrouping · 4: 3 digits ± 2 digits · 5: 3 digits ± 3 digits (game: jumps of hundreds and tens) | — | — |
| `math.sequences` | Math | Completes sequences | 1: by 1 or 2 · 2: by 5 or 10 · 3: descending or by 3 · 4: by 3, 4 or 25, passing 100 · 5: by 20, 50 or 100 up to 999 | — | — |
| `math.counting` | Math | Fills in the missing numbers when counting by 1, forwards and backwards, up to 100, across the change of ten and on the hundred grid | 1: path up to 20 · 2: any start up to 100, forwards or backwards, always across a change of ten · 3: hidden piece of the hundred grid (+1/−1 along the row, +10/−10 down the column; on paper: by 10) · 4: by 1 across the hundred · 5: by 10 across the hundred | — | Observed difficulty: accuracy when counting large collections |
| `math.representations` | Math | Recognizes the same number in different representations | 1: dots ↔ digit (1 to 9) · 2: sum ↔ result (sums and differences up to 20, across the ten) · 3: tens and ones (rods and cubes) ↔ number up to 99 · 4: 2-digit sum ↔ result · 5: 3 digits ↔ expanded form (300 + 40 + 7) | — | — |
| `fr.comprehension` | French | Finds explicit information in a short text | 1–3: original texts of 4 to 5 sentences · 4: 7 sentences, «pourquoi/comment» · 5: 8 sentences with beginning, middle and end | — | Le temps des pommes (format) |
| `fr.plural` | French | Writes the plural of nouns | 1: -s · 2: le/la→les, -x (-au, -eau, -eu) · 3: s, x, z do not change · 4: -ou and the 7 exceptions; bleu, pneu · 5: the whole noun group (aligned with the school aide-mémoire; -al → -aux was removed) | — | — |
| `fr.spelling` | French | Writes familiar words with accents and sound spellings | 1: 1–2 missing letters · 2: ai/eau/oi/eu/eil · 3: only the 1st letter | — | Jour 1 worksheet |
| `en.commands` | English | Hears a command in English and does it by tapping the objects in order | 1: «Touch the cat» · 2: «Touch the red book» (colour before noun) · 3: «Touch the duck, then the frog» · 4: «Put the green apple in the basket» · 5: two coloured objects in order, among 6 · 6: «Put … in the box, then touch …» (3 steps) | — | Report `reports/English learning games for kids.md` |
| `en.listen-words` | English | Hears an English word, a short sentence or a riddle and taps the matching picture (listening only, no reading) | 1: word alone, 3 pictures of different themes · 2: word alone, 3 pictures of the same theme · 3: word in a short sentence, 4 pictures · 4: 4 pictures with a sound-alike (ship/sheep, three/tree, thirteen/thirty) · 5: 6 pictures with sound-alikes · 6: original riddle that never says the word, 6 pictures | — | Report `reports/English learning games for kids.md` |

The full definitions, with curriculum reference and review status, are in `content/*/skills.json`.

## English (since 18/11/2026)

Based on the research report `reports/English learning games for kids.md` (notes in `research_notes/English learning games for kids/`).
Québec's Cycle One ESL program (2006) is oral only: listening is the «cornerstone» and there are no reading or writing
expectations. So the first English game is **listening only**: nothing is written in English before the answer.

- **Content:** `content/english/words.json`, 182 original words in Canadian spelling, each with a French gloss, a picture
  (system emoji or a numeral), a theme and a level (1 to 5; 2 extra «th» words at level 6), plus 25 sound-alike pairs and
  92 original riddles. Themes follow the Cycle Two inventory: colours, numbers, animals, the classroom, the garden, people,
  the body, food, clothes, toys, weather, actions, the house, school, feelings, transport, the town, the sky and holidays,
  wild animals of Canada.
- **Skill** `en.listen-words` (`content/english/skills.json`), screen only: `hasPaper()` keeps it out of the paper
  activities.
- **Game** «Le potager qui écoute» (`game.listen-garden`, 5 rounds): Lila gives the instruction in French, then the English
  voice says the word (`speakEnglish`). The big speaker replays it, slower from the second replay. After a mistake the
  wrong picture leaves and the word comes back slower (prompt before the answer).
- **Wrong pictures are hypotheses:** a sound-alike tests a sound contrast (`en-th`, `en-voyelle`, `en-teen-ty`, `en-rime`);
  a picture of the same theme tests meaning. Tags per round: theme, the word itself (`en-mot-…`), the contrast, the kind of
  listening (`en-phrase`, `en-devinette`), cognates and false friends (crayon, library). The learner model learns
  which words and contrasts she misses, and reinforcement rounds bring them back.
- **Guessing floor:** a correct tap among 3 pictures may be luck. The model counts it as weaker evidence (3PL-style), so a
  word is not «known» from a lucky tap; an error weighs as before.
- **Game** «La jardinière dit» (`game.garden-says`, 5 rounds, since 18/11/2026, stage 2): she hears a command and does it
  by tapping, in order (each tap shows its number; tapping the last one again takes it back). The objects are coloured
  emoji that really exist in each colour (hearts, books, circles, squares, apples) plus a basket and a box. Predicted
  mistakes have their own message and tag: right object in another colour (`en-couleur`), right colour on another
  object (`en-nom`), right steps in the wrong order (`en-ordre`), wrong container (`en-contenant`).
- **Words come back on a ladder of days** (stage 2, `packages/adaptive-engine/src/words.ts`): each word climbs
  1 → 3 → 7 → 14 → 30 days, one step per day at most, with a first-try success; a miss goes down one step and makes it due
  now. About 4 rounds in 10 of «Le potager qui écoute» bring back a due word of the level (the most overdue first). For
  the English games, only the last 3 rounds of the same day are avoided (before: the last 8, which also blocked
  yesterday's words).
- **English in the parents' report:** words heard and known (first-try successes on 2 different days), words still known
  7 days or more later (the honest measure), sound confusions (heard «three», chose «tree»), command mistakes by kind,
  words to review, and «can-do» lines inspired by the CEFR for 7–10 year olds (the app's indicators, not a certification).
- **Not yet (later stages of the report):** modality unlock (heard → read → spelled); adult-checked recorded audio for
  the minimal pairs (today: the browser's English voice); «Paires de sons», sentences, stories; reading and spelling behind
  a parents' switch.

## «Comment calculer» after a math mistake (18/11/2026)

`packages/curriculum/src/worked.ts` builds a worked explanation for the math exercises, with the 2e année strategies:
- jumps on the number line by hundreds, tens, then units, completing the ten when the units cross it (8 + 5 → 8 + 2 = 10,
  then 10 + 3);
- the gap between neighbours for sequences;
- counting full crates by tens for place value;
- «after 39 comes 40» on the number path;
- what number each domino end shows;
- for word problems, first whether it is an addition or a subtraction.

After the 2nd mistake, Lila says the plan (and, for calculations, the first step) — never the final answer. After the
round (a mistake or a success with help), the result panel shows «🧮 Comment calculer» with all the steps.

## On-screen mini-games

| Game | Skills | Levels |
|---|---|---|
| Les caisses de pommes (`game.apple-crates`) | `math.place-value`, `math.grouping-tens` | 1: 11 to 29 loose fruits (or 20/30 to count boxes) · 2: 1 to 3 boxes already full + loose fruits · 3: 4 to 7 boxes already full + loose fruits (up to 97) |

| Le chemin des nombres (`game.number-path`) | `math.counting` | 1: 10 stones, by 1 up to 20, 3 empty · 2: 10 stones starting from any number up to 100, forwards or backwards, 3 or 4 empty, always one at the change of ten · 3: an 8-square path on a 4×5 piece of the hundred grid, only the path shows, 3 or 4 empty, always one after a vertical step |

It was the first game because it tackles the difficulty seen in the test "La récolte de citrouilles": counting a large collection accurately, organizing it into groups of 10.

| Les mots cachés (`game.hidden-words`) | `fr.spelling` | 1: 6×6 grid, 3 words, horizontal and vertical; check with 1 or 2 missing letters · 2: 8×8 grid, 4 words, horizontal and vertical; check with the difficult grapheme (ai, eau, oi, eil…) · 3: 10×10 grid, 5 words, also diagonal; check with more missing letters |

| Les dominos des nombres (`game.dominoes`) | `math.representations` | 1: dots ↔ digit · 2: sum ↔ result up to 20 · 3: tens and ones ↔ number up to 99. Always 4 tiles, only one with the same number, in a different representation from the end on the table |
| La course des lettres (`game.alphabet-race`) | `fr.alphabet-order` | 1–6: drive to the next letter after the shown letter; 2 lanes at level 1, then 3; 3 to 10 targets per round. Distractors come in fresh waves after a miss; three misses crash the car and restart that route. No speed score. |

The alphabet race has six original vector car models and six selectable paint colours. The special Benny & Co. car uses a simplified, original red/black/yellow rooster livery, based on publicly shown Quebec promotional vehicle wrapping; it is not a copied vehicle photo. Car preference is saved per local student profile.

**Les dominos des nombres**: one round is one match. The wrong tiles are chosen to reveal the mistake: neighbours (±1, ±2) at level 1, a result with one ten more or less and near-results at level 2, **tens/ones reversal** (47 ↔ 74) and one rod or cube more or less at level 3. Each one has its own message. The same skill has a paper exercise (`representations.number`: write the number from the dots, the sum or the rods and cubes).

**Les mots cachés**: finding the words **is not assessed** (it is exposure to the spelling; nothing goes to the server). At the end of the round, one of the found words comes back with missing letters, the word is **spoken** (as in a dictation, never written on the screen) and the child completes it by tapping a keyboard with the right letters and the ones that get confused (e/é/è/ê, a/à/â, c/ç, m/n, b/d…). Only this spelling is assessed on the server, as `fr.spelling`; a wrong accent is recognized («Presque! Regarde bien les accents»). **Known limitation:** the full word is in the round data (the grid needs it); the screen only hides it during the check.

**Words (since 17/11/2026): school list.** They come from `content/french/school-words.json`, which is the transcription of «Les mots à savoir écrire» from Melina's 2e année aide-mémoire: 7 themes, 31 weeks and about 300 forms that go into the grid. It is school material (© TC Média Livres), for home use only; do not redistribute.
- **Week:** in the parent area (Tableau de bord → « Mots de l’école »), the parents choose the week the class is at (setting `french.schoolWeek`, for example `"3.2"`). The game uses the words **up to** that week (review) and prefers the ones from **that very week** for the check and for the grid. With no choice, it uses the whole list.
- **What goes into the grid** (`gridForms` in `packages/curriculum/src/schoolwords.ts`): «fâché / fâchée» becomes two forms and «(2e)» is removed. Entries with a space, hyphen or apostrophe (à côté de, grand-maman, aujourd’hui, parce que), those with **œ** (cœur, sœur, vœu; the keyboard has no œ and children usually write «oe») and those with fewer than 3 letters (y, ni, si…) stay only in the list. For conjugations (aller, faire, dire), only the conjugated verb goes in (vais, allons, font…).
- **Five levels (since 17/11/2026):**

  | Level | Grid | Words | Check |
  |---|---|---|---|
  | 1 | 6×6 | 3 | 1 or 2 letters of the difficult sound |
  | 2 | 8×8 | 4 | the whole difficult sound |
  | 3 | 10×10, with diagonal | 5 | all the difficult parts: sounds, accents, silent final letter, double consonant |
  | 4 | 11×11 | 6 | only the 1st letter remains |
  | 5 | 12×12 | 7 | dictation: no letter visible |

- **Word difficulty** (`levelOf`, from 1 to 5): 1 + one point for each of these:
  - 7 letters or more;
  - accent or cedilla;
  - sound written with more than one letter (eau, ai, ou, an, ch…);
  - silent final letter;
  - double consonant.

  The game prefers words close to its own level. At level 5 out come «printemps», «princesse», «traîneau», «deuxième». With a week chosen, only words up to that week go in: in a week at the start of the year, the difficulty comes more from the grid and the check than from the word.
- **Less repetition:** the words from the last 8 rounds go to the back of the queue.
- **Grid rules:** two words where one is inside the other (tout and toute) never go in together. Each word appears only once in **any** direction, including the diagonal at levels 1 and 2, where the diagonal does not count.
- `content/french/words.json` (18 original words with emoji and blanks) is still used by the paper exercise `spelling.complete-word`.

**Le chemin des nombres** tackles the same difficulty from the side of the number sequence: whoever loses count in a large collection usually stumbles on the change of ten (39 → 40, 40 → 39) and on counting backwards. The answer is evaluated on the server as a sequence; on a mistake, the server says **which stones are right** (without revealing the value of the others), they become locked and the child corrects only the wrong ones. Typical mistakes recognized: a path that goes backwards read as if it went forwards; on the grid, going down a row counted as +1 instead of +10. The same skill has a paper exercise (`counting.path`).

## Exercises

- They are generated by versioned templates (`packages/curriculum/src/generators.ts`) with a deterministic seed. That is why there is real variation: each level produces dozens of different questions.
- The assigned exercise is **frozen** in `assignments.snapshot_json`, with id, version, question, answer, explanation and common mistakes. Future changes to the catalogue do not alter the history.
- All reading texts and exercises are **original**. Nothing was copied from Melina's books or tests (see `docs/references.md`). The only exception is the school word list (`content/french/school-words.json`): the parents transcribed it for home use, and it must not be redistributed.

## Français and English, 2e année du Québec

The French workshops use the topics recorded from the school's aide-mémoire and original exercises checked against the [Québec French progression](https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/primaire/progressions-apprentissages/PFEQ-progression-apprentissages-francais-langue-enseignement-primaire.pdf). This crosswalk covers the topics documented in the project. A complete scan of the French book and the class's English materials are still pending.

| School topic | Activity |
|---|---|
| Words of the week | **Les mots cachés**, **La pêche aux mots** (nouns and noun groups), and paper spelling when the current week has illustrated entries |
| Plural in -s, -au/-eau/-eu, -ou, final s/x/z, and noun-group agreement | **La pêche aux mots**, levels 1–5 for the second year |
| Determiners, gender, number, feminine forms including *favorite*, *longue* and *blanche* | **Les mots qui s’accordent** |
| Frequent present forms of *aimer*, *aller*, *avoir*, *dire*, *être*, *faire*, pronouns and finding the verb between *ne* and *pas* | **Les verbes d’aujourd’hui** |
| Soft and hard g and c, cedilla, s/ss, accents, diaeresis, hyphen and apostrophe | **Les sons et leurs lettres** |
| Word families, silent final letters, common and proper nouns | **Les familles de mots** |
| Sentence order, negation, initial capital and full stop | **Les phrases en ordre** |
| Beginning, middle and end, rereading a passage and choosing a title | **Le fil de l’histoire** and **L’histoire mystère** share the same skill history for story structure |

The six French workshops also generate numbered paper choices for free practice. The written choice is scored and the child can give their reasoning aloud. The two English workshops follow the [Québec first-cycle English as a second language program](https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/primaire/programmes/PFEQ-anglais-langue-seconde-1er-cycle-primaire.pdf). **Les petites histoires en anglais** checks understanding of original audio scenes. **À toi de parler anglais** lets the child listen to a short exchange and each reply, choose a reply, and practise saying it. The app grades the selected reply. Oral production remains practice.

## Ateliers de mathématique, 2e année du Québec

The workshop uses original activities aligned with the topics in *1·2·3 avec Nougat, aide-mémoire, 2e édition*. Page numbers refer to the printed book. The PDFs and scans are reference material stored outside the application.

| Pages | Topics | Activities |
|---|---|---|
| 3, 23 | Understand the question, select useful information, show the reasoning, answer and check | **Résoudre un problème** and paper practice. Children can write or draw their reasoning. The app grades the answer selected or entered. |
| 4–9, 15–19, 22 | Number strips, number lines, counting in groups of 2, 5 and 10, parity, comparison, estimation, place value through 1,000 | **Explorer les nombres**, **Estimer et arrondir**, apple crates, the number path and dominoes |
| 9–15, 19–21, 24–25, 27–30 | Equivalent expressions, addition and subtraction, estimation, missing terms, exchanges up through three digits, calculator | **Comprendre les opérations**, **Estimer et arrondir**, **Vérifier à la calculatrice** and frog jumps |
| 17, 26, 31–32 | Object and number patterns, familiar fractions, repetitive groups and both meanings of division | **Les suites d’objets**, the number train, **Les parts égales** and **Multiplier et partager** |
| 33–35 | Zero, jumps and facts, complements of ten, tens, compensation with nine, doubles and near-doubles | **Calculer de tête** |
| 36–40 | Spatial vocabulary, lines and plane figures, solids and nets, faces of prisms and pyramids with different bases, position and movement on a map | **Les lignes et les figures**, **Les solides et leurs faces** and **Se déplacer sur un plan** |
| 41–46 | Length, dimensions, metres, decimetres, centimetres, time of day, temperature, calendars | **Longueurs et mesures**, **Lire l’heure**, **Lire un thermomètre** and **Se repérer dans le calendrier** |
| 47–49 | Counts, surveys, tables, bar charts, pictograms, likelihood and combinations | **Lire les tableaux et les graphiques** and **Prévoir et combiner** |

Each workshop topic has its own mastery history and a paper generator. The suggested activity uses the existing learner model to select practice or a review. The game can increase the level after independent successes, and records confirmed advancement on a later day. Workshop explanations use diagrams and step-by-step strategies inspired by the [IES elementary mathematics practice guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/26).

The home catalogue presents the workshops alongside the other games. It marks one suggested activity for eligible profiles. **Les caisses de pommes** includes hundreds and exchanges of ten crates as well as equal-group and sharing rounds. **Le train des nombres** includes fruit motifs and forward and backward sequences up to 1,000. **Saute-grenouille** adds a number line and mental-math rounds. The fruit motifs, sharing and mental-math rounds use the same skill history in their core game, the workshop and on paper.

## Explore ton quartier, Univers social

One game in the home catalogue starts with the configured primary school year. The [Québec learning progression for Univers social](https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/primaire/progressions-apprentissages/PFEQ-progression-apprentissages-univers-social-primaire.pdf) marks many outcomes for supported learning in the first year of each cycle and independent use by the end of the second. The chapters cover selected outcomes. Some topics recur within a cycle, with different tasks and expectations.

| Year | Game activities |
|---|---|
| 1 | With guidance, read a neighbourhood plan, follow routes, order seasonal events and identify roles in small groups. |
| 2 | Independently choose places by function, follow cardinal directions, and compare places and ways of living across time. |
| 3 | With guidance, read evidence about Iroquoian societies around 1500, the St. Lawrence, housing and activities. Start comparing societies and placing events in time. |
| 4 | Independently compare Iroquoian, Algonquian and Inca societies around 1500, New France around 1645 and 1745, and New France and Anglo-American colonies. |
| 5 | With guidance, explore Canada around 1820 and Québec around 1905, then read introductory evidence of changes in Québec through about 1980. |
| 6 | Independently compare economic activities in the Prairies and Québec, changes in Québec between 1905 and 1980, and selected evidence about Inuit and Mi’kmaq communities. |

Three consecutive completed rounds with mistakes reduce task difficulty. Three such rounds at level 1 move to the previous year, up to a floor of year 1. Two consecutive first-try successes in review move back up one year. The review is labelled, resumes when the learner returns, and awards mastery to the year practised. The enrolled year stays fixed.

The geography rounds add comparisons of familiar and unfamiliar landscapes and weather patterns in year 2, followed by regional climate and landform comparisons. At in-game difficulty 2 and above, years 3–4 locate selected countries and the Pacific, Atlantic and Arctic oceans. Years 5–6 add more countries and the Indian and Southern oceans. Country missions use present-day locations and extend the map-reading skills in the programme. Volcano missions in years 5–6 are enrichment activities on natural phenomena, based on the [Québec science progression](https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/primaire/progressions-apprentissages/PFEQ-progression-apprentissages-science-technologie-primaire.pdf) and the [USGS volcano guide](https://www.usgs.gov/faqs/how-do-volcanoes-erupt).

The offline world map uses public-domain Natural Earth data for [land](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) and [national boundaries](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-boundary-lines/). The oceans around Canada follow [Discover Canada](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/publications-manuals/discover-canada/read-online/canadas-regions.html), and the world missions use the five names described by [NOAA](https://oceanservice.noaa.gov/facts/howmanyoceans.html).

The neighbourhood is fictitious. Historical dossiers are original educational summaries. Additional date checks include the [siege of Louisbourg](https://parcs.canada.ca/lhn-nhs/ns/louisbourg/decouvrir-discover/histoire-history), the [St. Lawrence Seaway](https://tc.canada.ca/fr/services-generaux/consultations/examen-voie-maritime-saint-laurent) and [Québec agricultural land protection](https://cdn-contenu.quebec.ca/cdn-contenu/adm/min/agriculture-pecheries-alimentation/consultation-publique/RA_mandat-LPTAA-mecanismes-juridiques-innovants_MAPAQ.pdf).

## Reasoning, coding and motor games (08/12/2026)

Research basis: `reports/Reasoning games engagement and cycle 2.md`. Ten games, each with **8 levels**, so a child who is
able keeps climbing past the usual age; seven of them (`firstGamesPlay`) are also on the little ones' home from 3 years old.

| Game | Skill | What changes from level 1 to 8 |
|---|---|---|
| Les colliers du jardin (`game.logic-patterns`) | `logic.patterns` | AB necklace, 2 choices → three rules at once (shape ABC, colour AB, a growing number) |
| L’intrus du potager (`game.logic-sorting`) | `logic.classify` | odd one out by colour → rules with «pas» and «ou» («ni rouge ni rond») |
| Le carré qui manque (`game.logic-matrix`) | `logic.matrices` | 2×2 square, each row repeats → 3×3 square, shape and colour once per row and column |
| Les formes qui tournent (`game.logic-rotate`) | `logic.spatial` | same shape turned, among different shapes → 6-square piece, four turned choices, three of them mirrored |
| Le détective du jardin (`game.logic-detective`) | `logic.deduction` | «Qui est-ce?» with 3 pictures and one clue → four animals in a line, three order clues, one with «pas» |
| La coccinelle programmée (`game.logic-coding`) | `logic.coding` | 4-square row → a staircase: repeat a group of arrows (level 6: fix a buggy program) |
| Stop ou go! (`game.motor-stop-go`) | `motor.stop-go` | tap every jumping frog → the rule changes with each picture |
| Le sentier de l’escargot (`game.motor-trace`) | `motor.tracing` | wide straight line → a figure eight on a narrow path (width 60 → 22 px) |
| Les graines à planter (`game.motor-drag`) | `motor.drag` | one seed, one big pot → six seeds, small swinging pots |
| Le tambour de la grenouille (`game.motor-rhythm`) | `motor.rhythm` | 4 slow beats with the frog → a syncopated rhythm to continue alone |

- Generators: `packages/curriculum/src/logic.ts` and `play.ts`; definitions in `reasoning-games.ts`. Every round has exactly one
  right answer (unit tests in `logic.test.ts` and `play.test.ts`); the motor games are graded on the server from the taps
  (`gradePlay`) from the taps' order and timing; long answers are stored only as `play-score:x.xx`, and **the report
  never shows a reaction time or a speed ranking** (only levels mastered).
- Start level: `playStartLevel(grade)` (préscolaire or unknown → 1, 2e année → 3); the usual staircase then moves the child.
- The report compares these skills with **approximate age bands** (`logicAgeBands`), always followed by «Repère approximatif.»
  They are practice games: no IQ, «brain training» or transfer claim (research notes, §1).
- «Pause-mouvement» (home, beside «Jeux»): three movement cards away from the screen, no points, nothing sent to the server.

### Puzzle and seek-and-find (09/12/2026, guardian's request)

Two more games of the same family (`play-find.ts`), with **10 levels** each so one game serves a 3-year-old and a
10-year-old. Both are on the little ones' home too (`firstGamesPlay`). No clock in either.

| Game | Skill | Level 1 → 10 |
|---|---|---|
| Le casse-tête du jardin (`game.logic-puzzle`) | `logic.puzzle` | 2 big pieces, the picture pale in the frame → 4, 6, 9, 12, 16 pieces with the picture; 20 and 24 with only the pieces' outlines; 30 and 48 with an empty frame |
| Cherche et trouve (`game.logic-seek`) | `logic.seek` | Lila among 5 big animals → 2 to find among 12, 3 among 26; from level 6 hedgehogs that look like Lila and animals partly hidden behind others; 5 to find among 110 small animals |

- **Puzzle:** 10 original clay pictures (orchard, sugar shack, lake, autumn path, vegetable garden, skating rink, beach,
  farm, sea, campsite), a different one each round before any repeats. Real jigsaw knobs (random per edge). A piece snaps
  only into its own cell; dropped elsewhere it stays where it was put. The server counts the drops onto a wrong cell:
  the round is right when the picture is complete and the wrong drops are at most about twice the pieces
  (score = pieces ÷ (pieces + wrong drops) ≥ 0.34).
- **Seek-and-find:** an original game in the genre of crowd picture books (no character, art or layout of an existing
  book). Lila, the app's own hedgehog, is always the first to find; the others are animals of *Les amis du jardin*
  (vocabulary the little ones already know), shown with their picture and name in the «À trouver» list, so a
  non-reader can play. Three places (lawn, beach, snowy park). The ones to find stay at least two-thirds visible.
  A tap counts on the animal drawn on top at that point (transparent corners let the tap through). Right when everyone is
  found and the wrong taps are at most about twice the number to find.
- Age bands per level (`puzzleAges`, `seekAges`) are rough estimates, shown in the report as «Repère approximatif.» and
  to be tuned on the children's own play.

## The little ones after the daycare's portrait (09/12/2026, guardian's request)

The daycare's development portrait of the 3-year-old (read in the session, not stored in the repository) named his
strengths and his next steps. Each next step got the app change it can honestly support, and a note for what a screen
cannot teach:

| Portrait | In the app |
|---|---|
| Stays about 5 minutes at an activity; next step 10 to 15 minutes, with a visual timer at the daycare | **Visual timer**: a sun in the corner empties while the child plays (`FocusTimer.tsx`). 5 minutes by default on the first games, then 8, 10, 12, 15 or 20 chosen by the parents (`prefs.focus`, in the parents' area and in the family's child form). When it is empty: a gentle card and a spoken sentence suggest the movement break. It never locks the game. |
| Holding back a gesture when asked; the educator uses pictograms to recall the rules | **Pictograms** before the instructions of a player who does not read yet (`pictograms.ts`): listen 👂, look 👀, touch 👆, wait ✋, chosen from the instruction's verbs («Touche les grenouilles. Ne touche pas les fleurs!» → touch, wait). **«Stop ou go!»** comes first on the little ones' home. |
| Vocabulary and pronunciation of some sounds; the educator rephrases and stresses the harder sounds | **Syllables**: after a right answer in the animals, shapes and sounds games, the voice says the word slowly by syllables, then whole («é… lé… phant… l’éléphant!»), and the syllables pop in under the picture. Spoken syllables are written by hand (`syllables.ts`, every word covered by a test). No microphone, nothing recorded. |
| Often the first to notice when something is different (a strength) | **New game «Qu’est-ce qui a changé?»** (below). |
| Next step: the tripod pencil grip | Not something a touch screen teaches: **«À la maison» cards** in the parents' area (short crayons, modelling clay, kitchen tongs, stickers) and in the family's progress report, for children of 5 or younger. The cards also cover attention, waiting, words and noticing changes. |

### «Qu’est-ce qui a changé?» (`game.logic-change`, skill `logic.change`)

Look at a few friends (animals of *Les amis du jardin* on the lawn, beach or snowy park), press «Prêt!», Lila covers
her eyes and a curtain closes; when it opens one thing has changed. 10 levels:

| Level | Friends | Possible changes |
|---|---|---|
| 1 | 3, big | one friend becomes another animal |
| 2 | 4 | + a new friend arrives |
| 3 | 4 | a friend arrives, or one leaves («Qui est parti?»: choose among 3 pictures, one of them still in the picture) |
| 4–5 | 5–6 | becomes another, arrives, leaves |
| 6–7 | 7–8 | + two friends trade places (touch either); 4 pictures to choose who left |
| 8–10 | 9, 11, 13 (smaller) | + a friend only turns around |

No clock: the child decides when the looking is over. Right when the change is found with at most two taps elsewhere
(score = 1 ÷ (1 + wrong taps) ≥ 0.3), but only a find **without a wrong tap** counts as a first try: after a wrong
tap the round is right *with help* (2 stars), so it does not climb the level nor start the level-up dance (seen by the
guardian on 09/12/2026: tapping every friend in turn climbed to level 2 with the dance). The same rule now holds for
the other tap games that send all their taps in one answer (`PlayGrade.clean`): Cherche et trouve and the puzzle
allow one stray tap or misplaced piece per four to find before the round counts as helped. Friends never overlap, and Lila is never one of them (she is the one who closes her
eyes). The voice first says to look; the question comes only once the curtain opens. Age bands per level are the same
rough estimates as the puzzle's.

## First games: changes after the audit (08/12/2026)

- No prompt comes back in a 3-round session when a level has 3 or more answers (the last two are avoided; before, about half
  of the sessions went A-B-A). Test: `games2.test.ts` «never ask the same thing twice».
- *Les petits paniers* level 3: up to **4** apples (it was the same as level 2). *Où est Lila?* level 2: **3** places to tell
  apart, «derrière» only as a wrong choice (level 3 asks it).
- «le bateau **moyen**», «l’ourson moyen»: `sizedToy()` puts «moyen» after the noun.
- No «Niveau N!» after a round a parent chose below the practice level (`practiceBefore` from the server).
- Icons on «Écouter le signal», «Donner le panier» and «Couper le son»; hiding spots and paint pots are now at least 64 px.
- Not changed: the first games still stop at level 3; the 8-level reasoning games above are what lets a 3–5 year old go on.
- **Exception, 09/12/2026 (guardian's choice):** *Les amis du jardin* has a **level 4** with 12 more animals (40 in all):
  l’ours, le loup, le chevreuil, le suisse, le huard, la bernache, le harfang, le béluga, le phoque, l’éléphant, la girafe,
  le lion. Levels 1–3 did not change, so a level already earned stays the same. The names are said by the local voice
  (no recording needed). Pictures: `preschool-animals-world.webp`.
- *Les formes du jardin* (09/12/2026, guardian's request): some rounds now ask for a shape **by its name**
  («Touche le carré.», «Touche l’ovale.»), with no model to copy: matching a model alone never taught the words. Share of
  these rounds: 1/3 at level 1, 1/2 at level 2, 2/3 at level 3 (`shapeNamingShare`). After a wrong try the model appears
  and the hint describes the shape («Le carré a quatre côtés pareils et quatre coins.»); the praise still says the name
  and an everyday example. Same shapes per level as before.

## Against guessing, and the older games checked again (08/12/2026)

Guardian, 08/12/2026: the games must not let a child advance by tapping everything until something works. What was
already there and what changed:

- **Already there:** a retry or a wrong answer never counts as «first try»; the session level goes down after one;
  the official level needs a second day; answers must be one of the options shown (checked on the server).
- **Longer runs when there are few choices** (`climbAfter`, `choicesFor`, `roundChoices`): 5 first-try successes in a
  row with 2 pictures, 4 with 3, 3 otherwise, both for today's level and for the official one; on the other day, 3, 2 or 1
  successes in a row confirm it. A simulated child tapping at random almost never reaches level 3 (under 2 %).
- **A lucky tap weighs less** in every game with a few choices (it was only the English picture game and 1-step orders).
- **La course des lettres:** a wrong lane at levels 1–2 is no longer «first try»; levels 1–2 start on different letters
  (always after A before, so every round was the same).
- **Les paires du jardin:** the mistake budget is now «pairs − 1». A child who remembers what she saw always fits;
  random flips rarely do from 4 pairs. The old budget (pairs ÷ 2) let a perfect memory fail 4 times in 10 at 5 pairs.
- **L’histoire mystère:** each of the 50 questions has its own wrong answers of the same kind (a day for «Quel jour», a
  person for «Qui»). Before, the wrong answers were answers to other questions, so their type gave the right one away.
- **La pêche aux mots** level 4 in 2e année had one word all year («un bisou»): the general -ou / -eu list now fills in.
- **Les caisses de pommes** level 1: 10 to 50 fruits (it was 20 or 30 only). **Le saut de la grenouille** level 2 is
  really «sans regroupement» now. **Le train des nombres** levels 4–5 in 2e année: the steps the level text promises
  (3, 4, 25 / 20, 50, 100) plus the school's 2, 5 and 10; the text says so.
- **English while the sound is off:** the picture cards and objects wait (before, she could tap without hearing).
- **English workshops:** the 5 stages written on each level («Objets familiers», «Actions et lieux», «Détails dans un
  récit», «Ordre des actions», «Réécouter pour vérifier»; «Saluer et se présenter»… «Révision») are now real: each level
  draws from its own stage and reviews the one before. 23 scenes and 18 dialogues (12 and 12 before), all original.
- **Little ones:** a picture on every grown-up button (listen, start/stop the dance, free dance, play with Lila or a
  parent, free painting, try again) and 64 px targets.
- **English levels stay open (guardian's decision, 09/12/2026):** levels 3–6 of *Le potager qui écoute* and *La
  jardinière dit* stay open from 1re année, as a challenge beyond school. Cycle One ESL is oral and the research note
  aligns only levels 1–2 with school, but the guardian wants English to go further. The child still climbs only by
  first-try successes (see «Against guessing» above), and the parents' report shows the level she reached.

## 2e cycle workshops: 3e and 4e année (08/12/2026)

Six workshops follow the *Progression des apprentissages* of the 2e cycle. They are **open from 2e année** (shown as «défi
3e–4e année»), so a child who is ready can go on; `cycleTwoLevels` in `school.ts` gives the school year of each level.

| Workshop | Levels (school year) |
|---|---|
| Les tables de multiplication | ×2, 5, 10 · ×3, 4 · ×6 to 9 (3e) · missing factor · 2-digit × 1-digit (4e) |
| Diviser | sharing · division facts ÷2, 5, 10 · ÷3 to 9 (3e) · with a remainder · 2-digit ÷ 1-digit (4e) |
| Les grands nombres | place value to 999 · to 9 999 (3e) · to 99 999 · comparing · rounding to the hundred or thousand (4e) |
| Les nombres décimaux | tenths · hundredths · comparing · money · adding (4e) |
| Les fractions équivalentes | reading · equivalent · same denominator (3e) · fraction of a set · same numerator (4e) |
| Les temps des verbes | présent / futur proche · passé composé · imparfait (3e) · futur simple · all five (4e) |

- Generators: `math-workshop/cycle2.ts` (French notation: «45 300», «2,75 $») and `language-workshop/tenses.ts` (regular -er
  verbs only, no «je» so the elision never gives the answer away; the prompt names the tense, because «Hier, il jouait» or
  «Ce soir, il joue» are good French too and a time word alone would allow two answers).
- Report: a level above the child's year says «Au-delà de ce qui est travaillé en 2e année dans ce jeu» and names the year;
  in 3e or 4e année the year's own levels are «Au niveau attendu» or «À consolider».
- The 2e année language workshops stay open in 3e and 4e année (review) and are hidden from 5e année.
- To validate with the school: the exact split of each topic between 3e and 4e année.

## Grading

| Type | Rule |
|---|---|
| Number | Compares the integer value. Ignores spaces. If there are several numbers, the last one counts, which allows traces of reasoning. |
| Sequence | List of numbers in order. |
| Word | Ignores capitals. **Accents count** in spelling and plural, and the mistake appears as "accent". Accepts "des bateaux" as well as "bateaux". |
| Short answer | Expected keywords, without accents and without punctuation, accepting plural and feminine. **Never requires an exact text match.** |

Common mistakes identified: tens/ones reversal, forgotten zero, forgotten incomplete group, forgotten carry or borrow, forgotten plural mark, plural in -x/-aux, accent.

## Known limitations

- **Content banks at the top level** (audit of 09/12/2026, 400 rounds per game at its last level). Most math, logic and
  motor games make new rounds without end. The banks that repeated were enlarged the same day (different rounds at the
  top level, before → after): *L’histoire mystère* 8 → 20 (6 texts per level instead of 2: 24 new texts), *La pêche aux
  mots* 12 → 26 (61 → 121 words over the 6 levels), shapes 16 → 28 and solids 21 → 42 (text riddles: everyday objects,
  properties, counting faces, edges and vertices), spelling 17 → 45, English reply 18 → 50, English story 23 → 63,
  vocabulary 26 → 75, agreement 36 → 107, French stories 40 → 118. The new French and English items are original and
  were reviewed by Claude only: they still need a parent's or teacher's eye («à valider»).
- The number ranges follow the 1er cycle expectation (< 1000) and must be **validated against the PDA and with the school**.
- The short answer uses keywords. Opinion answers ("Pourquoi?") are not included yet and would need a rubric with human review.
- There is no audio dictation, sentence production, or geometry, measurement, time, money and charts yet (see `docs/roadmap.md`).
