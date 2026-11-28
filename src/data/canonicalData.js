import { COLORS, NODE_COORDS } from './coordinates.js';

export const WORLDS = {
  ALL: {
    id: 'ALL',
    label: 'ALL WORLDS',
    shortLabel: 'ALL',
    newcomerLabel: 'ALL WORLDS',
    newcomerShortLabel: 'ALL',
    color: COLORS.ORIGIN,
    colorHex: '#F5F7FA',
    subtitle: 'Triquetra & Origin Axis',
    description: 'The complete twin 33-year causal knot braided around the fractured Origin timeline.'
  },
  ADAM: {
    id: 'ADAM',
    label: 'ADAM',
    shortLabel: 'ADAM',
    newcomerLabel: 'WORLD A (GOLD)',
    newcomerShortLabel: 'WORLD A',
    color: COLORS.ADAM,
    colorHex: '#E5A93C',
    subtitle: 'Sic Mundus Creatus Est',
    description: 'Left-handed 6-ring helical loop driven by Jonas Kahnwald toward annihilation.'
  },
  EVA: {
    id: 'EVA',
    label: 'EVA',
    shortLabel: 'EVA',
    newcomerLabel: 'WORLD B (CYAN)',
    newcomerShortLabel: 'WORLD B',
    color: COLORS.EVA,
    colorHex: '#7CC6FE',
    subtitle: 'Erit Lux',
    description: 'Chirally mirrored right-handed loop preserved by Martha Nielsen to sustain their son.'
  },
  ORIGIN: {
    id: 'ORIGIN',
    label: 'ORIGIN',
    shortLabel: 'ORIGIN',
    newcomerLabel: 'ORIGIN AXIS',
    newcomerShortLabel: 'ORIGIN',
    color: COLORS.ORIGIN,
    colorHex: '#F5F7FA',
    subtitle: 'Linear Timeline · 08.11.1971',
    description: 'The true, unbroken world shattered by H.G. Tannhaus in his 1986 Winden bunker.'
  },
  LOOPHOLE: {
    id: 'LOOPHOLE',
    label: 'QUANTUM LOOPHOLE',
    shortLabel: 'LOOPHOLE',
    newcomerLabel: 'QUANTUM SPLIT',
    newcomerShortLabel: 'LOOPHOLE',
    color: COLORS.LOOPHOLE,
    colorHex: '#D8E8FF',
    subtitle: 'June 27, 2020 · Apocalypse Split',
    description: 'The split-second suspension of cause and effect where realities branch and can be severed.'
  }
};

export const TIMELINE_YEARS = ['ALL', '1888', '1921', '1953', '1971', '1986', '2019', '2020', '2052'];

export const TIMELINE_EVENTS = [
  {
    id: 'evt-1888-sic-mundus',
    year: '1888',
    date: '1888',
    newcomerDate: '1888',
    world: 'ADAM',
    timeline: 'ADAM · 33-YEAR LOOP',
    newcomerTimeline: 'WORLD A · 33-YEAR CYCLE',
    title: 'Stranger Jonas & the 1888 Arrival',
    newcomerTitle: 'Early Travelers Stranded in 1888',
    summary:
      'Stranded in 1888 with Bartosz, Magnus, and Franziska, Jonas begins founding Sic Mundus and building the dark-matter apparatus.',
    newcomerSummary:
      'Travelers thrown back 132 years begin constructing a secret underground society to control the 33-year time cycle.',
    nodeId: 'jonas',
    chapterIndex: 2
  },
  {
    id: 'evt-1921-sic-mundus',
    year: '1921',
    date: '21.06.1921',
    newcomerDate: '1921',
    world: 'ADAM',
    timeline: 'ADAM · 33-YEAR LOOP',
    newcomerTimeline: 'WORLD A · 33-YEAR CYCLE',
    title: 'Creation of the Sic Mundus Passage',
    newcomerTitle: 'The Cave Passage Carved Beneath Town',
    summary:
      'Noah and young Jonas carve the Winden cave passage beneath the church as Adam directs the first apocalypse cycle from 1921.',
    newcomerSummary:
      'A tunnel beneath Winden’s caves links 1953, 1986, and 2019—allowing people to cross 33-year boundaries.',
    nodeId: 'noah_agnes',
    chapterIndex: 2
  },
  {
    id: 'evt-1953-exile',
    year: '1953',
    date: '10.11.1953',
    newcomerDate: '1953',
    world: 'ADAM',
    timeline: 'ADAM · 33-YEAR LOOP',
    newcomerTimeline: 'WORLD A · 33-YEAR CYCLE',
    title: 'Ulrich Trapped in 1953 · Tronte’s Arrival',
    newcomerTitle: 'A Detective Trapped 66 Years in the Past',
    summary:
      'Ulrich Nielsen crosses to 1953 pursuing Helge and is institutionalized, while Agnes arrives with young Tronte—fathered by the Unknown.',
    newcomerSummary:
      'Trying to stop a crime before it happens, a modern investigator gets trapped in 1953—unwittingly becoming part of history.',
    nodeId: 'ulrich',
    chapterIndex: 2
  },
  {
    id: 'evt-1971-bridge',
    year: '1971',
    date: '08.11.1971',
    newcomerDate: '08.11.1971',
    world: 'ORIGIN',
    timeline: 'ORIGIN LINEAR AXIS',
    newcomerTimeline: 'ORIGIN TIMELINE · ROOT',
    title: 'Rainy Bridge Crash — Marek, Sonja & Charlotte',
    newcomerTitle: 'One Rainy Night on a Bridge',
    summary:
      'On November 8, 1971, Marek, Sonja, and baby Charlotte Tannhaus die in a head-on bridge collision—the singular grief that triggers the Knot.',
    newcomerSummary:
      'An unbearable loss on a rain-lashed bridge becomes the hidden emotional seed for an entire multiverse of paradoxes.',
    nodeId: 'marek_sonja',
    chapterIndex: 0
  },
  {
    id: 'evt-1986-bunker',
    year: '1986',
    date: '21.06.1986',
    newcomerDate: '1986',
    world: 'ORIGIN',
    timeline: 'ORIGIN → TWIN SPLIT',
    newcomerTimeline: 'ORIGIN → FRACTURE POINT',
    title: 'Tannhaus Activates the Bunker Machine',
    newcomerTitle: 'An Experiment Tears Reality in Two',
    summary:
      'Fifteen years after 08.11.1971, H.G. Tannhaus fires his apparatus in the Winden bunker, splitting the Origin world into Adam’s and Eva’s realities.',
    newcomerSummary:
      'An underground machine built out of grief shatters one linear timeline into two mirrored, endlessly repeating 33-year loops.',
    nodeId: 'tannhaus',
    chapterIndex: 1
  },
  {
    id: 'evt-1986-unknown',
    year: '1986',
    date: '21.06.1986',
    newcomerDate: '1986',
    world: 'EVA',
    timeline: 'ADAM & EVA · SYNCHRONIZED',
    newcomerTimeline: 'WORLD A & B · SYNCHRONIZED',
    title: 'The Unknown Triggers the Power Plant Incident',
    newcomerTitle: 'A Hidden Bloodline Locks Both Loops',
    summary:
      'Simultaneously in both fractured worlds, the Unknown opens the volume-control valve at Winden’s nuclear plant, releasing the cesium-137 God Particle.',
    newcomerSummary:
      'An anomaly existing simultaneously across both mirror worlds triggers the energy leak that fuels every 33-year time jump.',
    nodeId: 'unknown',
    chapterIndex: 2
  },
  {
    id: 'evt-1986-mikkel',
    year: '1986',
    date: '04.11.1986',
    newcomerDate: '1986',
    world: 'ADAM',
    timeline: 'ADAM · 33-YEAR LOOP',
    newcomerTimeline: 'WORLD A · 33-YEAR CYCLE',
    title: 'Mikkel Disappears into 1986',
    newcomerTitle: 'A Missing Boy Rewrites His Own Family',
    summary:
      'Young Mikkel Nielsen is guided through the cave passage into 1986, growing up as Michael Kahnwald to become Jonas’s bootstrap father.',
    newcomerSummary:
      'A child vanishes in 2019 and wakes up in 1986, growing up inside the past—creating a family tree with no beginning.',
    nodeId: 'mikkel',
    chapterIndex: 2
  },
  {
    id: 'evt-2019-michael',
    year: '2019',
    date: '21.06.2019',
    newcomerDate: '2019',
    world: 'ADAM',
    timeline: 'ADAM · 33-YEAR LOOP',
    newcomerTimeline: 'WORLD A · 33-YEAR CYCLE',
    title: 'Michael Kahnwald’s Letter & Cave Awakening',
    newcomerTitle: 'A Sealed Letter Starts the Journey',
    summary:
      'Michael dies by suicide on June 21, 2019, setting Jonas onto the 33-year path that leads through Winden’s caves and across every era.',
    newcomerSummary:
      'A boy in a bright yellow jacket discovers a locked letter and steps toward the caves, unaware his choices repeat every 33 years.',
    nodeId: 'mikkel',
    chapterIndex: 2
  },
  {
    id: 'evt-2019-eva-mirror',
    year: '2019',
    date: '04.11.2019',
    newcomerDate: '2019',
    world: 'EVA',
    timeline: 'EVA · MIRRORED LOOP',
    newcomerTimeline: 'WORLD B · MIRRORED CYCLE',
    title: 'Eva’s World Mirror Cycle Begins',
    newcomerTitle: 'A Mirrored World Where Everything Flips',
    summary:
      'In Eva’s chirally mirrored timeline, Martha inherits the golden orb and Erit Lux preserves the knot to ensure the Unknown’s birth.',
    newcomerSummary:
      'A second, chirally inverted universe mirrors the first—one side fighting to destroy the loop, the other fighting to keep it alive.',
    nodeId: 'martha',
    chapterIndex: 2
  },
  {
    id: 'evt-2019-origin-dinner',
    year: '2019',
    date: '2019 (RESTORED)',
    newcomerDate: 'RESTORED',
    world: 'ORIGIN',
    timeline: 'ORIGIN LINEAR AXIS',
    newcomerTimeline: 'ORIGIN TIMELINE · HEALED',
    title: 'The Dinner Table & Yellow-Jacket Déjà Vu',
    newcomerTitle: 'A Quiet Dinner & a Faint Déjà Vu',
    summary:
      'With the Knot dissolved, Regina, Hannah, Katharina, Peter, and the Wöllers dine in peace—and Hannah whispers that "Jonas" is a beautiful name.',
    newcomerSummary:
      'Once the twin paradoxes vanish, only people born outside the loop remain—sharing a quiet meal with a fleeting memory of yellow rainlight.',
    nodeId: 'hannah',
    chapterIndex: 4
  },
  {
    id: 'evt-2020-loophole',
    year: '2020',
    date: '27.06.2020',
    newcomerDate: '2020',
    world: 'LOOPHOLE',
    timeline: 'QUANTUM LOOPHOLE SPLIT',
    newcomerTimeline: 'QUANTUM LOOPHOLE · APEX',
    title: 'Apocalypse & Quantum Loophole Branching',
    newcomerTitle: 'The Microsecond Time Stands Still',
    summary:
      'In the microsecond time freezes on June 27, 2020, Eva splits Martha’s timeline while Claudia steps outside determinism to discover the Origin world.',
    newcomerSummary:
      'At the exact instant of catastrophe, cause and effect pause for a fraction of a second—opening a quantum loophole to escape the cycle.',
    nodeId: 'claudia',
    chapterIndex: 3
  },
  {
    id: 'evt-2052-charlotte',
    year: '2052',
    date: '2052 → 1971',
    newcomerDate: '2052',
    world: 'ADAM',
    timeline: 'ADAM · BOOTSTRAP ARC',
    newcomerTimeline: 'WORLD A · BOOTSTRAP PARADOX',
    title: 'Post-Apocalyptic Ruin & Bootstrap Extraction',
    newcomerTitle: 'A Mother & Daughter Who Birth Each Other',
    summary:
      'From the dead zone of 2052/2053, adult Elisabeth and Charlotte steal infant Charlotte backward in time, closing the mother-daughter paradox.',
    newcomerSummary:
      'Across a ruined future and a distant past, two people become each other’s own parent—an impossible loop that can only exist inside the knot.',
    nodeId: 'charlotte_elisabeth',
    chapterIndex: 2
  },
  {
    id: 'evt-2052-revelation',
    year: '2052',
    date: '2053 / 1971 BRIDGE',
    newcomerDate: '2052+',
    world: 'LOOPHOLE',
    timeline: 'LOOPHOLE → 1971 BRIDGE',
    newcomerTimeline: 'QUANTUM SOLUTION',
    title: 'Claudia Reveals the Origin World to Adam',
    newcomerTitle: 'Tracing the Knot Outside Itself',
    summary:
      'Claudia confronts Adam after his failed apocalypse and proves that only intervening on the 08.11.1971 bridge can unmake the knot.',
    newcomerSummary:
      'One observer uses the quantum pause across countless loops to map the true third world—proving the cycle cannot be broken from inside.',
    nodeId: 'claudia',
    chapterIndex: 3
  },
  {
    id: 'evt-1971-angels',
    year: '1971',
    date: '08.11.1971',
    newcomerDate: '08.11.1971',
    world: 'ORIGIN',
    timeline: 'ORIGIN INTERVENTION',
    newcomerTimeline: 'THE FINAL INTERVENTION',
    title: 'Two Angels Turn Marek & Sonja Back',
    newcomerTitle: 'Two Strangers Prevent One Tragedy',
    summary:
      'Jonas and Martha step onto the rainy 1971 road, convincing Marek and Sonja to turn back to Tannhaus—collapsing Adam’s and Eva’s worlds into golden dust.',
    newcomerSummary:
      'Stepping onto the rainy bridge before the crash, two visitors from the fractured worlds stop the tragedy—dissolving both universes into light.',
    nodeId: 'marek_sonja',
    chapterIndex: 4
  }
];

export const EVENT_MAP = Object.fromEntries(TIMELINE_EVENTS.map((evt) => [evt.id, evt]));

export const CHAPTERS = [
  {
    id: 'the-grief',
    step: '01',
    title: '1. The Grief — 08.11.1971',
    subtitle: 'Winden Bridge · The Origin Anchor',
    world: 'ORIGIN',
    timeline: 'ORIGIN LINEAR AXIS',
    years: ['1971'],
    description:
      'On a rain-lashed bridge on November 8, 1971, Marek, Sonja, and baby Charlotte Tannhaus die in a head-on crash—the singular wound that drives H.G. Tannhaus to split reality.',
    newcomer: {
      title: '1. One Rainy Night — 08.11.1971',
      subtitle: 'Zero Spoilers · The Hidden Origin Point',
      timeline: 'LINEAR TIMELINE · ANCHOR',
      years: ['1971'],
      description:
        'Every time-travel knot in DARK begins with a single quiet tragedy on a rainy bridge. Before any paradoxes exist, there is only one unbroken timeline—and one devastating night.',
      ctaLabel: 'NEXT: THE FRACTURE →'
    },
    camera: {
      position: [0.4, 2.1, 8.6],
      target: [0.8, 0.2, 0]
    },
    focusNodes: ['marek_sonja', 'tannhaus'],
    eventIds: ['evt-1971-bridge'],
    primaryNodeId: 'marek_sonja',
    activateMotif: false
  },
  {
    id: 'the-fracture',
    step: '02',
    title: '2. The Fracture — June 1986',
    subtitle: 'The Bunker Machine · [3.2, 0, 0]',
    world: 'ORIGIN',
    timeline: 'ORIGIN → ADAM & EVA SPLIT',
    years: ['1971', '1986'],
    description:
      'Attempting to rewrite 08.11.1971, Tannhaus activates his bunker apparatus in June 1986—annihilating the Origin world and spawning Adam’s and Eva’s mirrored 33-year cycles.',
    newcomer: {
      title: '2. The Fracture — Reality Splits in Two',
      subtitle: '1986 · Birth of Twin Universes',
      timeline: 'ORIGIN → WORLD A & WORLD B',
      years: ['1971', '1986'],
      description:
        'Fifteen years later, a desperate attempt to undo that night tears one linear timeline apart—splitting reality into a Gold universe and a mirrored Cyan universe.',
      ctaLabel: 'NEXT: TWIN LOOPS →'
    },
    camera: {
      position: [3.2, 2.4, 10.6],
      target: [3.2, 0.4, 0]
    },
    focusNodes: ['tannhaus', 'jonas', 'martha'],
    eventIds: ['evt-1986-bunker', 'evt-1986-unknown'],
    primaryNodeId: 'tannhaus',
    activateMotif: false
  },
  {
    id: 'the-twin-loops',
    step: '03',
    title: '3. The Twin Loops — Adam & Eva',
    subtitle: 'Triquetra Overview · 1888–2052 Cycles',
    world: 'ADAM',
    timeline: 'ADAM & EVA · 33-YEAR CYCLES',
    years: ['1888', '1921', '1953', '1986', '2019', '2052'],
    description:
      'Across 1888 to 2052, impossible bootstrap lineages—the Unknown, Charlotte and Elisabeth, and Mikkel—lock both worlds into self-sustaining grief.',
    newcomer: {
      title: '3. The 33-Year Bootstrap Trap',
      subtitle: '1888 to 2052 · Effects Without Causes',
      timeline: '6 INTERLOCKED 33-YEAR RINGS',
      years: ['1888', '1921', '1953', '1986', '2019', '2052'],
      description:
        'Every 33 years the lunar-solar cycle aligns, linking 1888 through 2052. Objects, secrets, and entire family trees loop back on themselves with no origin—trapping both worlds.',
      ctaLabel: 'NEXT: THE LOOPHOLE →'
    },
    camera: {
      position: [0, 4.4, 24.5],
      target: [0, 0.9, 0]
    },
    focusNodes: ['unknown', 'charlotte_elisabeth', 'mikkel'],
    eventIds: ['evt-1888-sic-mundus', 'evt-1921-sic-mundus', 'evt-1953-exile', 'evt-1986-mikkel', 'evt-2019-eva-mirror', 'evt-2052-charlotte'],
    primaryNodeId: 'unknown',
    activateMotif: false
  },
  {
    id: 'the-quantum-loophole',
    step: '04',
    title: '4. The Quantum Loophole — June 27, 2020',
    subtitle: 'Apex Convergence · [0, 5.4, 0]',
    world: 'LOOPHOLE',
    timeline: 'QUANTUM LOOPHOLE SPLIT',
    years: ['2020', '2052'],
    description:
      'During the fraction of a second time stands still at the apocalypse, Claudia Tiedemann traces the knot outside itself and reveals the third Origin world to Adam.',
    newcomer: {
      title: '4. The Quantum Loophole',
      subtitle: 'When Time Pauses for a Microsecond',
      timeline: 'APEX CONVERGENCE · ESCAPE VECTOR',
      years: ['2020', '2052'],
      description:
        'At the peak of the knot, time halts for a split second. That tiny flaw lets one observer step outside determinism and discover that both worlds are merely branches of a hidden third.',
      ctaLabel: 'NEXT: THE COLLAPSE →'
    },
    camera: {
      position: [0, 6.4, 10.4],
      target: [0, 5.2, 0]
    },
    focusNodes: ['claudia', 'jonas', 'martha'],
    eventIds: ['evt-2020-loophole', 'evt-2052-revelation'],
    primaryNodeId: 'claudia',
    activateMotif: false
  },
  {
    id: 'the-collapse',
    step: '05',
    title: '5. The Collapse — Two Angels on the Road',
    subtitle: '08.11.1971 · Sonja ↔ Jonas · Marek ↔ Martha',
    world: 'ORIGIN',
    timeline: 'ORIGIN INTERVENTION · RESTORED 2019',
    years: ['1971', '2019'],
    description:
      'Stepping through the passage onto the rainy 1971 road, Jonas and Martha appear as two angels to turn Marek and Sonja back—unmaking both worlds at their source.',
    newcomer: {
      title: '5. Unmaking the Knot at Its Source',
      subtitle: 'Heal the 1971 Night · Dissolve Twin Worlds',
      timeline: 'FINAL INTERVENTION',
      years: ['1971', '2019'],
      description:
        'You cannot fix a paradox from inside the loop. Only by stepping back onto that rainy road and stopping the original tragedy do both tangled worlds dissolve into golden embers.',
      ctaLabel: '✦ BREAK THE KNOT →'
    },
    camera: {
      position: [-3.1, 1.85, 7.2],
      target: [0.0, 0.35, 0.0]
    },
    focusNodes: ['marek_sonja', 'jonas', 'martha'],
    eventIds: ['evt-1971-angels', 'evt-2019-origin-dinner'],
    primaryNodeId: 'marek_sonja',
    activateMotif: true
  }
];

function nodeCoords(id) {
  const entry = NODE_COORDS[id];
  if (!entry) {
    throw new Error(`Missing NODE_COORDS entry for "${id}"`);
  }
  return entry;
}

export const NODES = [
  {
    id: 'marek_sonja',
    name: 'Marek, Sonja & Baby Charlotte',
    subtitle: 'The Origin Anchor · 08.11.1971',
    world: 'ORIGIN',
    worlds: ['ORIGIN'],
    timeline: 'ORIGIN LINEAR AXIS',
    eras: '1971',
    status: 'ORIGIN ANCHOR',
    dissolves: false,
    keyEvents: [
      { year: '1971', date: '08.11.1971', world: 'ORIGIN', label: 'Fatal bridge crash drives Tannhaus’s grief' },
      { year: '1971', date: '08.11.1971', world: 'ORIGIN', label: 'Turned back by Jonas & Martha to heal the timeline' }
    ],
    summary:
      'Marek, Sonja, and infant Charlotte Tannhaus were killed on Winden’s rainy bridge on November 8, 1971, shattering H.G. Tannhaus with grief. When Jonas and Martha appear as two angels on that road to turn them back, the entire twin-world knot ceases to exist.',
    newcomer: {
      name: 'The Rainy Bridge Family',
      shortName: 'Bridge Anchor',
      subtitle: 'Origin Anchor · 08.11.1971',
      timeline: 'ORIGIN TIMELINE · ROOT',
      eras: '1971',
      status: 'ORIGIN ANCHOR',
      summary:
        'A young family on a rain-soaked road in 1971 whose fate sits outside every time loop. Saving them removes the grief that created both parallel worlds.',
      keyEvents: [
        { year: '1971', date: '08.11.1971', world: 'ORIGIN', label: 'Original tragedy that shatters the linear timeline' },
        { year: '1971', date: '08.11.1971', world: 'ORIGIN', label: 'Intervention point where the knot can be healed' }
      ]
    },
    ...nodeCoords('marek_sonja'),
    edges: [
      { target: 'tannhaus', label: '08.11.1971 Grief Catalyst', isBootstrap: false },
      { target: 'jonas', label: 'Sonja ↔ Jonas Anagram', isBootstrap: false },
      { target: 'martha', label: 'Marek ↔ Martha Echo', isBootstrap: false }
    ],
    chainTo1971: ['marek_sonja']
  },
  {
    id: 'tannhaus',
    name: 'H.G. Tannhaus',
    subtitle: 'Clockmaker · 1986 Bunker Fracture',
    world: 'ORIGIN',
    worlds: ['ORIGIN', 'ADAM', 'EVA'],
    timeline: 'ORIGIN → TWIN SPLIT',
    eras: '1953 · 1971 · 1986',
    status: 'ORIGIN ANCHOR',
    dissolves: false,
    keyEvents: [
      { year: '1971', date: '08.11.1971', world: 'ORIGIN', label: 'Loses son Marek, Sonja, and infant Charlotte' },
      { year: '1986', date: '21.06.1986', world: 'ORIGIN', label: 'Fires bunker machine, fracturing reality into Adam & Eva' }
    ],
    summary:
      'Consumed by the loss of Marek, Sonja, and baby Charlotte on 08.11.1971, Tannhaus spent fifteen years building a machine in his Winden bunker to undo their deaths. Activating it in June 1986 annihilated his Origin timeline and fractured reality into Adam’s and Eva’s twin loops.',
    newcomer: {
      name: 'The Clockmaker',
      shortName: 'The Fracture',
      subtitle: '1986 Bunker Fracture Point',
      timeline: 'ORIGIN → TWIN SPLIT',
      eras: '1971 · 1986',
      status: 'FRACTURE CATALYST',
      summary:
        'A grieving physicist and clockmaker who builds a device in 1986 to rewrite 1971. Instead of saving his family, his experiment fractures reality into two mirrored loops.',
      keyEvents: [
        { year: '1971', date: '08.11.1971', world: 'ORIGIN', label: 'Suffers the loss that drives fifteen years of research' },
        { year: '1986', date: '1986', world: 'ORIGIN', label: 'Activates the bunker machine, splitting one world into two' }
      ]
    },
    ...nodeCoords('tannhaus'),
    edges: [
      { target: 'marek_sonja', label: '1971 Crash → 1986 Fracture', isBootstrap: false },
      { target: 'jonas', label: 'Splits Adam’s World', isBootstrap: false },
      { target: 'martha', label: 'Splits Eva’s World', isBootstrap: false }
    ],
    chainTo1971: ['tannhaus', 'marek_sonja']
  },
  {
    id: 'jonas',
    name: 'Jonas Kahnwald / Adam',
    subtitle: 'Sonja Anagram · Sic Mundus',
    world: 'ADAM',
    worlds: ['ADAM', 'LOOPHOLE'],
    timeline: 'ADAM · 33-YEAR HELIX',
    eras: '1888 · 1921 · 1986 · 2019 · 2052',
    status: 'BOOTSTRAP PARADOX — ERASED',
    dissolves: true,
    keyEvents: [
      { year: '1888', date: '1888', world: 'ADAM', label: 'Founds Sic Mundus after being stranded in the past' },
      { year: '2019', date: '21.06.2019', world: 'ADAM', label: 'Begins cycling across 1986, 1953, 1921, and 2052' },
      { year: '1971', date: '08.11.1971', world: 'ORIGIN', label: 'Crosses into Origin world with Martha to end the Knot' }
    ],
    summary:
      'Born only because Mikkel traveled to 1986 inside the post-1971 fracture, Jonas becomes Adam in a desperate attempt to annihilate the endless cycle. Carrying an anagram of Sonja’s name, he steps onto the 08.11.1971 bridge with Martha and dissolves as Marek and Sonja survive.',
    newcomer: {
      name: 'The Boy in the Yellow Jacket',
      shortName: 'World A Protagonist',
      subtitle: 'World A · Seeks to End the Loop',
      timeline: 'WORLD A · 33-YEAR HELIX',
      eras: '1888 · 1986 · 2019 · 2052',
      status: 'LOOP-BORN · ERASED',
      summary:
        'A teenager pulled into Winden’s caves whose own existence is a product of time travel. Determined to destroy the cycle, he learns the only way out requires erasing himself.',
      keyEvents: [
        { year: '1888', date: '1888', world: 'ADAM', label: 'Stranded in the 19th century, engineering time travel' },
        { year: '2019', date: '2019', world: 'ADAM', label: 'Enters the Winden caves after his father’s letter' }
      ]
    },
    ...nodeCoords('jonas'),
    edges: [
      { target: 'mikkel', label: 'Fathered via 1986 Displacement', isBootstrap: true },
      { target: 'martha', label: 'Twin Soul Across the Split', isBootstrap: false },
      { target: 'unknown', label: 'Fathers the Nielsen Origin', isBootstrap: true },
      { target: 'marek_sonja', label: 'Intervenes on 08.11.1971', isBootstrap: false }
    ],
    chainTo1971: ['jonas', 'mikkel', 'unknown', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'martha',
    name: 'Martha Nielsen / Eva',
    subtitle: 'Marek Echo · Erit Lux',
    world: 'EVA',
    worlds: ['EVA', 'LOOPHOLE'],
    timeline: 'EVA · MIRRORED HELIX',
    eras: '1953 · 2019 · 2020 · 2052',
    status: 'BOOTSTRAP PARADOX — ERASED',
    dissolves: true,
    keyEvents: [
      { year: '2019', date: '04.11.2019', world: 'EVA', label: 'Discovers the golden orb and mirrored Winden loop' },
      { year: '2020', date: '27.06.2020', world: 'LOOPHOLE', label: 'Splits across two branches at the Quantum Loophole' },
      { year: '1971', date: '08.11.1971', world: 'ORIGIN', label: 'Echoes Marek on the rainy bridge to save the Origin world' }
    ],
    summary:
      'Existing only inside the twin worlds split from Tannhaus’s 08.11.1971 grief, Martha becomes Eva to preserve the loop and protect her unborn son. Echoing Marek’s name, she crosses into the Origin world beside Jonas to turn Marek and Sonja back before the crash.',
    newcomer: {
      name: 'The Mirror Counterpart',
      shortName: 'World B Counterpart',
      subtitle: 'World B · Preserves the Mirror Loop',
      timeline: 'WORLD B · MIRRORED HELIX',
      eras: '2019 · 2020 · 2052',
      status: 'LOOP-BORN · ERASED',
      summary:
        'In the chirally flipped second universe, she carries the opposing half of the knot. Ultimately she joins her World A counterpart to heal the 1971 root.',
      keyEvents: [
        { year: '2019', date: '2019', world: 'EVA', label: 'Discovers the mirrored timeline in World B' },
        { year: '2020', date: '2020', world: 'LOOPHOLE', label: 'Branches across two quantum realities' }
      ]
    },
    ...nodeCoords('martha'),
    edges: [
      { target: 'unknown', label: 'Mothers the Origin Child', isBootstrap: true },
      { target: 'jonas', label: 'Split at June 27, 2020', isBootstrap: false },
      { target: 'claudia', label: 'Loophole Counter-Move', isBootstrap: false },
      { target: 'marek_sonja', label: 'Intervenes on 08.11.1971', isBootstrap: false }
    ],
    chainTo1971: ['martha', 'unknown', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'unknown',
    name: 'The Unknown',
    subtitle: 'Origin of the Nielsen Bloodline',
    world: 'EVA',
    worlds: ['EVA', 'ADAM'],
    timeline: 'CROSS-WORLD · ADAM & EVA',
    eras: '1953 · 1986 · 2019',
    status: 'BOOTSTRAP PARADOX — ERASED',
    dissolves: true,
    keyEvents: [
      { year: '1953', date: '1953', world: 'ADAM', label: 'Sires Tronte Nielsen with Agnes across both realities' },
      { year: '1986', date: '21.06.1986', world: 'EVA', label: 'Triggers the Winden nuclear plant incident in both worlds' }
    ],
    summary:
      'Conceived by Adam’s Jonas and Eva’s Martha across the fractured worlds, the Unknown fathers Tronte Nielsen in both realities and triggers the 1986 power plant incident. Because his entire existence depends on the split born from 08.11.1971, healing the bridge crash unmakes him.',
    newcomer: {
      name: 'The Cross-World Catalyst',
      shortName: 'Cross-World Nexus',
      subtitle: 'Bridges World A & World B',
      timeline: 'CROSS-WORLD · SYNCHRONIZED',
      eras: '1953 · 1986 · 2019',
      status: 'LOOP-BORN · ERASED',
      summary:
        'A figure born from the union of both fractured universes who enforces the exact events needed to keep both timelines locked in place.',
      keyEvents: [
        { year: '1986', date: '1986', world: 'EVA', label: 'Synchronizes the energy incident across both worlds' }
      ]
    },
    ...nodeCoords('unknown'),
    edges: [
      { target: 'ulrich', label: 'Sires Tronte → Ulrich Lineage', isBootstrap: true },
      { target: 'noah_agnes', label: 'Sires Tronte with Agnes', isBootstrap: true },
      { target: 'tannhaus', label: 'Sustains the 1986 Fracture', isBootstrap: false }
    ],
    chainTo1971: ['unknown', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'mikkel',
    name: 'Mikkel Nielsen / Michael',
    subtitle: '1986 Displacement · Kahnwald Root',
    world: 'ADAM',
    worlds: ['ADAM'],
    timeline: 'ADAM · 33-YEAR HELIX',
    eras: '1986 · 2019',
    status: 'BOOTSTRAP PARADOX — ERASED',
    dissolves: true,
    keyEvents: [
      { year: '1986', date: '04.11.1986', world: 'ADAM', label: 'Crosses cave passage from 2019 into 1986' },
      { year: '2019', date: '21.06.2019', world: 'ADAM', label: 'Leaves suicide letter triggering Jonas’s journey' }
    ],
    summary:
      'Led into the Winden caves to 1986, Mikkel grows up as Michael Kahnwald and dies by suicide so Jonas can be born. Because both he and the cave passage are artifacts of Tannhaus’s post-1971 machine, neither Mikkel nor Jonas ever exists in the Origin world.',
    newcomer: {
      name: 'The Displaced Child',
      shortName: '1986 Displaced',
      subtitle: '2019 → 1986 Time Displacement',
      timeline: 'WORLD A · 33-YEAR HELIX',
      eras: '1986 · 2019',
      status: 'LOOP-BORN · ERASED',
      summary:
        'A boy who vanishes in 2019 and grows up 33 years earlier in 1986—proving how a single jump through the caves entangles whole generations.',
      keyEvents: [
        { year: '1986', date: '1986', world: 'ADAM', label: 'Awakens 33 years before his disappearance' },
        { year: '2019', date: '2019', world: 'ADAM', label: 'Vanishes beside the Winden cave entrance' }
      ]
    },
    ...nodeCoords('mikkel'),
    edges: [
      { target: 'jonas', label: 'Bootstrap Father of Jonas', isBootstrap: true },
      { target: 'ulrich', label: 'Son of Ulrich & Katharina', isBootstrap: false }
    ],
    chainTo1971: ['mikkel', 'ulrich', 'unknown', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'ulrich',
    name: 'Ulrich Nielsen',
    subtitle: '1953 Exile · Nielsen Line',
    world: 'ADAM',
    worlds: ['ADAM', 'EVA'],
    timeline: 'ADAM · 33-YEAR HELIX',
    eras: '1953 · 1986 · 2019',
    status: 'BOOTSTRAP PARADOX — ERASED',
    dissolves: true,
    keyEvents: [
      { year: '1953', date: '10.11.1953', world: 'ADAM', label: 'Arrested in 1953 while hunting Helge Doppler' },
      { year: '1986', date: '1986', world: 'ADAM', label: 'Remains locked in the Winden psychiatric ward for 33 years' }
    ],
    summary:
      'Searching for missing Mikkel, Ulrich crosses to 1953 and is locked in an asylum for three decades while unknowingly tightening the knot. Descended from Tronte and the Unknown, Ulrich vanishes along with the entire post-1971 causal fracture.',
    newcomer: {
      name: 'The Detective in 1953',
      shortName: '1953 Exile',
      subtitle: 'Trapped 66 Years Back',
      timeline: 'WORLD A · 33-YEAR HELIX',
      eras: '1953 · 1986 · 2019',
      status: 'LOOP-BORN · ERASED',
      summary:
        'A father hunting for his missing son crosses two 33-year boundaries to 1953—only to be trapped in the past for the rest of his life.',
      keyEvents: [
        { year: '1953', date: '1953', world: 'ADAM', label: 'Stranded in 1953 while trying to alter the future' }
      ]
    },
    ...nodeCoords('ulrich'),
    edges: [
      { target: 'mikkel', label: 'Pursuit into 1953', isBootstrap: false },
      { target: 'martha', label: 'Father of Martha Nielsen', isBootstrap: false },
      { target: 'unknown', label: 'Grandson of the Unknown', isBootstrap: true }
    ],
    chainTo1971: ['ulrich', 'unknown', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'charlotte_elisabeth',
    name: 'Charlotte ↔ Elisabeth',
    subtitle: 'Mother–Daughter Bootstrap Loop',
    world: 'ADAM',
    worlds: ['ADAM', 'EVA'],
    timeline: 'ADAM · BOOTSTRAP ARC',
    eras: '1986 · 2019 · 2052',
    status: 'BOOTSTRAP PARADOX — ERASED',
    dissolves: true,
    keyEvents: [
      { year: '2019', date: '2019', world: 'ADAM', label: 'Charlotte mothers Elisabeth before the 2020 apocalypse' },
      { year: '2052', date: '2052 → 1971', world: 'ADAM', label: 'Elisabeth births Charlotte, taken back to H.G. Tannhaus' }
    ],
    summary:
      'Charlotte Doppler gives birth to Elisabeth, who in turn gives birth to Charlotte—a closed genetic paradox with no origin point outside the Knot. Forged inside the twin worlds spawned after 08.11.1971, their impossible loop dissolves the moment Marek and Sonja live.',
    newcomer: {
      name: 'The Mother ↔ Daughter Paradox',
      shortName: 'Bootstrap Loop',
      subtitle: 'Closed Genetic Infinity Loop',
      timeline: 'WORLD A · BOOTSTRAP ARC',
      eras: '1986 · 2019 · 2052',
      status: 'BOOTSTRAP PARADOX — ERASED',
      summary:
        'A textbook bootstrap paradox: two people who are each other’s own biological parent across eras, forming a closed genetic loop with no external origin.',
      keyEvents: [
        { year: '2052', date: '2052', world: 'ADAM', label: 'Loop closes backward across 80 years of time travel' }
      ]
    },
    ...nodeCoords('charlotte_elisabeth'),
    edges: [
      { target: 'charlotte_elisabeth', label: 'Closed Mother ↔ Daughter Loop', isBootstrap: true },
      { target: 'noah_agnes', label: 'Noah Fathers Charlotte', isBootstrap: true },
      { target: 'peter', label: 'Ties Peter into the Knot', isBootstrap: false }
    ],
    chainTo1971: ['charlotte_elisabeth', 'noah_agnes', 'unknown', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'noah_agnes',
    name: 'Noah & Agnes Nielsen',
    subtitle: 'Sic Mundus Enforcers · Tauber Siblings',
    world: 'ADAM',
    worlds: ['ADAM', 'EVA'],
    timeline: 'ADAM · 33-YEAR HELIX',
    eras: '1921 · 1953 · 2019 · 2052',
    status: 'BOOTSTRAP PARADOX — ERASED',
    dissolves: true,
    keyEvents: [
      { year: '1921', date: '21.06.1921', world: 'ADAM', label: 'Noah builds the Sic Mundus passage beneath Winden' },
      { year: '1953', date: '1953', world: 'ADAM', label: 'Agnes settles in Winden with Tronte Nielsen' }
    ],
    summary:
      'Born to Bartosz Tiedemann and Silja inside the Knot, siblings Hanno and Agnes weave Sic Mundus across generations while parenting Charlotte and Tronte. Their entire lineage owes its existence to Tannhaus’s post-1971 split and evaporates when the Origin timeline is restored.',
    newcomer: {
      name: 'The Shadow Enforcers',
      shortName: 'Secret Order',
      subtitle: 'Keepers of the 1921 Passage',
      timeline: 'WORLD A · 33-YEAR HELIX',
      eras: '1921 · 1953 · 2019',
      status: 'LOOP-BORN · ERASED',
      summary:
        'Agents moving silently between 1921, 1953, and 2019 to preserve the secret cave passage and ensure every generation plays its scripted part.',
      keyEvents: [
        { year: '1921', date: '1921', world: 'ADAM', label: 'Carves the time tunnel beneath the church' }
      ]
    },
    ...nodeCoords('noah_agnes'),
    edges: [
      { target: 'charlotte_elisabeth', label: 'Fathers Charlotte Doppler', isBootstrap: true },
      { target: 'unknown', label: 'Agnes Conceives Tronte', isBootstrap: true },
      { target: 'claudia', label: 'Emerald Tablet Rivalry', isBootstrap: false }
    ],
    chainTo1971: ['noah_agnes', 'unknown', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'claudia',
    name: 'Claudia Tiedemann',
    subtitle: 'The Solver · June 27, 2020 Loophole',
    world: 'LOOPHOLE',
    worlds: ['LOOPHOLE', 'ADAM', 'EVA'],
    timeline: 'QUANTUM LOOPHOLE SPLIT',
    eras: '1953 · 1986 · 2020 · 2052',
    status: 'THE SOLVER — ERASED',
    dissolves: true,
    keyEvents: [
      { year: '1986', date: '1986', world: 'ADAM', label: 'Discovers the dark matter barrels beneath the power plant' },
      { year: '2020', date: '27.06.2020', world: 'LOOPHOLE', label: 'Uses the apocalypse pause to trace the Origin world' },
      { year: '2052', date: '2053', world: 'LOOPHOLE', label: 'Reveals the 08.11.1971 truth to Adam' }
    ],
    summary:
      'Because Regina dies of cancer in every iteration of the Knot, Claudia uses the June 27, 2020 quantum loophole to step outside Adam’s and Eva’s determinism and uncover the third Origin world. She traces the entire catastrophe back to Tannhaus’s 08.11.1971 loss and guides Adam to erase the Knot—and herself—to save Regina.',
    newcomer: {
      name: 'The Pattern Solver',
      shortName: '2020 Solver',
      subtitle: 'Discovers the Quantum Loophole',
      timeline: 'QUANTUM LOOPHOLE SPLIT',
      eras: '1986 · 2020 · 2052',
      status: 'THE SOLVER — ERASED',
      summary:
        'Motivated purely by saving her daughter outside the loop, she exploits the brief quantum pause in 2020 to map all three worlds and uncover the true 1971 origin.',
      keyEvents: [
        { year: '2020', date: '2020', world: 'LOOPHOLE', label: 'Uses the split-second pause in time to break determinism' }
      ]
    },
    ...nodeCoords('claudia'),
    edges: [
      { target: 'regina', label: 'Fights to Save Regina', isBootstrap: false },
      { target: 'jonas', label: 'Reveals Origin to Adam', isBootstrap: false },
      { target: 'tannhaus', label: 'Identifies 1971 Root Cause', isBootstrap: false }
    ],
    chainTo1971: ['claudia', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'regina',
    name: 'Regina Tiedemann',
    subtitle: 'Bernd Doppler’s Daughter · Outside the Knot',
    world: 'ORIGIN',
    worlds: ['ORIGIN'],
    timeline: 'ORIGIN LINEAR AXIS',
    eras: '1986 · 2019 · Restored Origin',
    status: 'ORIGIN SURVIVOR',
    dissolves: false,
    keyEvents: [
      { year: '1986', date: '1986', world: 'ORIGIN', label: 'Born to Claudia & Bernd Doppler, outside Nielsen bloodlines' },
      { year: '2019', date: '2019 (RESTORED)', world: 'ORIGIN', label: 'Lives cancer-free in the unbroken Origin timeline' }
    ],
    summary:
      'Fathered by Bernd Doppler rather than Tronte Nielsen, Regina does not belong to the bootstrap bloodlines created inside the Knot. When Jonas and Martha prevent the 08.11.1971 bridge crash, the power plant disaster never occurs and Regina lives cancer-free in the Origin world.',
    newcomer: {
      name: 'Survivor Outside the Loop',
      shortName: 'Origin Survivor',
      subtitle: 'Independent of Any Paradox',
      timeline: 'ORIGIN TIMELINE · SURVIVOR',
      eras: '1986 · Restored',
      status: 'ORIGIN SURVIVOR',
      summary:
        'Her lineage does not depend on time travel at all. When the knot dissolves, she survives untouched in the peaceful, linear Origin world.',
      keyEvents: [
        { year: '2019', date: 'RESTORED', world: 'ORIGIN', label: 'Lives free of the nuclear disaster in the healed timeline' }
      ]
    },
    ...nodeCoords('regina'),
    edges: [
      { target: 'claudia', label: 'Motivation for the Loophole', isBootstrap: false },
      { target: 'tannhaus', label: 'Healed by Unbroken 1986', isBootstrap: false }
    ],
    chainTo1971: ['regina', 'claudia', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'hannah',
    name: 'Hannah Krüger',
    subtitle: 'Origin Survivor · Yellow-Jacket Déjà Vu',
    world: 'ORIGIN',
    worlds: ['ORIGIN'],
    timeline: 'ORIGIN LINEAR AXIS',
    eras: '1986 · 2019 · Restored Origin',
    status: 'ORIGIN SURVIVOR',
    dissolves: false,
    keyEvents: [
      { year: '1986', date: '1986', world: 'ORIGIN', label: 'Grows up untethered from Mikkel’s disappearance' },
      { year: '2019', date: '2019 (RESTORED)', world: 'ORIGIN', label: 'Feels déjà vu of yellow rainlight and chooses the name Jonas' }
    ],
    summary:
      'Untethered from Mikkel and the Kahnwald paradox, Hannah lives in the Origin world married to Torben Wöller and expecting their child. Yet at dinner she feels a faint déjà vu of a dark dream and muses that "Jonas" is a beautiful name—the last echo of 08.11.1971.',
    newcomer: {
      name: 'The Déjà Vu Survivor',
      shortName: 'Déjà Vu',
      subtitle: 'Origin Survivor · Faint Echo',
      timeline: 'ORIGIN TIMELINE · SURVIVOR',
      eras: 'Restored',
      status: 'ORIGIN SURVIVOR',
      summary:
        'Living peacefully in the healed linear timeline, she senses only a quiet dreamlike déjà vu of the vanished worlds.',
      keyEvents: [
        { year: '2019', date: 'RESTORED', world: 'ORIGIN', label: 'Feels a fleeting memory of yellow rainlight at dinner' }
      ]
    },
    ...nodeCoords('hannah'),
    edges: [
      { target: 'wollers', label: 'Married to Torben Wöller', isBootstrap: false },
      { target: 'jonas', label: 'Faint Déjà Vu of "Jonas"', isBootstrap: false }
    ],
    chainTo1971: ['hannah', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'katharina',
    name: 'Katharina Albers',
    subtitle: 'Origin Survivor · Unbroken Life',
    world: 'ORIGIN',
    worlds: ['ORIGIN'],
    timeline: 'ORIGIN LINEAR AXIS',
    eras: '1986 · 2019 · Restored Origin',
    status: 'ORIGIN SURVIVOR',
    dissolves: false,
    keyEvents: [
      { year: '1986', date: '1986', world: 'ORIGIN', label: 'Never follows Ulrich into Winden’s cave passages' },
      { year: '2019', date: '2019 (RESTORED)', world: 'ORIGIN', label: 'Shares the peaceful Origin dinner table with Regina' }
    ],
    summary:
      'Free of Ulrich Nielsen’s bootstrap lineage and the Winden cave disappearances, Katharina never loses her son or meets her tragic end in 1987. Because Marek and Sonja survived 08.11.1971, she remains at peace in the restored Origin timeline.',
    newcomer: {
      name: 'Unbroken Origin Resident',
      shortName: 'Origin Survivor',
      subtitle: 'Spared from the Caves',
      timeline: 'ORIGIN TIMELINE · SURVIVOR',
      eras: 'Restored',
      status: 'ORIGIN SURVIVOR',
      summary:
        'Because the cave paradoxes never form, her life stays completely intact along the serene white Origin axis.',
      keyEvents: [
        { year: '2019', date: 'RESTORED', world: 'ORIGIN', label: 'Remains untouched in the unbroken Origin timeline' }
      ]
    },
    ...nodeCoords('katharina'),
    edges: [
      { target: 'regina', label: 'Friend at the Origin Table', isBootstrap: false },
      { target: 'tannhaus', label: 'Spared by Unsplit 1986', isBootstrap: false }
    ],
    chainTo1971: ['katharina', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'peter',
    name: 'Peter Doppler',
    subtitle: 'Origin Survivor · Untied from Paradox',
    world: 'ORIGIN',
    worlds: ['ORIGIN'],
    timeline: 'ORIGIN LINEAR AXIS',
    eras: '1986 · 2019 · Restored Origin',
    status: 'ORIGIN SURVIVOR',
    dissolves: false,
    keyEvents: [
      { year: '1986', date: '1986', world: 'ORIGIN', label: 'Arrives in Winden without Charlotte’s bootstrap loop' },
      { year: '2019', date: '2019 (RESTORED)', world: 'ORIGIN', label: 'Lives openly beside Bernadette Wöller in restored Winden' }
    ],
    summary:
      'Without Charlotte Doppler—who only existed as a closed bootstrap paradox inside the Knot—Peter Doppler builds a gentle, honest life in the Origin world with Bernadette Wöller. Preventing the 08.11.1971 bridge tragedy spares him from the apocalypse.',
    newcomer: {
      name: 'Untangled Survivor',
      shortName: 'Origin Survivor',
      subtitle: 'Outside the Bootstrap Family',
      timeline: 'ORIGIN TIMELINE · SURVIVOR',
      eras: 'Restored',
      status: 'ORIGIN SURVIVOR',
      summary:
        'Born independent of any time-travel loop, he remains on the linear Origin axis after both fractured worlds dissolve.',
      keyEvents: [
        { year: '2019', date: 'RESTORED', world: 'ORIGIN', label: 'Builds an unbroken life free of the apocalypse' }
      ]
    },
    ...nodeCoords('peter'),
    edges: [
      { target: 'wollers', label: 'Partner to Bernadette Wöller', isBootstrap: false },
      { target: 'tannhaus', label: 'Protected by Healed Timeline', isBootstrap: false }
    ],
    chainTo1971: ['peter', 'tannhaus', 'marek_sonja']
  },
  {
    id: 'wollers',
    name: 'Torben & Bernadette Wöller',
    subtitle: 'Origin Survivors · Restored Winden',
    world: 'ORIGIN',
    worlds: ['ORIGIN'],
    timeline: 'ORIGIN LINEAR AXIS',
    eras: '2019 · Restored Origin',
    status: 'ORIGIN SURVIVOR',
    dissolves: false,
    keyEvents: [
      { year: '2019', date: '2019 (RESTORED)', world: 'ORIGIN', label: 'Torben & Hannah expect a child; Bernadette lives with Peter' }
    ],
    summary:
      'Siblings Torben and Bernadette Wöller exist naturally outside the Nielsen-Doppler causal tangle. In the linear timeline restored after 08.11.1971, Torben shares a home with Hannah while Bernadette stands beside Peter Doppler.',
    newcomer: {
      name: 'Origin Siblings',
      shortName: 'Origin Siblings',
      subtitle: 'Outside the Causal Tangle',
      timeline: 'ORIGIN TIMELINE · SURVIVOR',
      eras: 'Restored',
      status: 'ORIGIN SURVIVOR',
      summary:
        'Natural residents of Winden whose existence owes nothing to the 33-year cycles—remaining bright when the knot fades.',
      keyEvents: [
        { year: '2019', date: 'RESTORED', world: 'ORIGIN', label: 'Remain together in the restored linear world' }
      ]
    },
    ...nodeCoords('wollers'),
    edges: [
      { target: 'hannah', label: 'Torben & Hannah Expecting', isBootstrap: false },
      { target: 'peter', label: 'Bernadette & Peter Together', isBootstrap: false }
    ],
    chainTo1971: ['wollers', 'tannhaus', 'marek_sonja']
  }
];

export const NODE_MAP = Object.fromEntries(NODES.map((node) => [node.id, node]));

export const MOTIF_PAIRS = [
  {
    id: 'sonja-jonas',
    left: 'SONJA',
    right: 'JONAS',
    newcomerLeft: 'ORIGIN ROOT',
    newcomerRight: 'WORLD A ECHO',
    leftNodeId: 'marek_sonja',
    rightNodeId: 'jonas',
    colorHex: '#E5A93C',
    note: 'S·O·N·J·A  ↔  J·O·N·A·S — Five letters rearranged across the 1971 fracture.'
  },
  {
    id: 'marek-martha',
    left: 'MAREK',
    right: 'MARTHA',
    newcomerLeft: 'ORIGIN ROOT',
    newcomerRight: 'WORLD B ECHO',
    leftNodeId: 'marek_sonja',
    rightNodeId: 'martha',
    colorHex: '#7CC6FE',
    note: 'M·A·R·E·K  ↔  M·A·R·T·H·A — Mirror-echo of the father on the rainy road.'
  }
];

export const EPILOGUE_DATA = {
  countText: '2 WORLDS ERASED · 1 LINEAR TIMELINE RESTORED',
  title: 'ORIGIN WORLD — 08.11.1971 & BEYOND',
  quote:
    '“I had the strangest dream last night… like a déjà vu. Dark, endless—and I thought I saw a boy in a yellow jacket. I think Jonas is a beautiful name.”',
  attribution: '— Hannah Krüger, Winden (Restored Origin World)',
  note:
    'Because Jonas and Martha stopped Marek, Sonja, and baby Charlotte on the bridge on November 8, 1971, H.G. Tannhaus never built the bunker machine—and the twin 33-year loops dissolved before they could ever begin.',
  newcomer: {
    countText: '2 PARADOX WORLDS ERASED · 1 LINEAR TIMELINE RESTORED',
    title: 'THE ORIGIN TIMELINE HEALED',
    quote:
      '“The beginning is the end, and the end is the beginning—until the knot is untied at its root.”',
    attribution: '— DER KNOTEN · Spoiler-Free Summary',
    note:
      'By healing the original 1971 tragedy before the fracture ever occurred, both mirrored 33-year universes dissolve into golden dust, leaving only the people born naturally outside the paradox.'
  },
  survivorIds: ['tannhaus', 'marek_sonja', 'regina', 'hannah', 'katharina', 'peter', 'wollers']
};
