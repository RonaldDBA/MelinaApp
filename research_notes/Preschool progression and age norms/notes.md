# Preschool progression, level ladders, scoring and age norms (ages 3 to 6)

Research notes for the "Les petits" mode used by a 3-year-old boy. They build on
`reports/Toddler learning mode design.md` and `research_notes/Toddler learning mode design/`, and do not repeat what
those already establish: receptive "hear and point" first, 2 then 3 then 4 pictures, recorded voice, specific praise
without announced rewards, a three-step help ladder, short sessions and a resting-garden ending, no network calls.
These notes answer five new questions from the parent:

- (a) Games that keep pushing the child forward even if he is advanced, with the level reached showing it.
- (b) A score for each level.
- (c) An "IQ level compared with children of his age: average, below or above".
- (d) Coverage of the widest range of cognitive and motor areas.

The notes were written on 2026-12-08.

**Evidence labels** (same convention as the earlier notes):

- **[Strong]**: official norms, standardised-test manuals, meta-analyses or several converging studies.
- **[Moderate]**: single peer-reviewed studies, or official guidance without outcome data.
- **[Weak]**: secondary summaries, clinic handouts, or search-result summaries not checked against the full text.
- **(snippet)**: the claim comes from a search summary of the source, not from a full read.
- **[Inference]**: a design translation by the author of these notes.

**Games that exist today** (from `packages/curriculum/src/preschool*.ts` and `packages/shared/src/preschool-*.ts`).
Each has 3 rounds per session and levels 1 to 3.

| Game id | What the child does |
|---|---|
| `shapes` | Match the same shape |
| `baskets` | Basket with 0 to 3 apples |
| `animals` | Hear an animal name, tap the animal |
| `count-flowers` | Count 1 to 4 flowers |
| `match-butterflies` | Find the group with the same number, 1 to 4 |
| `colors` | Up to 6 colours on varied objects |
| `hide` | Positions: sur, sous, dans, devant, derrière |
| `stories` | Next step in a 3-step routine |
| `feelings` | Joy, sadness, surprise, anger |
| `sounds` | Everyday noises, 2 to 3 choices |
| `dance` | Move or freeze, fast and slow |
| `teamwork` | What the plant needs |
| `market` | Remember an order of 1 to 3 items |
| `sizes` | Big, small, then medium |

---

## 1. What typical 3-, 4- and 5-year-olds can do, and a level ladder per domain

### 1.1 How to read age anchors (important for the "level shows giftedness" request)

- **CDC/AAP (2022) checklists list floors, not averages.** Each item is something about **75%** of children already
  do at that age. A child who has the item is "typical", not "advanced". These checklists cannot express "above age".
  [Strong] — [ZERO TO THREE](https://www.zerotothree.org/resources/series/early-developmental-milestones);
  [AAFP editorial](https://www.aafp.org/pubs/afp/issues/2022/1000/editorial-cdc-developmental-milestone-checklist.html)
- **NRC (2009) gives learning targets, not norms.** The National Research Council's *Mathematics Learning in Early
  Childhood* gives "foundational and achievable" content per age. It says explicitly that children "may exceed the
  specified numbers", and that each level assumes the child had learning opportunities at the level below. So these
  anchors describe what a child *with good opportunities* can reach. They are not population norms. [Strong as
  expert consensus] — [NRC 2009, catalog](https://nap.nationalacademies.org/catalog/12519) (read in the full-text PDF
  copy at [math4all mirror](http://math4all.onmason.com/wp-content/blogs.dir/1543/files/2014/09/Math-learning-in-Early-Childhood.pdf),
  Boxes 5-2, 5-3, 5-7, 5-8, Table 6-1)
- **IES bands are wide age ranges.** The IES/REL "Teaching Math to Young Children" progressions draw each skill as a
  band. For example, "stable order up to 10" appears in some children at 2, "but the majority of children will
  demonstrate the skill before they turn 5". The IES notes also say learning "is often inconsistent": a skill
  present yesterday may be missing today. [Strong] —
  [IES counting progression](https://ies.ed.gov/ncee/rel/math-young-children/pdf/TMYC_Mod2_Meaningful_Counting_Developmental_Progression.pdf)
- **[Inference]** These facts give the level design its rule:
  - Anchor each level to the **age at which a skill is typically emerging or achievable** (NRC/IES/learning
    trajectories), not to the CDC 75% floors.
  - Treat any single level as **"this skill is now within reach"**, never as a percentile.
  - Day-to-day inconsistency is normal. Levels must be confirmed across days, not within one 3-round session (see §2).

### 1.2 Number sense (`baskets`, `count-flowers`, `match-butterflies`, part of `market`)

**Anchors**

- **Age 2–3, early (NRC Step 1).** Perceptual subitizing of 1, 2 or 3. Says the number words 1 to 6. Counts 1 to 3
  things accurately with one-to-one correspondence. [Strong] —
  [NRC 2009 Box 5-3](http://math4all.onmason.com/wp-content/blogs.dir/1543/files/2014/09/Math-learning-in-Early-Childhood.pdf)
- **Later age 2–3.** Can give the number for 1 to 5 things, with some conceptual subitizing of 4 and 5. Says 1 to 10.
  Counts 1 to 6 things accurately. Begins **cardinal counting**: the last word said tells how many. [Strong] — same
  source
- **Age 4 (NRC Step 2).** Sees 6 to 10 as "5 and some" (5-groups, fingers). Says 1 to 39. Counts 1 to 15 things in a
  row. Reads numerals 1 to 10. Counts out *n* things on request, the "cardinal-to-count shift", which needs fluent
  counting. Compares two numbers ≤ 5 by counting or matching. Adds and subtracts with totals ≤ 8 using objects or
  fingers. [Strong] — same source, Boxes 5-2 and 5-7
- **Age 5 (NRC Step 3).** Says 1 to 100. Counts about 25 things in a row with effort. Reads and writes 1 to 19, and
  sees 18 as 10 + 8. Compares numbers ≤ 10. Adds and subtracts with totals ≤ 10. [Strong] — same source
- **Errors are normal.** It is normal for 4-year-olds to make counting errors on sets of 15 or more, and for
  5-year-olds on sets of 25 or more. [Strong] — NRC 2009 Box 5-5 (same PDF)
- **CDC 5 years.** "Counts to 10" and "names some numbers between 1 and 5 when you point to them". [Strong] —
  [CDC 5 yr](https://www.cdc.gov/act-early/milestones/5-years.html)
- **Head Start ELOF.** Preschool indicators include instantly recognising, without counting, small quantities up to
  five, and beginning to understand that the last number counted gives the total. [Moderate] (snippet; the age
  column could not be verified because headstart.gov refused automated access) —
  [Head Start ELOF math](https://www.headstart.gov/school-readiness/article/math-preschool)
- **Counting principles.** Gelman and Gallistel's five principles are one-to-one, stable order, cardinal, abstraction
  and order irrelevance. Whether children grasp the principles before the procedure, or the reverse, is still
  debated. [Moderate] (snippet) —
  [Stanford pre-K summary](https://prek-math-te.stanford.edu/system/files/media/document/2017/The%20Principal%20Counting%20Principles.pdf)
- **Knower levels.** Measured with "Give-N", children go from one-knower to two-, three- and sometimes four-knower,
  then become cardinal-principle knowers. Subset-knowers can often *recite* to 10 while knowing the exact meaning of
  only 1 to 3 or 4. [Strong] (snippet) — [Le Corre & Carey 2007](https://pubmed.ncbi.nlm.nih.gov/17208214/);
  [knower-level review, PMC2836733](https://pmc.ncbi.nlm.nih.gov/articles/PMC2836733) — **uncertain:** a typical
  age of about 3½–4 for cardinal-principle knowers is commonly quoted, but no checked source confirmed it.
- **Hearing quantities.** Children can also count sets they hear (drum beats, claps). NRC recommends "Let me hear
  three claps" activities. [Moderate] — NRC 2009 p. 135 (same PDF)

**Recommended ladder.** "Number" can be one skill line across the existing three number games.

| Lvl | Task (receptive first) | Typical anchor |
|---|---|---|
| N1 | Tap the set of 1 vs 2 (or "un / beaucoup"); 2 choices | ~2½–3 |
| N2 | Subitize 1–3, 3 choices, dot sets in tidy layouts | ~3 |
| N3 | Count 1–5 objects in a row, one lights up per tap (1:1 correspondence) | ~3–3½ |
| N4 | "How many?": the cardinal answer after counting 1–5 (scored only from here) | ~3½–4 |
| N5 | Give-N: "Mets 4 pommes dans le panier" (cardinal-to-count) to 5, then to 10 | ~4 |
| N6 | Compare two sets ≤ 5 then ≤ 10 ("Où il y en a plus ?"); subitize 5-groups (5+1…5+5) | ~4–5 |
| N7 | Numerals 1–10: match numeral to set; numeral order (number track) | ~4½–5 |
| N8 | Add/take away with objects, totals ≤ 5 then ≤ 10 (story: 2 apples + 1 apple) | 4 (≤8) – 5 (≤10) |
| N9 | Teens as 10 + n; count on from a number; totals ≤ 18 | 5–6 (Grade 1 for count-on) |

N1–N3 already exist in some form. N4–N9 are the climb an advanced child needs.

### 1.3 Shape, space and geometry (`shapes`, `hide`)

- **Shape names.** Over 60% of 3-year-olds can name a circle, a square and a triangle (Fuson & Murray). By 5,
  85% name a circle, 78% a square and 80% a triangle; 44% name a rectangle. [Strong] — NRC 2009 ch. 3, p. 77
  ([PDF](http://math4all.onmason.com/wp-content/blogs.dir/1543/files/2014/09/Math-learning-in-Early-Childhood.pdf))
- **Pointing out shapes.** Over 90% of children aged 3;5 to 4;4 correctly point out a circle, and 82% a square
  (Clements et al. 1999). [Strong] — same source
- **Atypical shapes.** The main preschool change is learning to accept **atypical exemplars**: rotated, long and thin
  ("skinny"), or non-equilateral shapes. This depends on exposure to varied exemplars. [Strong] — same source,
  pp. 77–78
- **NRC Table 6-1, ages 2–3.** Recognise circles and squares, then triangles and rectangles. Use "up / down". Solve
  simple puzzles. [Strong] — same source
- **NRC Table 6-1, age 4.** Recognise shapes at many orientations and sizes, including half and quarter circles,
  rhombus, trapezoid and hexagon. Match shapes by sliding, flipping and turning them to superimpose. Use "beside,
  next to, between". Describe shapes by their number of sides and corners. Combine shapes with intent: for example,
  make a rhombus, trapezoid or hexagon from triangles, or copy a design on a grid. [Strong] — same source
- **NRC Table 6-1, age 5.** Adds octagons, parallelograms and convex/concave shapes, plus "frames of reference"
  language. [Strong] — same source
- **Spatial words.** Spatial language (in front of, behind, next to, between, over, under) is learned between 2 and
  4. [Strong] — same source, p. 77. Naître et grandir: at 4–5 the child follows instructions with complex spatial
  terms ("Go behind the chair"). [Moderate] —
  [Naître et grandir](https://naitreetgrandir.com/en/step/3-5-years/reading-language/language-development-in-preschoolers)
- **Mental rotation** appears from about 4½–5 on simple tasks. [Moderate] — NRC 2009 ch. 3, p. 64 (same PDF)

**Recommended ladder**

| Lvl | Task | Anchor |
|---|---|---|
| G1 | Same shape, prototypical, same size (exists) | ~2½–3 |
| G2 | Same shape, different size or colour (ignore the irrelevant feature) | ~3 |
| G3 | "Touche le triangle": name to shape, circle/square/triangle | ~3–3½ |
| G4 | Rotated and "skinny" exemplars; reject near-misses (open triangle, ellipse) | ~4 |
| G5 | Rectangle, half circle, hexagon, rhombus; count sides or corners | ~4–5 |
| G6 | Puzzles: drag 2–4 pieces into an outline; build a shape from 2 triangles | ~4–5 |
| G7 | Copy a pattern-block design on a grid; simple mental rotation | ~5–6 |

**Positions** (`hide`) already covers sur/sous → dans/devant → derrière. Extend it with à côté, entre, en haut / en bas,
and later left/right. Left/right is late; no checked source gives its age, so treat it as ≥5–6 and **uncertain**.

### 1.4 Measurement, size and seriation (`sizes`)

- **NRC Table 6-3, ages 2–3:** compare 2 objects directly. **Age 4:** order up to 6 objects by length ("seriate").
  **Age 5:** order any number of objects, even when the differences are small; first ruler-like measuring. [Strong]
  — NRC 2009 Table 6-3 (same PDF)

**Ladder**

| Lvl | Task | Anchor |
|---|---|---|
| S1 | Big vs small, very different (exists) | ~2½–3 |
| S2 | 3 objects with a medium one (exists) | ~3 |
| S3 | Tall/short, long/short, heavy/light (picture of a scale) as different words | ~3½–4 |
| S4 | Order 3, then 4–6 items by size | ~4 |
| S5 | Smaller differences; "Lequel est le 2e plus grand ?" | ~5 |
| S6 | Measure with units (how many blocks long) | ~5–6 |

### 1.5 Patterns (missing today)

- **Findings.** Over the preschool year, 4- and 5-year-olds improved substantially at *duplicating*, *extending* and
  *abstracting* repeating patterns, and succeeded at harder patterns than adults usually asked of them. Adults rarely
  asked for *abstraction* (remaking the pattern with other colours or shapes). [Moderate] —
  [Vanderbilt news on Rittle-Johnson et al. 2015](https://news.vanderbilt.edu/2015/03/18/common-core-math-should-include-pattern-abstraction/)
- **Construct map.** Levels run: duplicate (AABB) → extend (ABB) → abstract → identify the unit (the smallest
  repeating tower). [Moderate] (conference poster) —
  [Vanderbilt poster](https://cdn.vanderbilt.edu/vu-sub/wp-content/uploads/sites/280/2023/08/04181626/Patterns_CDS2015_pdf.pdf)

**Ladder**

| Lvl | Task | Anchor |
|---|---|---|
| P1 | Finish AB with 1 missing item (2 choices) | ~3–3½ |
| P2 | Extend AB by 2 | ~4 |
| P3 | AAB, ABB, ABC | ~4–5 |
| P4 | Abstract: make the same pattern with other objects or with sounds and claps | ~5 |
| P5 | Find the repeating unit; growing patterns | ~5–6 |

### 1.6 Classification and reasoning (partly in `teamwork`; odd-one-out is missing)

- **Sorting.** Naître et grandir recommends sorting objects into named categories at 3–5. [Moderate] —
  [Naître et grandir](https://naitreetgrandir.com/en/step/3-5-years/reading-language/language-development-in-preschoolers)
- **Function.** CDC 4 yr: answers "What is a coat for?" [Strong] —
  [CDC 4 yr](https://www.cdc.gov/act-early/milestones/4-years.html)
- **Switching rules.** Harvard's activities guide uses matching and sorting games made harder by switching the rule.
  [Moderate] —
  [Harvard activities guide](https://developingchild.harvard.edu/resources/handouts-tools/activities-guide-enhancing-and-practicing-executive-function-skills/)

**Ladder** ([Inference] built from those anchors)

| Lvl | Task | Anchor |
|---|---|---|
| C1 | Sort by one obvious feature (colour) into 2 bins | ~3 |
| C2 | Sort by category (animals / food) | ~3½ |
| C3 | Odd one out by category, spoken | ~4 |
| C4 | Function: "Lequel sert à boire ?" | ~4 |
| C5 | Two-attribute sorting (small *and* red); analogies of the type "bird : nest :: dog : ?" | ~5–6, **uncertain** |

### 1.7 Receptive vocabulary and listening (`animals`, `colors`, `sounds`, `market`)

- **Colours.** Pointing to one colour comes at 30 months; naming a few colours at 4 years (covered in the earlier
  report). [Strong] — [CDC 4 yr](https://www.cdc.gov/act-early/milestones/4-years.html)
- **Questions.** CDC 5 yr: answers simple questions about a story; keeps a conversation going for more than three
  exchanges. [Strong] — [CDC 5 yr](https://www.cdc.gov/act-early/milestones/5-years.html)
- **[Inference] Ladder.** Climbs from 2 → 3 → 4 pictures (exists), then:
  - category words (fruit, vehicle);
  - descriptive words (wet/dry, empty/full);
  - two-step instructions (« Touche le chien, puis la pomme »);
  - three-step instructions and negation (« Touche celui qui n'est pas rouge »).

  `market` already climbs from 1 to 3 items. It doubles as a verbal working-memory line (§1.10).

### 1.8 Phonological awareness and letters (missing today, except listening)

- **First signs at 3–4.** Rhyme awareness first appears around 3–4 years. Phonological sensitivity grows and becomes
  more stable between 2 and 5. It behaves like a single ability in preschool, with no strict stage order. [Moderate]
  (snippet) — [ASHA CICSD](https://pubs.asha.org/doi/pdf/10.1044/cicsd_30_S_41);
  [Lonigan et al. 1998, J. Educ. Psychol.](https://acnpsearch.tweb-dev.unibo.it/singlejournalindex/55831225)
- **Easier before harder.** Children detect similar vs. different sounds before they manipulate sounds, and blend
  before they segment (Anthony et al. 2003). [Moderate] (snippet) —
  [Springer citing paper](https://link.springer.com/doi/10.1007/s11145-017-9738-0)
- **CDC 5 yr.** "Uses or recognizes simple rhymes (bat-cat)"; "Names some letters when you point to them"; "Writes
  some letters in her name". [Strong] — [CDC 5 yr](https://www.cdc.gov/act-early/milestones/5-years.html)
- **French sources.** Rhyme is intuitive but not conscious at 3–4. Syllable identification and segmentation appear
  at 4–5. Phoneme awareness starts around 5 and stays hard until about 7. Suggested teaching order: syllable → rhyme
  → onset/rime → phoneme. [Weak–Moderate] (French teacher-training documents; snippet) —
  [Académie de Grenoble atelier](https://maternelle-38.web.ac-grenoble.fr/sites/default/files/Media/document/Atelier%202%20-%20Conscience%20phonologique%20unit%C3%A9s%20sonores%20du%20mot.pdf);
  [CSSDM Édu-Presco](https://cybersavoir.cssdm.gouv.qc.ca/edupresco/wp-content/uploads/sites/40/2023/11/La-conscience-phonologique.pdf)
- **Québec end of préscolaire.** The child knows the name and sound of most letters by the end of maternelle 5 ans.
  Phonological awareness is a competency of the language domain. [Moderate] (snippet) —
  [Québec, éducation préscolaire](https://www.quebec.ca/education/prescolaire-primaire-et-secondaire/programmes-formations-evaluation/programme-formation-ecole-quebecoise/education-prescolaire)
- **French is slower.** French-speaking children reach syllable awareness more slowly than speakers of some other
  languages (earlier notes). Keep the anchors at the late end.

**Ladder.** Use recorded audio and taps only.

| Lvl | Task | Anchor |
|---|---|---|
| L1 | Same or different sound pair (minimal pairs, animals) | ~3 |
| L2 | Clap the syllables of a word (1 vs 2 syllables, the tap count is the answer) | ~4 |
| L3 | "Lequel rime avec *chat* ?" (2, then 3 choices) | ~4–5 |
| L4 | Blend syllables: « pa…pillon » → picture | ~4–5 |
| L5 | Same first sound (initial phoneme), 2–3 choices | ~5 |
| L6 | Letter name to letter (own name's letters first); letter sound | ~5 → maternelle-5 end |

### 1.9 Executive function, part 1: inhibitory control (`dance` = move or freeze)

- **Day-night Stroop.** Children say "day" to a moon card and "night" to a sun card. Very few 3-year-olds respond
  reliably; most 5-year-olds are near ceiling; at 6–7 it is trivially easy (Gerstadt, Hong & Diamond 1994). Singing a
  short ditty before answering helped 4-year-olds (Diamond et al. 2002). [Strong] (snippet) —
  [Vendetti et al. 2015 (Laurentian)](https://laurentian.ca/assets/files/Research/minds-morality-lab/2015-Vendetti-Black-White-Stroop-Infant-and-Child-Dev.pdf);
  [Benjamins abstract](https://benjamins.com/online/ebop/publications/31305)
- **Québec guidance.** The INSPQ (June 2026) names four EF skills: inhibition, working memory, mental flexibility and
  planning. They develop especially between 2 and 5. Music activities that switch quickly between modes (taking turns
  to sing, clapping different rhythms) challenge flexibility. [Strong] (official Québec public-health document) —
  [INSPQ 2026](https://www.inspq.qc.ca/sites/default/files/publications/3837-developpement-fonctions-executives-petite-enfance.pdf)
- **Training needs rising difficulty.** All successful EF programmes share repeated practice and **progressively
  increasing challenge**. Children with weaker EF gain most. [Strong] —
  [Diamond & Lee 2011, Science](https://pubmed.ncbi.nlm.nih.gov/21852486/)

**Ladder** (untimed or slow; the earlier report warns against speed demands under 5)

| Lvl | Task | Anchor |
|---|---|---|
| I1 | Freeze when the music stops (exists) | ~3 |
| I2 | Go/no-go: tap only the frog, animals pass slowly | ~3½–4 |
| I3 | Opposite rule, low conflict (« Quand je dis "grand", fais petit » with a picture cue) | ~4–4½ |
| I4 | Stroop-like day/night with pictures | ~4½–5 |
| I5 | Mixed go/no-go with a changing target ("now only the yellow birds") | ~5–6 |

### 1.10 Executive function, part 2: working memory (`market`; a memory game is missing)

- **Low spans at 5.** In UK samples, 29–46% of 5-year-olds have a forward digit span of 3 or less, 48–59% a forward
  word span of 2 or less, and the mean longest forward digit span at 5 is about 4. Standard batteries have floor
  effects at 4–5. [Moderate] (snippet; figures from Pickering & Gathercole 2001, as cited by Roman et al.) —
  [Roman et al., PMC4310560](https://pmc.ncbi.nlm.nih.gov/articles/PMC4310560)
- **No rehearsal at 4.** 4-year-olds do not rehearse subvocally in auditory span tasks, and spans rise steadily from
  preschool on. [Moderate] —
  [Gathercole et al. 2004](https://personalpages.manchester.ac.uk/staff/ben.ambridge/papers/Gathercole,%20Pickering,%20Ambridge%20&%20Waring%20(2004).pdf)
- **No preschool Corsi norms.** No published Corsi (spatial) span norms for ages 3–5 were found; school-age norms
  start at about 7. **Gap.** —
  [Pagulayan et al. 2006 record](https://informahealthcare.com/doi/abs/10.1080/13803390500350977)
- **WPPSI-IV at 2;6–3;11.** Working memory is already one of three primary indexes at this age (Picture Memory, Zoo
  Locations), so it is measurable this young. [Strong] —
  [Canivez 2014, Buros review](https://www.ux1.eiu.edu/~glcanivez/Adobe%20pdf/Publications-Papers/Canivez%20(2014)%20Buros%20MMY%20WPPSI-IV%20Review.pdf)

**Ladder** ([Inference] from the spans above)

| Lvl | Task | Anchor |
|---|---|---|
| M1 | Remember 1 item; find it among 2–3 after a 2 s hide | ~3 |
| M2 | Remember 2 items (exists: `market` level 2) | ~3½ |
| M3 | 3 items (exists: `market` level 3); "where was the ladybug?" among 4 cups | ~4 |
| M4 | 3 items in order; pairs memory with 3 pairs | ~4½ |
| M5 | 4 items in order; pairs memory with 4–6 pairs | ~5 |
| M6 | 4–5 items, or backwards span of 2 | ~5½–6 |

### 1.11 Executive function, part 3: cognitive flexibility (missing today)

- **DCCS.** Most 3-year-olds keep sorting by the first rule after the switch. By about 5, most children switch when
  told. [Strong] (snippet) — [Zelazo 2006, Nature Protocols](https://www.nature.com/articles/nprot.2006.46)
- **Protocol.** A research protocol for the Tools of the Mind pre-K evaluation has these phases:
  - colour game;
  - shape game, continuing only if the child gets **at least 5/6** right;
  - "advanced" border version: border → colour game, no border → shape game, switching card by card.

  [Strong] — [Vanderbilt DCCS protocol](https://cdn.vanderbilt.edu/vu-my/wp-content/uploads/sites/412/2012/09/14084326/DCCS.pdf)

**Ladder**

| Lvl | Task | Anchor |
|---|---|---|
| F1 | Sort by colour (pre-switch) | ~3 |
| F2 | Switch to shape after a clear spoken and visual cue | ~4–5 |
| F3 | Switch back and forth in blocks | ~5 |
| F4 | Border version: the rule changes card by card | ~5–6 |

### 1.12 Emotions (`feelings`)

- **Order of labels.** Children first use "happy", then add anger and sadness, then fear and surprise, and disgust
  last. Consistent use of discrete categories comes only at about 5–6; younger children sort by valence (pleasant vs
  unpleasant). [Moderate] (snippet; Widen's model as summarised by later papers) —
  [PMC9583889](https://pmc.ncbi.nlm.nih.gov/articles/PMC9583889);
  [PMC9203044](https://pmc.ncbi.nlm.nih.gov/articles/PMC9203044)
- **Implication.** The current level 2 adds *surprise* before *anger*. The evidence suggests anger (fâché) before
  surprise.

**Ladder**

| Lvl | Task | Anchor |
|---|---|---|
| E1 | Content vs triste, faces | ~3 |
| E2 | Fâché added | ~3½ |
| E3 | Surpris, peur | ~4–5 |
| E4 | From situation alone, no face shown | ~4–5 |
| E5 | Two people feel differently about the same event; what helps a friend feel better | ~5–6 |

### 1.13 Narrative, sequence and time (`stories`)

- **CDC.** At 4: tells what comes next in a well-known story. At 5: tells a story with at least two events, answers
  questions about a story, and uses time words (yesterday, tomorrow, morning, night). [Strong] —
  [CDC 4 yr](https://www.cdc.gov/act-early/milestones/4-years.html);
  [CDC 5 yr](https://www.cdc.gov/act-early/milestones/5-years.html)

**Ladder.** The next step comes first (exists).

| Lvl | Task | Anchor |
|---|---|---|
| T1 | Next step (exists) | ~3½–4 |
| T2 | Order 3 pictures | ~4–4½ |
| T3 | Order 4 pictures | ~5 |
| T4 | "What happened first?" | ~5 |
| T5 | Morning / afternoon / night routines; yesterday vs tomorrow | ~5 |
| T6 | Cause → effect ("why is the floor wet?") | ~5–6 |

### 1.14 Fine motor on the touchscreen (missing as a progression)

- **CDC.** At 3: strings large beads; draws a circle when shown. At 4: holds a crayon between fingers and thumb. At 5:
  buttons some buttons. [Strong] — CDC [3 yr](https://www.cdc.gov/act-early/milestones/3-years.html),
  [4 yr](https://www.cdc.gov/act-early/milestones/4-years.html),
  [5 yr](https://www.cdc.gov/act-early/milestones/5-years.html)
- **Copying shapes (NHS OT table).** Circle 3;0, cross 4;1, square 4;6, triangle 5;3, diamond 8;1. Other clinics put
  the square and triangle at about 5. These are averages, not targets. [Weak–Moderate] —
  [Somerset NHS pre-writing](https://www.somersetft.nhs.uk/children-and-young-peoples-therapy-service/pre-writing-activities/)
- **Gestures at 24–38 months (Nacher et al. 2015, IJHCS).** Tap, drag, pinch to scale up or down, and one-finger
  rotation all succeed about **90%** of the time. Double tap, long press and two-finger rotation succeed only
  **40–60%**. [Moderate] —
  [Nacher et al. (UPV repository)](https://riunet.upv.es/bitstream/handle/10251/64752/IJHCS-Nacher.pdf?sequence=2)
- **Ages 3–6 (Vatavu et al. 2015).** Tap, double tap and drag-and-drop all had high success, improving with age.
  Two-handed drag was harder. [Moderate] (snippet) —
  [Vatavu et al. 2015, Springer](https://rd.springer.com/chapter/10.1007/978-3-319-22668-2_42)
- **Finger writing (Patchan & Puranik 2016).** Preschoolers aged 41–65 months who practised writing letters with a
  **finger** on a tablet wrote more letters correctly than those who used a stylus. The iPad's immediate visual
  feedback did not add learning. [Moderate] —
  [Patchan & Puranik 2016](https://doi.org/10.1016/j.compedu.2016.07.007)
- **Scrolling and fine motor.** Earlier active scrolling was associated with earlier fine-motor milestones in 366
  toddlers. The study was correlational, so the direction is unknown. [Moderate] —
  [Bedford et al. 2016](https://www.frontiersin.org/articles/10.3389/fpsyg.2016.01108)
- **Mouse.** Mouse use is much harder than touch for 4–5-year-olds (covered in the earlier report;
  [Hourcade et al. 2004](https://drum.lib.umd.edu/items/f3e5dc45-7acc-40c6-8dfd-a258b9c0bc9b)).
- **[Inference]** If the family PC has no touch screen, motor levels beyond "tap" are not valid measures of the
  child's motor skill. Do not score them; offer them as play only.

**Ladder** (touch screen only)

| Lvl | Task | Anchor |
|---|---|---|
| FM1 | Tap a large target | ~2–3 |
| FM2 | Drag a large object to a large zone with generous snapping | ~2½–3 |
| FM3 | Drag to a smaller zone; 2–3 puzzle pieces | ~3–4 |
| FM4 | Trace a straight, then a curved, wide path with the finger | ~3–4 |
| FM5 | Trace a circle, then a cross | 3 → 4 |
| FM6 | Trace a square, triangle, own-name letters; dot-to-dot 1–10 | 4½–5+ |
| FM7 | Pinch or rotate to fit a piece | optional; ~90% feasible even <3, so it is not an advancement marker |

### 1.15 Gross motor (off-screen prompts; `dance`)

- **CDC.** At 30 months: jumps with both feet. At 4: catches a large ball. At 5: hops on one foot. [Strong] — CDC pages
  above
- **Head Start ELOF (preschool).** Balances on one leg or a beam briefly; jumps and hops, not always consistently.
  [Moderate] (snippet) —
  [Head Start ELOF PMP](https://www.headstart.gov/school-readiness/article/perceptual-preschool)
- **WHO / CSEP.** At least 180 minutes of physical activity a day at 3–4. [Strong] — see the earlier report
- **[Inference]** Gross motor can only be prompted, never scored, because the app cannot see the child. Use
  parent-confirmed "on l'a fait !" taps. Suggested ladder:
  1. jump like a frog (both feet);
  2. walk like a duck, freeze;
  3. stand on one foot for 3 s;
  4. hop on one foot;
  5. hop–hop–jump sequences, which combine motor skill with working memory.

---

## 2. Adaptive progression for 3–5-year-olds

### 2.1 Evidence

- **Increase the challenge on purpose.** Successful EF programmes "progressively increase the challenge". Children
  with weaker skills gain most. [Strong] — [Diamond & Lee 2011](https://pubmed.ncbi.nlm.nih.gov/21852486/)
  Learning-trajectory curricula (Building Blocks) organise levels by developmental progression and have strong RCT
  support. However, the public materials do not disclose the software's advancement threshold. [Moderate] —
  [McGraw Hill white paper](https://www.mheducation.com/unitas/school/explore/sites/number-worlds/number-worlds-white-paper-adaptive-learning-building-blocks.pdf);
  [WWC](https://ies.ed.gov/ncee/WWC/Study/77947)
- **Let children choose the set size.** NRC suggests that, in mixed groups, children choose set sizes they "feel
  comfortable [with] and can succeed" at. [Strong as expert guidance] — NRC 2009 p. 141 (same PDF)
- **Inconsistency is normal.** A skill present one day may be missing the next. [Strong] —
  [IES counting progression](https://ies.ed.gov/ncee/rel/math-young-children/pdf/TMYC_Mod2_Meaningful_Counting_Developmental_Progression.pdf)
- **Spacing helps 3-year-olds generalise.** With spaced presentations, 3-year-olds extended new category labels to
  new objects more often than with massed ones. [Moderate] —
  [Vlach, Sandhofer & Kornell 2008](https://babytalk.psych.ucla.edu/wp-content/uploads/sites/271/2021/03/Vlach_Sandhofer_Kornell_2008.pdf)
- **Sleep consolidates.** 3-year-olds who heard *different* stories and then napped learned words as well as those
  who heard the same story repeatedly. Those who stayed awake never caught up. [Moderate] —
  [Williams & Horst 2014](https://www.frontiersin.org/articles/10.3389/fpsyg.2014.00184)
- **Errorless vs error-based learning.** In 3–4-year-olds, error-based learning was not superior to errorless
  learning, and sometimes not effective. No preschool meta-analysis settles the question. [Moderate] (snippet) —
  [Waller, Yurovsky & Nozari 2024 (NSF PAR)](https://par.nsf.gov/biblio/10618702). The help ladder that ends with
  modelling (earlier report) is consistent with this.
- **Pass criteria in testing.** Research tasks use high, multi-trial criteria. DCCS requires ≥ 5/6 post-switch
  correct to pass; Wynn's Give-N credits a number only if the child gives it correctly *and* does not give it for
  other numbers. [Strong] — [Vanderbilt DCCS](https://cdn.vanderbilt.edu/vu-my/wp-content/uploads/sites/412/2012/09/14084326/DCCS.pdf);
  [PMC2836733](https://pmc.ncbi.nlm.nih.gov/articles/PMC2836733)
- **The 85% rule** is machine-learning theory, not a validated education rule (earlier notes;
  [Wilson et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579)).

### 2.2 The chance problem (calculated for these notes)

With few choices, a guessing child often looks like a master. These are the probabilities that pure guessing meets a
criterion (binomial):

| Criterion | 2 choices | 3 choices | 4 choices |
|---|---|---|---|
| 2 of 3 | **50%** | 26% | 16% |
| 3 of 3 | 12.5% | 3.7% | 1.6% |
| 2 in a row | 25% | 11% | 6% |
| 5 of 6 | 11% | 1.8% | 0.5% |
| 8 of 10 | 5.5% | 0.3% | <0.1% |
| 9 of 10 | 1.1% | <0.1% | <0.1% |

The current `defaultParams` in `packages/adaptive-engine/src/index.ts` use `advanceStreakAbove: 2`, which means two
consecutive independent successes move the child up a level. **If the preschool games use these defaults** (not
verified for the preschool path), a guessing child on a 2-choice level moves up 25% of the time. [Inference]

### 2.3 Recommended rules (all [Inference] unless cited; to be tuned on the boy's real data)

1. **Evidence unit.** Count only *independent first-try* answers on fresh items, meaning a different target or
   exemplar from the last two. A second try, a hint or a modelled answer is recorded but does not count toward
   mastery.
2. **Level up when two conditions hold.**
   - Accuracy: **≥ 5 of the last 6** independent answers on 3+ choices, or **≥ 8 of the last 10** on 2-choice
     levels (chance pass ≤ 2% and ≤ 5.5% respectively).
   - Spacing: those answers come from **at least 2 different days**.

   With 3 rounds per session, this usually means 2–3 sessions per level. It follows the IES warning about
   day-to-day inconsistency and the spacing and sleep findings.
3. **Fast track for an advanced child.** If the first session at a level is 3/3 first-try on ≥ 3 choices (chance
   3.7%), insert one **probe item from the next level** in the next session.
   - If he passes the probe, and the rule-2 criterion is then met on the next day, he can skip a level.
   - Each skill line also gets a **placement probe** on first use: 1 item each at L1, L3 and L5, stopping at the
     first failure. He starts one level below the highest level passed.

   This is how the climb stays fast without single lucky taps deciding anything.
4. **Level down** on any of these:
   - 2 modelled answers in one session (the earlier rule);
   - ≤ 2 of the last 6 independent answers;
   - frustration signs (rapid random taps, long silences).

   Drop one level at once and keep the higher level "unlocked". Return to it after 2 good sessions.
5. **Warm-up.** Each session opens with 1 item one level below his current level (earlier rule). It does not count
   toward mastery.
6. **Interleave.** A 3-round session uses 2 items at the working level and 1 review item from an already mastered
   level or a different skill line. Review intervals follow the existing `reviewIntervalsDays` [1, 2, 4, 7]. Spacing
   and interleaving are supported for category learning at 3 (Vlach 2008); interleaving across *skills* at this age
   is **untested**.
7. **Ceiling.** When he masters the top level of a line, the app shows the parent "au-delà des attentes pour 5–6 ans
   dans ce jeu" and offers **breadth**: new exemplars, the same skill with sounds instead of pictures, a combined
   game. It does not push him into 2e-année content. NAGC describes young gifted children's development as often
   uneven across domains ("asynchronous"), so advance each line independently. [Moderate] —
   [NAGC asynchronous development tip sheet](https://devonshire.ccsd59.org/wp-content/uploads/sites/7/2017/08/NAGC-Asynchronous-Development-Tip-Sheet.pdf)
8. **Session length** stays at 3 rounds. For 5-year-olds, CDC's "pays attention for 5–10 minutes" milestone
   explicitly excludes screen time. [Strong] — [CDC 5 yr](https://www.cdc.gov/act-early/milestones/5-years.html)
9. **Productive struggle vs errorless.** At 3–4, keep it near-errorless:
   - 2 tries, then a hint, then modelling;
   - a hard level only after the easier one is mastered;
   - never two new demands at once (new numbers *and* new layout).

   Some challenge at age 5 is reasonable. **Uncertain**: no study gives a preschool-specific productive-failure
   benefit.

---

## 3. Scoring each level

### 3.1 Evidence

- **Rewards.** Expected tangible rewards for engaging reduce intrinsic motivation, and preschoolers are sensitive to
  announced awards (Lepper 1973; Deci et al. 1999). Covered in the earlier notes. [Strong]
- **Irrelevant rewards in apps.** In 124 popular children's apps, "irrelevant rewards" and disruptive effects lowered
  the engagement score; most apps scored low (about 1 of 3) on each learning pillar. [Moderate] —
  [Meyer et al. 2021](https://pubmed.ncbi.nlm.nih.gov/35282402/)
- **Young children's self-judgement.** Young children judge their competence mostly from effort, social praise and
  task mastery, not from normative (comparative) information. Their self-ratings fall as classrooms make normative
  evaluation salient; kindergartners rated themselves lower in such classrooms. [Moderate] —
  [Stipek & Mac Iver 1989](https://cepa.stanford.edu/content/developmental-change-childrens-assessment-intellectual-competence);
  [Stipek & Daniels 1988](https://cepa.stanford.edu/node/552)
- **A model for parent reports.** Teaching Strategies GOLD, a widely used preschool observation tool, rates
  children against **"widely held expectations"** for an age or class band ("color band"). It reports "below, at or
  above" those expectations, and treats "Not yet" as the expected rating for 3- and 4-year-olds on some objectives.
  [Moderate] (snippet) —
  [GOLD scaled-score report](https://teachingstrategies.com/wp-content/uploads/2017/03/TS-GOLD-Report-Scaled-Scores-2013-1.pdf);
  [Understanding GOLD reports](https://teachingstrategies.com/wp-content/uploads/2018/03/TS-Understanding-GOLD-Reports-Final.pdf)

### 3.2 Recommendation ([Inference])

- **Child-facing.** Show no points, percentages or star counts per level.
  - Progress shows as **things that grow in the garden**: a new plant or creature appears when a level is mastered,
    unannounced (an unexpected reward, Lepper's harmless condition).
  - The child sees *which* garden spots are lit, never a number or a comparison.
  - Specific praise names what he did (« Tu as compté jusqu'à cinq ! »).
- **Parent-facing, per skill line.**
  - Current level, with its plain-language description (e.g. "N5: donne 4 ou 5 objets sur demande").
  - The age band that level typically corresponds to, from the anchors in §1 (e.g. "≈ 4 ans").
  - Mastery status: *découvre* (< 50% independent), *en progrès* (50–79%), *maîtrisé* (rule 2 met).
  - Independent first-try accuracy at that level over the last 10 items, shown as "8 sur 10".
  - Help used: number of hints and modelled answers.
  - Date mastered, and the number of sessions it took.
- **One per-level score** if the parent wants a single figure: **independent first-try accuracy on the last 10 items
  at that level**, plus the help count. It is interpretable, cannot be inflated by retries, and maps directly to the
  mastery rule.
- **Never show** cross-domain totals, a global "score", or rankings. Never compare siblings.

---

## 4. The IQ request

### 4.1 Can an app estimate IQ, or an IQ band, for a 3-year-old? No. Here is why.

1. **What a real IQ needs.**
   - A standardised, individually administered battery: WPPSI-IV, ages 2;6–7;7, with 7 subtests for 2;6–3;11.
   - Normed on a large representative sample: 1,700 children, 200 per age group.
   - Given and interpreted by a trained examiner. Even then, short-term (about 23 days) test-retest stability was
     about .88–.9 for the full-scale IQ and .78–.88 for the indexes.

   [Strong] —
   [Canivez 2014, Buros review of WPPSI-IV](https://www.ux1.eiu.edu/~glcanivez/Adobe%20pdf/Publications-Papers/Canivez%20(2014)%20Buros%20MMY%20WPPSI-IV%20Review.pdf)
   The app has no norming sample, no standardisation and no examiner. Its 3-round sessions with 2–4 choices are far
   below the reliability needed (see the chance table in §2.2). Under the Standards for Educational and
   Psychological Testing, validity belongs to an interpretation *for a use*. A new use without validation evidence
   is the user's burden to justify. [Strong] —
   [APA Monitor on the 2014 Standards](https://www.apa.org/monitor/2014/12/testing-standards);
   [AERA briefing slides](https://www.aera.net/portals/38/docs/outreach/standards_hill_briefing_slides_final.pdf)
2. **Even real scores are unstable this young.**
   - A meta-analysis of 205 longitudinal studies (87,408 people) found **low rank-order stability in preschool
     children** that rises quickly through childhood.
   - "Minimum stability sufficient for individual-level diagnostic decisions (rtt = .80) can only be expected over
     the age of 7 and for short time intervals in children."

   [Strong] —
   [Breit, Scherrer, Tucker-Drob & Preckel 2024, Psychological Bulletin](https://labs.la.utexas.edu/tucker-drob/files/2024/02/Breit-et-al.-2024-Stability-of-Cognitive-Abilities.pdf)
3. **Clinical practice avoids IQ under 5.**
   - The Canadian Paediatric Society says children under 5 are "too young to participate in formal cognitive
     testing", which is why *global developmental delay* is used before 5.
   - In a Canadian cohort diagnosed with GDD, 73% later scored IQ ≥ 70.

   [Strong] — [CPS, Assessing GDD/IDD](https://cps.ca/en/documents/position/Assessing-GDD-IDD)
4. **Even validated screening tools mislabel.**
   - The Canadian Task Force recommends **against** screening children aged 1–4 with standardised tools (ASQ, PEDS,
     NDDS) when nobody has a concern. Their accuracy is poor to moderate, which produces false positives and
     "mislabelling".
   - Surveillance, and acting on any parental concern, stays recommended.

   [Strong] —
   [CTFPHC clinician FAQ](https://canadiantaskforce.ca/tools-resources/developmental-delay-2/developmental-delay-clinician-faq/)
5. **Screening tools detect delay, not giftedness.**
   - ASQ-3 covers five domains: communication, gross motor, fine motor, problem solving, personal-social.
   - Its zones are typical, monitoring (1–2 SD below the mean) and referral (≥ 2 SD below the mean). It has no
     "above" zone.
   - CDC items are 75% floors.

   No official tool used for young children produces "above average" from milestones. [Strong] —
   [ASQ cutoffs](https://support.agesandstages.com/kb/article/407-where-can-i-find-a-list-of-the-cutoff-scores-for-the-monitoring-and-referral-zones-for-all-asq3-intervals);
   [UAB monitoring zone](https://uab.edu/achia/images/Best_Beginnings/QI_Teamspace/Practice_Resources/Development/5_-_Kids-in-the-monitoring-zone.pdf)
6. **Professional guidance.**
   - National Research Council (2008): high-stakes decisions based on preschoolers' assessment results would be
     inappropriate. [Strong] — [NAP 12446](https://www.nap.edu/catalog/12446);
     [EdWeek summary](https://edweek.org/education/assessing-preschoolers/2008/08)
   - NAEYC/NAECS-SDE: decisions are not made about young children on the basis of a single assessment, and
     instruments are used only for their intended purposes. [Strong] (snippet) —
     [NAEYC CAPE position statement](https://naeyc.org/positionstatements/CAPE)
   - NAGC: identification of gifted children "should not be based on a single assessment". Use multiple,
     psychometrically sound measures given by trained people. One-on-one testing is more accurate for very young
     children. [Strong] —
     [NAGC position paper on assessment](https://assets.noviams.com/novi-file-uploads/nagc/Position_Statements/the_role_of_assessments_in_t.pdf)
   - The French public-health portal (Santé.fr, republishing the French ambulatory paediatrics association): online
     IQ tests "n'ont aucune valeur scientifique". Before age 6 it is "souvent préférable d'attendre l'entrée au
     primaire". Only a qualified professional should test. [Moderate] —
     [Santé.fr](https://www.sante.fr/quelques-signes-tendent-identifier-la-precocite-intellectuelle-de-votre-enfant)
7. **Québec specifics.**
   - Assessing a child not yet eligible for préscolaire who shows signs of developmental delay is a **reserved
     professional activity** under Bill 21 (2009). [Strong] (snippet) —
     [Gazette officielle 2009, c. 28](https://www.publicationsduquebec.gouv.qc.ca/fileadmin/Fichiers_client/lois_et_reglements/LoisAnnuelles/fr/2009/2009C28F.PDF)
   - The Ordre des psychologues du Québec warns that US-normed IQ figures may be overestimated for francophone
     Québec children, and recommends reporting IQ as an interval. [Moderate] (snippet) —
     [OPQ on norms for other populations](https://www.ordrepsy.qc.ca/documents/26707/63191/L%E2%80%99utilisation+de+tests+normalis%C3%A9s+sur+des+populations+autres/3d655ff1-8f05-4e2e-8bf0-399fa4a7c9ea)
8. **Tablet tasks built by professionals still struggle at 3.** The NIH Toolbox EF tasks (iPad DCCS and Flanker)
   needed "developmental extensions" because of floor effects in preschoolers. Test-retest reliability was moderate.
   In 3-year-olds with intellectual disability, psychometrics were strong only from a mental age of about 5.
   [Moderate] (snippet) —
   [NIH Toolbox EF with developmental extensions](https://experts.umn.edu/en/publications/nih-toolbox-executive-function-measures-with-developmental-extens/)

**Verdict.** The app **cannot validly estimate IQ or IQ bands** ("average / below / above") for a 3-year-old. Nor can
any milestone-based method, and the professional tools themselves are unstable before about age 7. Showing an IQ-like
label would also be an unvalidated use of scores, against the Standards, NAEYC and NAGC guidance. [Strong]

### 4.2 The defensible alternative ([Inference], built on GOLD's "widely held expectations" idea and the anchors in §1)

For each skill line, compare the **highest level mastered** (rule 2 in §2.3) with the level band typical for his age:

- **"Pas encore observé dans le jeu"**: the age-typical level has not yet been mastered. This is *not* "below": it
  may mean no exposure, a mouse instead of touch, or a bad day.
- **"Dans ce qui est habituel pour son âge"**: the mastered level sits in his age band.
- **"Au-delà de ce qui est habituel pour son âge dans ce jeu"**: he has mastered a level anchored at least about a
  year above his age, confirmed on 2+ days. Show it per skill, never as a total.

The cut-offs follow the anchors in §1. Because those anchors are wide bands with "achievable with opportunity"
semantics, the report must name them as approximate.

### 4.3 When to suggest consulting a professional

- **Delay-side triggers.** These follow CDC/AAP surveillance and the CTFPHC rule that any parental concern deserves
  assessment.
  - Parent concern of any kind.
  - Loss of skills he had.
  - CDC milestones missing at his age: not understood by others most of the time at 3; no conversation of 2
    exchanges at 3; not following simple instructions.

  The app should never be the trigger by itself; it can only point to the official checklist. [Strong] —
  [CDC 3 yr](https://www.cdc.gov/act-early/milestones/3-years.html);
  [CTFPHC](https://canadiantaskforce.ca/tools-resources/developmental-delay-2/developmental-delay-clinician-faq/)
- **Advanced side.** No need to consult for being advanced in itself. Consulting makes sense if the parent wants a
  school decision, such as early admission to school (a dérogation d'âge). In Québec that requires a psychologist's
  evaluation under OPQ guidelines, which look at overall development, not only intellect. Or consult if
  boredom-related behaviour or emotional difficulties appear. [Moderate] —
  [OPQ guidelines on early-admission evaluation](https://ordrepsy.qc.ca/documents/26707/0/Les+lignes+directrices+pour+l%27%C3%A9valuation+d%27un+enfant+en+vue+d%27une+demande+de+d%C3%A9rogation+%C3%A0+l%27%C3%A2ge+d%27admission+%C3%A0+l%27%C3%A9cole/b2c2e606-7fad-4b18-8ec8-883fb69e572e);
  [Santé.fr](https://www.sante.fr/quelques-signes-tendent-identifier-la-precocite-intellectuelle-de-votre-enfant)

### 4.4 Wording for the parent report

The app's text is in Canadian French. Suggested lines:

- **Header, always visible.**
  « Ce tableau montre ce que [prénom] réussit dans les jeux du jardin. Ce n'est pas un test de QI ni une évaluation
  du développement : un jeu ne peut pas mesurer l'intelligence d'un enfant de cet âge, et même les tests faits par
  des psychologues changent beaucoup avant 6–7 ans. »
- **Per skill.**
  « Nombres : niveau N5 — donne 4 ou 5 objets quand on le lui demande. Habituellement vu vers 4 ans. Réussi seul 9
  fois sur 10, sur 3 jours. »
- **"Beyond" case.**
  « Dans ce jeu, il réussit des tâches que la plupart des enfants réussissent vers 4–5 ans. Les enfants avancent à
  des rythmes différents selon les domaines ; cela ne dit rien d'un "QI". »
- **"Not yet" case.**
  « Pas encore observé dans le jeu. C'est fréquent à cet âge et cela peut dépendre de l'habitude de l'écran, de la
  souris ou de la journée. Ce n'est pas un signe de retard. »
- **Footer.**
  « Si vous avez une inquiétude sur son développement, parlez-en à son médecin ou au CLSC. Le jeu ne remplace pas
  cet avis. » Add a link to the official CDC/Naître et grandir milestone pages, not an app-made checklist.
- **Words to avoid.** QI, intelligence, surdoué or doué, retard, en dessous de la moyenne, percentile, « pour son
  âge » used as a total, and any sibling comparison.

---

## 5. A balanced preschool game set, and touch-screen motor milestones

### 5.1 Framework coverage

These frameworks agree on broad development:

- **Québec childcare.** Four domains: physique et moteur, social et affectif, cognitif, langagier (earlier notes).
- **Québec Programme-cycle préscolaire.** Five domains of "équal importance". The physical and motor domain covers
  gross *and* fine motor skills. Executive functions are treated as foundational. [Strong] —
  [Québec préscolaire](https://www.quebec.ca/education/prescolaire-primaire-et-secondaire/programmes-formations-evaluation/programme-formation-ecole-quebecoise/education-prescolaire);
  [INSPQ 2026](https://www.inspq.qc.ca/sites/default/files/publications/3837-developpement-fonctions-executives-petite-enfance.pdf)
- **ASQ-3.** Communication, gross motor, fine motor, problem solving, personal-social. [Strong] — ASQ links above
- **Head Start ELOF.** Approaches to learning; social-emotional; language and literacy; cognition (mathematics,
  scientific reasoning); perceptual, motor and physical development. [Strong] —
  [Head Start ELOF](https://headstart.gov/interactive-head-start-early-learning-outcomes-framework-ages-birth-five?)
- **NELP precursors of literacy.** Alphabet knowledge, phonological awareness, rapid naming, name writing,
  phonological memory (earlier notes). [Strong for correlations]

### 5.2 Coverage map of the existing 14 games ([Inference])

| Area | Covered by | Status |
|---|---|---|
| Number sense | baskets, count-flowers, match-butterflies, market | Covered up to ~3½; **needs N4–N9** |
| Shape / geometry | shapes | Matching only; **needs naming, atypical exemplars, composition** |
| Spatial language | hide | Good; extend |
| Measurement / seriation | sizes | Extend to ordering 4–6 |
| **Patterns** | — | **Missing** |
| Classification / odd-one-out / analogy | teamwork (function, partly) | **Mostly missing** |
| Receptive vocabulary | animals, colors, sounds | Covered |
| **Phonological awareness / letters** | sounds (non-speech only) | **Missing** |
| Narrative / sequence / time | stories | Covered; extend to ordering 3–4 |
| Emotion knowledge | feelings | Covered; reorder anger before surprise |
| Inhibitory control | dance (freeze) | Partial; **needs go/no-go and Stroop-like** |
| **Working memory** | market | Verbal only; **visuospatial memory missing** |
| **Cognitive flexibility** | — | **Missing** (DCCS-style sort-switch) |
| **Fine motor (drag / trace)** | — (tap only) | **Missing** |
| Gross motor | dance (prompt) | Partial; add parent-confirmed movement cards |
| Social / turn-taking | teamwork ("à deux") | Partial |
| Scientific reasoning (cause/effect, plant needs) | teamwork | Partial |

### 5.3 Prioritised missing games ([Inference]; the order weighs developmental importance, evidence, and fit with the
existing tap-only, 3-round pattern)

1. **Number climb (N4–N9) inside the existing number games.** Strongest evidence (NRC, IES, Building Blocks).
   Cardinality, numerals and comparison are central predictors. This is the parent's "keep pushing" request in its
   most valuable domain.
2. **Sort and switch (cognitive flexibility, DCCS ladder F1–F4).** A well-established task with a built-in criterion
   (5/6). It is missing entirely, and Harvard and INSPQ both recommend it.
3. **Memory garden (visuospatial working memory).** "Where did the ladybug hide?", then sequences, then pairs. Working
   memory is an index already at 2;6 on WPPSI-IV, and it predicts maths and reading (Diamond, earlier notes).
4. **Syllables and rhymes (phonological awareness, L1–L6)** with recorded voice. Strong NELP correlations; a Québec
   préscolaire competency; starts at about 4. Introduce clapping syllables first.
5. **Patterns (P1–P5).** Taps first, later sounds and claps. Preschool pattern knowledge predicts maths beyond
   numeracy (Rittle-Johnson et al.).
6. **Go / no-go and "opposite" (inhibition, I2–I5).** Slow and untimed, as an extension of `dance`.
7. **Trace and drag (fine motor, FM2–FM6)** on touch screens only. Finger tracing of shapes, then own-name letters
   (Patchan & Puranik). Score only on touch hardware.
8. **Odd one out and function (classification, C1–C5).**
9. **Movement cards (gross motor)**, parent-confirmed: frog jumps, one-foot balance, hop sequences. They work as the
   "off-screen bridge" that ends each session.

### 5.4 Touch-screen motor milestones in short

- **Under 3.** Tap, drag, pinch and one-finger rotation are all about 90% feasible. Double tap, long press and
  two-finger rotation are only 40–60%.
  - So avoid double tap, long press and two-finger gestures as answer mechanics before about 4.
  - Avoid long press especially, since the parent gate uses press-and-hold, which is good for the gate.

  [Moderate] — [Nacher et al. 2015](https://riunet.upv.es/bitstream/handle/10251/64752/IJHCS-Nacher.pdf?sequence=2)
- **Ages 3–6.** Drag-and-drop is fine for one hand and improves with age. Precision tracing follows paper norms:
  circle about 3, cross about 4, square about 4½, triangle about 5. [Moderate] — Vatavu 2015 and Somerset NHS links
  above

---

## 6. Open uncertainties and gaps

- **French and Québec age norms.** None were found for phonological-awareness steps, spatial words, emotion labels
  or working-memory spans. The anchors above are mostly US or UK, or from France.
- **Cardinal-principle age.** About 3½–4 is commonly quoted but not confirmed in a checked source.
- **Exact ELOF columns.** headstart.gov refused automated access, so the 36–48 and 48–60 month assignments are
  unverified.
- **Building Blocks' advancement threshold** is not public.
- **Interleaving across skills at 3–4** is untested. The spacing evidence is about category learning.
- **Productive struggle at 3–5.** No preschool-specific evidence was found.
- **All mastery thresholds, day counts and the fast-track probe** are design inferences that should be tuned against
  the boy's logged data after 2–4 weeks.
