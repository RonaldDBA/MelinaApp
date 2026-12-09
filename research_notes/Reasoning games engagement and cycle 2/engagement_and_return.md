# Engagement and return without dark patterns: presenting learning games to children aged 3–5 and 6–10

Scope note: these notes deliberately avoid repeating what is already in `reports/Child learning ages 7 to 10.md`
(section "Rewards expected for playing erode the will to learn": Deci 1999 headline effect sizes, Mueller & Dweck,
Gunderson, Corpus & Lepper, Sailer & Homner, Radesky 2022 headline figures, Hirsh-Pasek's four pillars, the AAP
"engagement-based design" critique) and `reports/Toddler learning mode design.md` (CPS/WHO/AAP one-hour ceiling for
2–5, Radesky 2022 category percentages, Hiniker 2018 autoplay, Lepper 1973, Warneken & Tomasello, Wilson 85% rule,
"garden goes to sleep" ending, recorded voice, hint ladder). Where those findings are needed they are only referenced.
Everything below is either new evidence or a more precise number from a primary source.

## 1. Self-determination theory applied to children's learning games (autonomy, competence, relatedness)

### Takeaway
Across four studies, Ryan, Rigby & Przybylski (2006) found that perceived autonomy, competence and relatedness in a game
each independently predicted enjoyment and the wish to play again; for a family learning app this translates into
three concrete levers: real choices, visible and honest competence information, and a social layer (a character that
responds contingently and co-play with a parent or sibling). The same needs-satisfaction model explains why games
appeal but not why some play becomes problematic, so need-satisfying design is not by itself a dark pattern.

### Cited Findings
- Ryan, Rigby & Przybylski (2006, *Motivation and Emotion*), four studies: in-game autonomy, competence and relatedness
  each independently predicted enjoyment and future game play; autonomy and competence were also linked to pre-to-post
  changes in well-being after play — [Springer PDF](https://link.springer.com/content/pdf/10.1007%2Fs11031-006-9051-8.pdf);
  [ScienceDaily 2006](https://sciencedaily.com/releases/2006/12/061226134706.htm); Ryan's comment that "not all video
  games are created equal" in meeting these needs — [University of Rochester](https://www.rochester.edu/news/printable.php?id=2719).
- Later work on problem gaming: need satisfaction explains the *appeal* of games but does not meaningfully explain
  *problematic* gaming — [Carleton GOAL Lab PDF](https://carleton.ca/goallab/wp-content/uploads/Exploring-the-Pull-and-Push-Underlying-Problem-Video-Game-Use_-A-Self-Determination-Theory-Approach.pdf).
- Cognitive evaluation theory (Deci, Koestner & Ryan 1999) predicts that the *informational* side of feedback raises
  intrinsic motivation and the *controlling* side lowers it; two studies that compared controlling vs informational
  positive feedback both found informational feedback preserved more intrinsic motivation —
  [Deci, Koestner & Ryan 1999, full text](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf).
- Autonomy and choice in an educational game (Lomas et al., CHI 2017, >20,000 play sessions of an online math game):
  when difficulty was *self-selected*, moderately difficult levels were the most motivating; when difficulty was
  *blindly assigned*, the easiest levels were the most motivating — [TU Delft record](https://repository.tudelft.nl/record/uuid:c8957097-737e-4587-9ec8-c42984c48957);
  the CMU summary of the same paper describes the choice result differently (choice did not raise motivation at moderate
  levels as expected; motivation followed an inverted U) — [CMU HCII](https://hcii.cmu.edu/news/chi-preview-researchers-hcii-believe-difficulty-can-be-overrated-games).
  The two summaries conflict on the choice effect; the full paper was not read.
- Relatedness through co-use: the Joan Ganz Cooney Center / LIFE Center guide on joint media engagement (JME) reports
  that JME is often initiated by children rather than parents, and that children responded to on-screen prompts more
  often when watching with others — [Takeuchi & Stevens 2011, The New Coviewing (PDF)](https://joanganzcooneycenter.org/wp-content/uploads/2011/12/jgc_coviewing_desktop.pdf).
- Relatedness through characters: in a *Child Development* study of 217 children aged 3–6, children who felt a stronger
  emotional bond with a responsive character and talked more with it about math answered faster and more accurately —
  [EurekAlert/SRCD](https://www.eurekalert.org/news-releases/917840) (details in section 4).

### Inferences
- Concrete autonomy features (design inference from SDT and Lomas): (a) at the start of a session, offer 2–3 "seeds"
  (activities) and let the child pick the order; (b) offer an explicit, optional « Un peu plus difficile? » rather than
  silently raising difficulty, since chosen challenge seems to be motivating while imposed challenge is not; (c) let the
  child choose cosmetic aspects (which flower to plant, the colour of the watering can) that cost nothing in learning
  time; (d) never make the child choose under time pressure.
- Concrete competence features: progress that is *informational* (what she now knows) rather than *controlling*
  (what she must do to keep a reward); a per-skill map she can read (6–10) or a garden that visibly changes (3–5);
  feedback that names the strategy (already recommended in the 7–10 report).
- Concrete relatedness features: a recurring guide character that refers to the child's *real* previous play (« Hier tu
  as planté des tulipes en comptant par 2 »), generated locally from the app's own history (no external API — project
  rule 4); a co-play mode with differentiated roles (section 5); a "show your parent" moment at the end.
- Because need satisfaction does not explain problematic play, an app can be strongly need-satisfying and still healthy
  as long as it adds no compulsion loops (sections 3 and 6).

### Gaps
- No SDT study was found that specifically tests autonomy/competence/relatedness features in learning apps for 3–7-year-olds;
  the Ryan/Rigby/Przybylski studies used older players. Application to young children is inference.
- The Przybylski, Rigby & Ryan (2010) *Review of General Psychology* review was surfaced in search summaries but its
  text was not read; it is not cited as a source here.
- Conflict on the Lomas (2017) choice result (see above) could not be resolved without the full paper.

## 2. Flow and challenge calibration for children: target success rates, adaptive difficulty, challenge without frustration

### Takeaway
The best large-scale evidence from an educational math game contradicts the intuition that moderate difficulty
maximises voluntary play: when difficulty was imposed, easier versions were played longer, and early experiences
should minimise difficulty while offering moderate novelty. The "85% rule" (already covered in prior reports) is a
machine-learning result its author would not extend to classrooms. Practical target: high success early in a session,
challenge only when chosen or after warm-up, and variety at a moderate rate.

### Cited Findings
- Lomas et al. (2013), "Optimizing challenge in an educational game using large-scale design experiments": players were
  more engaged and played longer when the game was easier, contradicting the generality of the "inverted-U hypothesis"
  (which predicts maximal voluntary play at an intermediate challenge level) — [TU Delft record](https://repository.tudelft.nl/record/uuid:c41dac0c-5700-4404-97f9-40fcf2844290);
  [CMU stat PDF](https://www.stat.cmu.edu/~brian/463-663/project-part-one/Optimizing%20Challenge.pdf).
- Lomas et al. (2017): across three design experiments with >20,000 play sessions, the motivational effects of choice,
  novelty and suspense were independent of difficulty; "some of the purported motivational benefits of difficulty may be
  conflated with other commonly associated factors"; design advice: early game experiences should minimise difficulty
  and provide a moderate degree of novelty — [TU Delft record](https://repository.tudelft.nl/record/uuid:c8957097-737e-4587-9ec8-c42984c48957).
- Lomas et al. (2017) details: novelty was manipulated by changing level type every 2 to every 20 items, and moderate
  novelty gave the highest engagement; for suspense, players who *barely won* were most motivated to keep playing; all
  three factors showed inverted-U patterns — [CMU HCII](https://hcii.cmu.edu/news/chi-preview-researchers-hcii-believe-difficulty-can-be-overrated-games).
- DragonBox / University of Washington "Algebra Challenge" (adaptive version): the sponsors reported that slower learners
  needed up to 5× more material than faster ones to reach mastery — [DragonBox Algebra Challenge](https://dragonbox.com/about/algebra-challenge)
  (promotional event report; weak evidence, but a useful order-of-magnitude for how wide adaptive ranges must be).
- Wilson et al. (2019) 85% rule: see prior reports; its author declined to extend it to education —
  [PMC6831579](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579).

### Inferences
- Session shape (inference from Lomas): open each session with 1–2 easy "warm-up" items from mastered skills (near
  100% success), then the main practice at the engine's target (~70–80% predicted success for Melina, ~80–90% for the
  3-year-old as the toddler report proposes), and end on a success. This preserves challenge without front-loading
  frustration, and matches "minimise early difficulty".
- Novelty rate: change the item type or mini-scene every few items, not every item and not after 20 identical items.
  The Lomas range (2–20) suggests a middle value; for this app something like every 4–6 items is a reasonable starting
  hypothesis (inference; the optimum for young children is unknown).
- Suspense: "barely won" was the most motivating outcome, but *manufacturing* near-wins (fake close calls) is the
  slot-machine "near miss" mechanic; the app should not fabricate them. Genuine moderate challenge chosen by the child
  is the honest version (inference).
- Frustration guardrails: if two consecutive items fail, drop a level and offer a sure win (already in the toddler hint
  ladder); for Melina, never show an error count; let "défi" modes be opt-in.
- The adaptive engine should expect large between-child differences in the amount of practice needed (the 5× figure)
  rather than fixed item counts per level.

### Gaps
- Participant ages in the Lomas experiments were not confirmed in the sources read (online players of a math game); the
  results may not transfer directly to 3–7-year-olds.
- No study was found that measures an optimal success rate for voluntary return (next-day play) in children aged 3–10.
- No study was found that compares "child-chosen difficulty" vs "engine-chosen difficulty" for preschoolers.

## 3. Visible mastery: maps, growing gardens, collections, badges; rewards research beyond the headline numbers

### Takeaway
The full Deci, Koestner & Ryan (1999) results add three design-relevant details not in the prior reports: (1)
*unexpected* tangible rewards have essentially zero effect on intrinsic motivation (d = 0.01), so surprise gifts are
safe; (2) verbal praise did *not* raise free-choice motivation in children (d = 0.11, n.s.) even though it did in college
students (d = 0.43), so praise is not a motivator to lean on with young children; (3) engagement-contingent rewards hurt
children about twice as much as adults (d = −0.43 vs −0.21). Mastery displays should therefore carry competence
information and be tied to confirmed learning, not to time or participation, and collectible items should arrive as
unannounced surprises.

### Cited Findings
- Verbal rewards (positive feedback) on free-choice behaviour: overall d = 0.33 (21 studies), but the 7 studies with
  children gave a non-significant d = 0.11 (CI −0.11 to 0.34), versus d = 0.43 for 14 college-student studies; the authors
  call this "particularly noteworthy" — verbal rewards enhance intrinsic motivation for college students but not for
  children — [Deci, Koestner & Ryan 1999, full text](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf).
- Verbal rewards on self-reported interest: d = 0.31 after removing outliers, with no significant age difference — [same source](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf).
- All tangible rewards (92 studies) undermined free-choice behaviour, d = −0.34; for children d = −0.39 (57 studies) vs
  college students d = −0.27 (38 studies) — [same source](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf).
- Unexpected tangible rewards: free-choice d = 0.01 (9 studies, CI −0.20 to 0.22), self-report d = 0.05 — no effect —
  [same source](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf).
- Engagement-contingent rewards: d = −0.40 overall (55 studies); children d = −0.43 (39 homogeneous studies) vs college
  students d = −0.21 (12 studies) — [same source](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf).
- The same paper explains that certificates ("good player awards") were coded as tangible rewards even though they
  implied positive feedback, i.e. a badge given in advance for doing a task counts as a tangible expected reward —
  [same source](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf).
- Lepper, Sagotsky, Dafoe & Greene (1982), as reviewed in the meta-analysis: young children may develop a concrete
  schema "when people give me rewards so that I will do a task, the task is probably not something I'd want to do" —
  [same source](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf).
- Streak framing (adult/consumer evidence): across seven studies, highlighting *intact* streaks increased later
  engagement compared with highlighting *broken* ones; after a break, people tended to move away from the behaviour
  (e.g. switching to a different language rather than restarting) — [Silverman & Barasch 2023, JCR, INSEAD summary](https://www.insead.edu/faculty-research/publications/journal-articles/or-track-how-broken-streaks-affect-consumer);
  [CU Boulder](https://www.colorado.edu/business/news/2023/04/20/research-streaks-marketing-tech-barasch);
  [Psychology Today](https://www.psychologytoday.com/us/blog/ulterior-motives/202306/how-broken-streaks-sap-motivation).
  Some participants were willing to watch an advertisement to repair a broken streak — [Psychology Today](https://www.psychologytoday.com/us/blog/ulterior-motives/202306/how-broken-streaks-sap-motivation).
  The authors advise apps not to emphasise broken streaks — [UDaily 2024](https://udel.edu/udaily/2024/march/power-of-streaks-motivation-jackie-silverman).

### Inferences
- The garden as a mastery map (design rule): a plant grows a stage only when a skill is *confirmed* (e.g. first-try
  success in a review ≥ 1 day later, as the 7–10 report recommends). Time spent or rounds played never grow plants.
  This makes the garden a performance-feedback display rather than an engagement-contingent reward.
- Collections: decorative items (a butterfly, a new pot) appear as *unannounced* surprises at genuinely meaningful
  moments; nothing is promised in advance ("plays 5 games to get…" is the d = −0.43 pattern for children). Because
  unexpected rewards have d ≈ 0, they are safe as long as they stay unpredictable in *timing* but not *random in value*
  (no rarity tiers, no "open the box" animation — see section 6).
- Badges: if used, a badge should name the skill and the evidence (« Tu sais compter par 10 jusqu'à 100 — même deux
  jours après! »), be awarded after the fact, and never show a "locked" grid of badges to collect (a locked grid turns
  them into expected rewards and completion targets).
- Praise: since verbal praise did not raise free-choice motivation in children, the app should not count on « Bravo! »
  to bring her back; informational, specific feedback (what she did, what changed) is the competence signal; the
  return driver should be visible competence and autonomy, not praise volume.
- Streaks: if any day count is shown, it should only accumulate (« 12 jours de jardinage ce mois-ci ») and never show a
  broken state; the Silverman & Barasch data show broken-streak messaging drives people *away*, and their finding that
  people pay to repair streaks shows the lever is coercive. No "streak freeze" or repair mechanics.

### Gaps
- The Deci meta-analysis does not separate preschoolers from 6–10-year-olds; "children" covers preschool through some
  high-school samples.
- Silverman & Barasch studied adults/consumers; no study of streaks in children's learning apps was found.
- No controlled study was found comparing a "growing garden" mastery display to badges or points in young children.

## 4. Narrative, recurring characters and parasocial relationships (Calvert, Richards) and their effect on learning and return

### Takeaway
Young children learn more from characters they know and feel attached to, and from characters that answer them
contingently: familiarised toddlers learned a seriation task that unfamiliar-character toddlers did not, and among
217 children aged 3–6, stronger parasocial bonds and more "math talk" with a responsive character predicted faster,
more accurate answers, with better transfer to real objects when the character was embodied and socially contingent.
The same research is the basis for Radesky's "parasocial pressure" warning, so the character must teach and respond,
never pressure.

### Cited Findings
- Gola, Richards, Lauricella & Calvert (2013, *Media Psychology*): toddlers randomly assigned to a 3-month
  familiarisation period (character videos plus character-based toy play) performed a later seriation task significantly
  better than a no-exposure control group; toddlers exposed to an *unfamiliar* character did not show this gain; within
  the familiarised group, toddlers who nurtured the character during play had higher seriation scores —
  [Georgetown CDMC](https://cdmc.georgetown.edu/?p=1552); [Media Psychology DOI](https://informahealthcare.com/doi/full/10.1080/15213269.2013.783774)
  (pagination differs between citations; verify before formal citation).
- Calvert, Putnam, Aguiar, Ryan, Wright, Liu & Barba (2020, *Child Development*, DOI 10.1111/cdev.13341): 217 children aged
  3–6, three year-long studies, a prototype intelligent character (based on a commercial TV character) that answered
  children by voice, teaching the add-1 rule. Children with stronger emotional feelings for the character and more math
  talk with it gave "quicker, more accurate math responses"; transfer to physical objects was better with an embodied
  character than with a non-character voice-over, and when the character gave socially contingent replies, an effect
  mediated by math talk — [EurekAlert/SRCD](https://www.eurekalert.org/news-releases/917840);
  [Georgetown College](https://college.georgetown.edu/news-story/study-finds-childrens-math-learning-improves-by-interacting-with-intelligent-characters/).
- Caveats from the same study: sample largely European American from college-educated families; one concept (add-1);
  associations rather than clean causal effects for the bond measures; Calvert noted it would be "really expensive" to
  build and that voice recognition struggles with small children — [EurekAlert](https://www.eurekalert.org/news-releases/917840);
  [EdWeek 2019](https://edweek.org/leadership/digital-dora-the-explorer-helps-young-children-learn-math-study-finds/2019/12).
- Story Visit (Nokia Research / Cooney Center): a familiar character asks dialogic-reading questions during remote story
  time and models the technique for the adult ("scaffolds to scaffold") — [Takeuchi & Stevens 2011](https://joanganzcooneycenter.org/wp-content/uploads/2011/12/jgc_coviewing_desktop.pdf).
- Narrative as a gamification moderator (Sailer & Homner 2020) is already covered in the 7–10 report.
- Radesky et al. (2022) coded "parasocial relationship pressure" (characters urging the child to keep playing) in about a
  quarter of apps for 3–5-year-olds — already covered in the toddler report; [JAMA Netw Open](https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2793493).

### Inferences
- One stable original guide character per child (or one shared character with per-child memory), introduced and kept
  constant over months: familiarity itself seems to be part of the learning effect (Gola 2013), so the character should
  not be swapped often or multiplied.
- Nurturing play: give the 3-year-old small ways to care for the character (water its flower, give it a hat), since
  nurturing predicted learning in Gola 2013; keep it short and never conditional on playing more.
- Contingency without speech recognition: the app cannot (and, by project rule 4, should not) send the child's voice to a
  cloud recogniser; contingency can come from the child's taps and history — the character reacts to *what she just did*
  and *what she did last time*, with pre-recorded or local speech.
- Embodiment: the character should be visibly present and "do" the demonstration (consistent with the toddler report's
  "visible hand" finding).
- Boundary: the character may greet, model, encourage the strategy and say goodbye warmly; it must never express
  sadness at leaving, ask the child to stay, or say it will be lonely (Radesky's parasocial pressure). The end-of-session
  line should make stopping the character's idea (« Le jardin a besoin de dormir, à demain! »).
- Narrative arc: a light, ongoing story (the garden through the seasons) gives return a reason (curiosity about the next
  chapter) without obligation; new chapters unlock through mastery, not daily attendance (inference).

### Gaps
- Calvert, Richards & Kent's work on *personalised* interactive characters for toddlers was surfaced only in a search
  summary ("children who played with the personalised toy, but not the impersonal one, outperformed controls"); the
  primary paper was not read, so it is not cited as a finding.
- No study was found on whether parasocial bonds increase *voluntary return* to a learning app (the outcomes measured were
  learning and accuracy).
- No study was found on parasocial effects for 7–10-year-olds specifically.

## 5. Evidence from well-studied apps and programmes (Khan Academy Kids, DragonBox, Sesame, PBS KIDS, JME)

### Takeaway
The programmes with the strongest outcome evidence share three traits: short daily doses (about 13–30 minutes),
a parent or adult in the loop, and a curriculum with research-based design. Game-like algebra (DragonBox) shows that
strong engagement does not guarantee transfer to standard notation. JME research gives seven concrete design principles
for co-play, including differentiated roles and guidance for the adult.

### Cited Findings
- Khan Academy Kids RCT (UMass Amherst, D. Arnold; peer-reviewed in *Journal of Children and Media*): preschoolers
  randomly assigned to use the app at home vs non-literacy apps; on the Test of Preschool Early Literacy the app group rose
  from the 34th to the 47th percentile (effect size .72), the comparison group barely changed; average use was 13 minutes a
  day — [Khan Academy blog](https://blog.khanacademy.org/khan-academy-kids-improves-pre-literacy-skills-in-preschoolers-research-confirms/);
  parents were asked to encourage about 20 minutes a day and reported better skills at teaching literacy at home —
  [UMass](https://www.umass.edu/news/article/new-educational-app-shows-promise); [EdWeek 2020](https://www.edweek.org/leadership/khan-app-boosted-early-literacy-parent-teaching-in-small-trial/2020/05).
  Sources differ on duration (10 weeks vs three months), and the first trial had only 50 children from high-poverty
  families; much of the reporting is from Khan Academy itself.
- PBS KIDS / Ready To Learn (WestEd, 2015): children and family members used suites of PBS KIDS digital math activities
  30 minutes a day, 4 days a week, with weekly parent meetings; children's TEMA-3 scores ended significantly higher than the
  comparison group, parents' awareness and support of math learning increased, and low-income children improved as much
  as more affluent peers — [WestEd](https://www.wested.org/resources/learning-with-pbs-kids/);
  [WestEd R&D Alert](https://www.wested.org/research/digital-media-family-engagement-gains-in-early-math-learning/).
  Sample sizes and effect sizes were not available in the pages read.
- Sesame Street international co-productions meta-analysis (Mares & Pan 2013): 24 studies, >10,000 children, 15 countries;
  positive effects on literacy/numeracy, world knowledge and social reasoning; average viewer–non-viewer gap about 11.6
  percentile points; commissioned by Sesame Workshop — [UW–Madison](https://ls.wisc.edu/news/uw-madison-analysis-shows-learning-impact-of-sesame-street-around-the-world);
  [PDF](https://s3.documentcloud.org/documents/24679693/mares-pan-2013-sesame-street-meta-analysis.pdf).
- DragonBox: an AERA Open (2023) study with an analytic sample of 1,850 found higher post-test scores for DragonBox 12+
  than an active control — [DOAJ/AERA Open](https://doaj.org/article/28d05a10d8ea487f80d0c3b6811e3e9d); a CMU study (Long &
  Aleven 2014) found DragonBox players did poorly on standard equation-solving compared with an intelligent tutor,
  possibly because the game prompts steps the student should learn to plan — [CMU](https://www.cmu.edu/homepage/computing/2014/spring/fun-and-games.shtml);
  a WPI study of 253 7th-graders suggested the game alone may not be enough — [core.ac.uk](https://core.ac.uk/download/187128942.pdf).
- Joint media engagement design principles (Takeuchi & Stevens 2011): (1) kid-driven — build on the child's interests and
  make them visible to the adult; (2) multiple planes of engagement — content that engages both child and adult;
  (3) differentiation of roles matched to maturity, working toward a common goal, which reduces controlling language;
  (4) "scaffolds to scaffold" — light guidance for the adult, subtle enough not to feel like a lesson; (5) previous/next —
  link to past experiences and inspire later activity; (6) co-creation; (7) fit with family routines —
  [PDF](https://joanganzcooneycenter.org/wp-content/uploads/2011/12/jgc_coviewing_desktop.pdf).
- JME conditions for productive co-use include mutual engagement (neither partner bored nor there out of obligation) and
  "focus on content, not control" (minimal « Don't touch! », no jockeying for the controls) — [same PDF](https://joanganzcooneycenter.org/wp-content/uploads/2011/12/jgc_coviewing_desktop.pdf).
- Sesame's *Electric Racer* co-play case: the child drives and reads target words, the parent unscrambles them; the team
  earns more points when working together; voice-over instructions were not enough for parents to understand their role,
  but a short interactive video tutorial establishing roles led "almost 100%" of participants to engage actively —
  [same PDF](https://joanganzcooneycenter.org/wp-content/uploads/2011/12/jgc_coviewing_desktop.pdf).
- Hirsh-Pasek et al. (2015) four pillars: already in the 7–10 report — [APS](https://www.psychologicalscience.org/index.php/publications/educational-apps.html).

### Inferences
- Dose: the best-evidenced programmes used 13–30 minutes a day, several days a week. For this family, about 10 minutes
  for the 3-year-old and 15–20 minutes for Melina, 4–5 days a week, is consistent with the evidence (inference).
- Sibling co-play mode, Electric Racer style: Melina (reader) and her brother (pre-reader) share one goal in the garden;
  he taps pictures he hears, she reads the word or counts; the garden grows more when both act. This uses differentiated
  roles and multiple planes of engagement and turns her into a "guide", which also exercises her skill (inference; no
  sibling-tutoring study was read here).
- Parent role clarity: a 10-second interactive role intro, plus one "conversation card" per session for the parent
  (« Demandez-lui comment elle a trouvé… »), instead of long instructions.
- Transfer bridge (DragonBox lesson): game representations (seeds, baskets) must explicitly fade into the school notation
  (numbers, written words) the child will see at school, or engagement may not become transferable skill.

### Gaps
- No independent efficacy study of Khan Academy Kids for school-aged children (6–8) was found.
- No published data on session lengths, return rates or retention design in Khan Academy Kids or PBS KIDS apps were found.
- Effect sizes and sample sizes for the WestEd PBS KIDS study were not available in the pages read.

## 6. Healthy return habits: session length, natural stopping points, daily rituals vs streaks, and patterns to avoid

### Takeaway
For 3–5 the CPS/WHO/AAP one-hour total ceiling (covered in the toddler report) leaves about 10 minutes for this app;
for school-aged children the CPS gives *no* fixed limit and stresses quality, co-viewing and protecting sleep,
physical activity and family time. Return should come from a predictable, gentle ritual and genuine curiosity, never
from loss aversion (streaks), variable-ratio rewards (loot boxes, mystery boxes), parasocial pressure or blocked exits.
The UK Children's Code explicitly asks services to nudge young children *toward* breaks and to provide pause-and-save.

### Cited Findings
- CPS (2019, reaffirmed 2025), "Digital media: Promoting healthy screen use in school-aged children and adolescents"
  (ages 5–12 and teens): no specific time limits for school-aged children; how screens are used matters as much as how much;
  high-quality programming co-viewed with family can be educational; school, physical activity, sleep and family meals
  should come before devices; parents should be involved and model their own use — [CPS position](https://www.cps.ca/en/documents/position/digital-media);
  [CPS media release](https://www.cps.ca/en/media/promoting-healthy-screen-use-in-children-and-teens).
- UK ICO Age Appropriate Design Code, standard 13 (nudge techniques): for ages 0–5, 6–9 and 10–12, services should
  "nudge towards wellbeing enhancing behaviours (such as taking breaks)" and "provide tools to support wellbeing enhancing
  behaviours (such as mid-level pause and save features)"; services "should not exploit unconscious psychological
  processes"; for 0–5 "avoid explanations – present as rules to protect and help"; for 6–9 "provide simple explanations of
  functionality and inherent risk" — [ICO standard 13](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/).
  The ICO audit toolkit also asks organisations to consider commercial "dark nudges" — [ICO audit toolkit](https://ico.org.uk/for-organisations/advice-and-services/audits/data-protection-audit-framework/toolkits/age-appropriate-design/nudge-techniques/).
- 5Rights *Disrupted Childhood* (2018, updated 2023) lists persuasive-design features that extend use, including
  auto-play, auto-suggestion, likes, notifications, buzzes, pings and streaks, and argues responsibility should not rest
  mainly on children and parents — [5Rights 2023 PDF](https://5rightsfoundation.com/uploads/Disrupted-Childhood-2023-v2.pdf);
  [5Rights summary](https://5rightsfoundation.com/in-action/disrupted-childhood-the-cost-of-persuasive-design-2023.html).
- Loot boxes / variable-ratio rewards: loot-box purchasing is associated with problem-gambling scores (PGSI), an
  association replicated in around a dozen studies, but all are cross-sectional and causality is unresolved; loot boxes are
  argued to exploit the variable-ratio reinforcement schedule used in gambling — [Zendle et al., White Rose](https://eprints.whiterose.ac.uk/156876/);
  [UK Gambling Commission ABSG advice](https://www.gamblingcommission.gov.uk/print/lootboxes-advice-to-the-gambling-commission-from-absg).
  94.9% of iPhone games with loot boxes were rated suitable for ages 12+ — [same Zendle paper](https://eprints.whiterose.ac.uk/156876/).
- Broken-streak messaging drives disengagement and people will pay attention (watch ads) to repair streaks — [Silverman & Barasch 2023](https://www.psychologytoday.com/us/blog/ulterior-motives/202306/how-broken-streaks-sap-motivation).
- Already covered in prior reports (not repeated): Radesky et al. 2022 prevalence of manipulative design in apps for
  3–5-year-olds (parasocial pressure, time pressure, navigation constraints, lures); Hiniker 2018 autoplay; Cooney Center
  2018 on natural stopping points; CPS/WHO/AAP one-hour ceiling for 2–5.
- Mid-level pause/save and a predictable end support self-regulation (ICO above; Cooney Center 2018 in the toddler report).

### Inferences
Patterns to use (all inferences grounded in the sources above):
- **Fixed, visible session plan:** « Aujourd'hui : 3 graines » for the 3-year-old (≈10 min), 4–5 for Melina (≈15–20
  min); when done, the session closes with a recap and the garden "goes to sleep" (toddler report). No « Encore? »
  button; a free-play area (art studio) can remain available but outside the learning loop and inside the parent cap.
- **Gentle daily ritual instead of a streak:** the same opening (the guide waters the garden and says what grew since last
  time) and the same closing; a *non-breakable* counter (« 12 jours ce mois-ci »), never a broken state, never a
  "come back tomorrow or lose…" message.
- **Pause and save anywhere:** leaving mid-session keeps progress; returning resumes without penalty (ICO standard 13).
- **Break nudge:** after the set, the character suggests an off-screen activity (« Va chercher trois choses rondes »);
  for 0–5, present as a rule (« Le jardin se repose »), for 6–9 with a simple reason (« Ton cerveau range ce que tu as
  appris pendant que tu joues dehors »), following the ICO age-band wording.
- **Return driver = curiosity + competence:** a visible "next chapter" or a seedling that will bloom after the next
  confirmed review, shown without countdowns.
- **No notifications** to the child (the app is local; keep it that way).

Patterns to avoid, with their basis:
- Breakable streaks, streak freezes, repair mechanics — Silverman & Barasch 2023; 5Rights.
- Mystery boxes, random-rarity rewards, spinning wheels, "open your gift" animations with variable value — variable-ratio
  schedule / loot-box literature (Zendle; ABSG); Radesky "lures".
- Rewards announced in advance for playing/finishing (coins, stars as currency, locked badge grids) — Deci 1999,
  engagement-contingent d = −0.43 in children.
- Characters that plead, look sad or say they will miss the child when she leaves — Radesky 2022 parasocial pressure.
- Countdown timers, "only today" events, limited-time items — Radesky 2022 time pressure; ICO standard 13.
- Autoplay into the next activity, hidden or delayed exits — Hiniker 2018; Radesky 2022 navigation constraints.
- Fabricated near-wins / suspense manipulation — inference from Lomas 2017 (near-wins motivate) and the gambling literature.
- Leaderboards and sibling ranking (comparing Melina with her brother) — Corpus & Lepper 2007 (7–10 report); Bai et al. 2020 anxiety/jealousy.
- Session-extending "one more?" prompts and pulsing buttons — Radesky 2022 lures; ICO standard 13.

### Gaps
- No study was found that gives an evidence-based optimal session length for 6–10-year-olds in learning apps; the CPS
  explicitly declines to set limits for this age.
- No study was found that tests "daily ritual" designs versus streaks in children.
- Loot-box evidence is on older children/adults and is cross-sectional; nothing was found on mystery rewards in apps for
  under-10s specifically.

## 7. Differences between 3–5 (pre-readers) and 6–10 (readers): audio-first, celebration style, choice, social comparison

### Takeaway
Direct comparative evidence is thin; the clearest age differences in the sources read are that rewards for engagement
hurt children more than adults, praise does not raise children's free-choice motivation, very young children learn
better from familiar, embodied, contingent characters and with an adult beside them, and regulators expect rules
(not explanations) for 0–5 and simple explanations for 6–9. Design for 3–5 should be character- and adult-mediated,
audio-first and ritualised; for 6–10, more autonomy, readable mastery maps and self-comparison, with explanations of
why the app stops.

### Cited Findings
- Tangible rewards were more detrimental, and verbal rewards less enhancing, for children than for college students —
  [Deci, Koestner & Ryan 1999](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf).
- Toddlers learned from a familiar character but not an unfamiliar one (Gola et al. 2013); 3–6-year-olds transferred
  better with an embodied, socially contingent character than with a voice-over (Calvert et al. 2020) —
  [Georgetown CDMC](https://cdmc.georgetown.edu/?p=1552); [EurekAlert](https://www.eurekalert.org/news-releases/917840).
- ICO age bands: 0–5 "present as rules to protect and help"; 6–9 "simple explanations of functionality and inherent risk";
  10–12 "encourage conscious decision making" — [ICO standard 13](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/).
- CPS distinguishes preschoolers (one-hour ceiling, toddler report) from school-aged children 5–12 (no fixed limit, quality
  and co-viewing) — [CPS school-aged position](https://www.cps.ca/en/documents/position/digital-media).
- JME: the 3–10 age range is the target of the JME design guide; Electric Racer gives the child the reading role and the
  adult a supporting role — [Takeuchi & Stevens 2011](https://joanganzcooneycenter.org/wp-content/uploads/2011/12/jgc_coviewing_desktop.pdf).
- In a study of dialogic reading with 3- and 5-year-olds, print books produced more dialogic, content-focused talk than
  electronic console books, which produced more behaviour-focused talk (Parish-Morris et al., reported in the JME guide) —
  [same PDF](https://joanganzcooneycenter.org/wp-content/uploads/2011/12/jgc_coviewing_desktop.pdf).
- Earlier-covered age points (not repeated): touch/mouse limits and 2 cm targets for under-5s, slower speech, faster
  hints for 3-year-olds (toddler report); social-comparison praise harm and process praise for school-age (7–10 report).

### Inferences
| Design element | 3–5 (pre-reader, e.g. the 3-year-old) | 6–10 (reader, e.g. Melina, 7) |
|---|---|---|
| Instructions | Audio-first, recorded voice, one instruction at a time, with the character demonstrating | Short text plus audio on demand; written goals she can re-read |
| Choice | 2 big picture choices (which seed first; which animal friend) | 3–4 choices, plus opt-in « défi » and order of activities; she can set a small goal |
| Progress display | A garden that physically changes; no numbers | Per-skill map with plain-language mastery states; comparison with her own past only |
| Celebration | Short, identical, calm ritual; the character hops; specific spoken phrase | Specific strategy feedback; bigger celebration only for confirmed mastery or overcome weakness |
| Character role | Familiar, nurturable companion who models and plays alongside | Guide/coach that recalls her strategies and asks « Comment as-tu trouvé? » |
| Stopping | Presented as a rule (« Le jardin dort ») | A rule plus a simple reason; she may see her plan for the session |
| Social | Adult beside the child; parent role cards | Co-play with parent; "guide" role for her little brother; never ranking between siblings |
| Rewards | Unannounced decorative surprises only | Same; mastery-linked garden growth; no currency or shop |

### Gaps
- No study directly comparing reward or celebration styles between 3–5 and 6–10 in learning apps was found.
- Evidence on when children begin to engage in spontaneous social comparison in apps (and how sibling co-play affects
  the younger child's motivation) was not found in this search.
- No research was found on French-language (or Québec-French) children's app engagement specifically.
