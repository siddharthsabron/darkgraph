import { COLORS, NODE_COORDS } from './coordinates.js';

export const WORLDS = {
  ALL: {
    id: 'ALL',
    label: 'ALL WORLDS',
    shortLabel: 'ALL',
    color: COLORS.ORIGIN,
    colorHex: '#F5F7FA',
    subtitle: 'Triquetra & Origin Axis',
    description: 'The complete twin 33-year causal knot braided around the fractured Origin timeline.'
  },
  ADAM: {
    id: 'ADAM',
    label: 'ADAM',
    shortLabel: 'ADAM',
    color: COLORS.ADAM,
    colorHex: '#E5A93C',
    subtitle: 'Sic Mundus Creatus Est',
    description: 'Left-handed 6-ring helical loop driven by Jonas Kahnwald toward annihilation.'
  },
  EVA: {
    id: 'EVA',
    label: 'EVA',
    shortLabel: 'EVA',
    color: COLORS.EVA,
    colorHex: '#7CC6FE',
    subtitle: 'Erit Lux',
    description: 'Chirally mirrored right-handed loop preserved by Martha Nielsen to sustain their son.'
  },
  ORIGIN: {
    id: 'ORIGIN',
    label: 'ORIGIN',
    shortLabel: 'ORIGIN',
    color: COLORS.ORIGIN,
    colorHex: '#F5F7FA',
    subtitle: 'Linear Timeline · 08.11.1971',
    description: 'The true, unbroken world shattered by H.G. Tannhaus in his 1986 Winden bunker.'
  },
  LOOPHOLE: {
    id: 'LOOPHOLE',
    label: 'QUANTUM LOOPHOLE',
    shortLabel: 'LOOPHOLE',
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
    world: 'ADAM',
    timeline: 'ADAM · 33-YEAR LOOP',
    title: 'Stranger Jonas & the 1888 Arrival',
    summary: 'Stranded in 1888 with Bartosz, Magnus, and Franziska, Jonas begins founding Sic Mundus and building the dark-matter apparatus.',
    nodeId: 'jonas',
    chapterIndex: 2
  },
  {
    id: 'evt-1921-sic-mundus',
    year: '1921',
    date: '21.06.1921',
    world: 'ADAM',
    timeline: 'ADAM · 33-YEAR LOOP',
    title: 'Creation of the Sic Mundus Passage',
    summary: 'Noah and young Jonas carve the Winden cave passage beneath the church as Adam directs the first apocalypse cycle from 1921.',
    nodeId: 'noah_agnes',
    chapterIndex: 2
  },
  {
    id: 'evt-1953-exile',
    year: '1953',
    date: '10.11.1953',
    world: 'ADAM',
    timeline: 'ADAM · 33-YEAR LOOP',
    title: 'Ulrich Trapped in 1953 · Tronte’s Arrival',
    summary: 'Ulrich Nielsen crosses to 1953 pursuing Helge and is institutionalized, while Agnes arrives with young Tronte—fathered by the Unknown.',
    nodeId: 'ulrich',
    chapterIndex: 2
  },
  {
    id: 'evt-1971-bridge',
    year: '1971',
    date: '08.11.1971',
    world: 'ORIGIN',
    timeline: 'ORIGIN LINEAR AXIS',
    title: 'Rainy Bridge Crash — Marek, Sonja & Charlotte',
    summary: 'On November 8, 1971, Marek, Sonja, and baby Charlotte Tannhaus die in a head-on bridge collision—the singular grief that triggers the Knot.',
    nodeId: 'marek_sonja',
    chapterIndex: 0
  },
  {
    id: 'evt-1986-bunker',
    year: '1986',
    date: '21.06.1986',
    world: 'ORIGIN',
    timeline: 'ORIGIN → TWIN SPLIT',
    title: 'Tannhaus Activates the Bunker Machine',
    summary: 'Fifteen years after 08.11.1971, H.G. Tannhaus fires his apparatus in the Winden bunker, splitting the Origin world into Adam’s and Eva’s realities.',
    nodeId: 'tannhaus',
    chapterIndex: 1
  },
  {
    id: 'evt-1986-unknown',
    year: '1986',
    date: '21.06.1986',
    world: 'EVA',
    timeline: 'ADAM & EVA · SYNCHRONIZED',
    title: 'The Unknown Triggers the Power Plant Incident',
    summary: 'Simultaneously in both fractured worlds, the Unknown opens the volume-control valve at Winden’s nuclear plant, releasing the cesium-137 God Particle.',
    nodeId: 'unknown',
    chapterIndex: 2
  },
  {
    id: 'evt-1986-mikkel',
    year: '1986',
    date: '04.11.1986',
    world: 'ADAM',
    timeline: 'ADAM · 33-YEAR LOOP',
    title: 'Mikkel Disappears into 1986',
    summary: 'Young Mikkel Nielsen is guided through the cave passage into 1986, growing up as Michael Kahnwald to become Jonas’s bootstrap father.',
    nodeId: 'mikkel',
    chapterIndex: 2
  },
  {
    id: 'evt-2019-michael',
    year: '2019',
    date: '21.06.2019',
    world: 'ADAM',
    timeline: 'ADAM · 33-YEAR LOOP',
    title: 'Michael Kahnwald’s Letter & Cave Awakening',
    summary: 'Michael dies by suicide on June 21, 2019, setting Jonas onto the 33-year path that leads through Winden’s caves and across every era.',
    nodeId: 'mikkel',
    chapterIndex: 2
  },
  {
    id: 'evt-2019-eva-mirror',
    year: '2019',
    date: '04.11.2019',
    world: 'EVA',
    timeline: 'EVA · MIRRORED LOOP',
    title: 'Eva’s World Mirror Cycle Begins',
    summary: 'In Eva’s chirally mirrored timeline, Martha inherits the golden orb and Erit Lux preserves the knot to ensure the Unknown’s birth.',
    nodeId: 'martha',
    chapterIndex: 2
  },
  {
    id: 'evt-2019-origin-dinner',
    year: '2019',
    date: '2019 (RESTORED)',
    world: 'ORIGIN',
    timeline: 'ORIGIN LINEAR AXIS',
    title: 'The Dinner Table & Yellow-Jacket Déjà Vu',
    summary: 'With the Knot dissolved, Regina, Hannah, Katharina, Peter, and the Wöllers dine in peace—and Hannah whispers that "Jonas" is a beautiful name.',
    nodeId: 'hannah',
    chapterIndex: 4
  },
  {
    id: 'evt-2020-loophole',
    year: '2020',
    date: '27.06.2020',
    world: 'LOOPHOLE',
    timeline: 'QUANTUM LOOPHOLE SPLIT',
    title: 'Apocalypse & Quantum Loophole Branching',
    summary: 'In the microsecond time freezes on June 27, 2020, Eva splits Martha’s timeline while Claudia steps outside determinism to discover the Origin world.',
    nodeId: 'claudia',
    chapterIndex: 3
  },
  {
    id: 'evt-2052-charlotte',
    year: '2052',
    date: '2052 → 1971',
    world: 'ADAM',
    timeline: 'ADAM · BOOTSTRAP ARC',
    title: 'Post-Apocalyptic Ruin & Bootstrap Extraction',
    summary: 'From the dead zone of 2052/2053, adult Elisabeth and Charlotte steal infant Charlotte backward in time, closing the mother-daughter paradox.',
    nodeId: 'charlotte_elisabeth',
    chapterIndex: 2
  },
  {
    id: 'evt-2052-revelation',
    year: '2052',
    date: '2053 / 1971 BRIDGE',
    world: 'LOOPHOLE',
    timeline: 'LOOPHOLE → 1971 BRIDGE',
    title: 'Claudia Reveals the Origin World to Adam',
    summary: 'Claudia confronts Adam after his failed apocalypse and proves that only intervening on the 08.11.1971 bridge can unmake the knot.',
    nodeId: 'claudia',
    chapterIndex: 3
  },
  {
    id: 'evt-1971-angels',
    year: '1971',
    date: '08.11.1971',
    world: 'ORIGIN',
    timeline: 'ORIGIN INTERVENTION',
    title: 'Two Angels Turn Marek & Sonja Back',
    summary: 'Jonas and Martha step onto the rainy 1971 road, convincing Marek and Sonja to turn back to Tannhaus—collapsing Adam’s and Eva’s worlds into golden dust.',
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
    leftNodeId: 'marek_sonja',
    rightNodeId: 'jonas',
    colorHex: '#E5A93C',
    note: 'S·O·N·J·A  ↔  J·O·N·A·S — Five letters rearranged across the 1971 fracture.'
  },
  {
    id: 'marek-martha',
    left: 'MAREK',
    right: 'MARTHA',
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
  survivorIds: ['tannhaus', 'marek_sonja', 'regina', 'hannah', 'katharina', 'peter', 'wollers']
};
