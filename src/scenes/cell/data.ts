/** Animal-cell parts and what they do, written from OpenStax Biology 2e, section 4.3. */
import type { Question } from '../../ui/quiz';

export interface Part {
  id: string;
  name: string;
  job: string;
  more: string;
  size: string;
  dot: string;
}

export const PARTS: Part[] = [
  {
    id: 'membrane',
    name: 'Cell membrane',
    job: 'Controls what enters and leaves the cell.',
    more: 'A double layer of lipid molecules with proteins that work as channels, pumps and signal receivers.',
    size: 'About 7 to 10 nm thick',
    dot: '#c9a3e0',
  },
  {
    id: 'nucleus',
    name: 'Nucleus',
    job: 'Stores the cell’s DNA and controls what the cell does, by deciding which genes are read.',
    more: 'Wrapped in a double membrane, the nuclear envelope. Its pores let mRNA out to the ribosomes.',
    size: 'About 5 to 10 µm across',
    dot: '#7b5fb5',
  },
  {
    id: 'nucleolus',
    name: 'Nucleolus',
    job: 'Builds the parts of ribosomes.',
    more: 'A dense patch inside the nucleus. It has no membrane of its own.',
    size: 'About 1 to 2 µm',
    dot: '#3d2a70',
  },
  {
    id: 'mitochondrion',
    name: 'Mitochondria',
    job: 'Release the energy stored in glucose (aerobic respiration) and store it in ATP, the cell’s energy currency.',
    more: 'They don’t create energy: they transfer it. The folds of the inner membrane (cristae) give more surface for the reactions. They even carry a little DNA of their own.',
    size: 'About 1 to 2 µm long',
    dot: '#f07a52',
  },
  {
    id: 'ribosome',
    name: 'Ribosomes',
    job: 'Build proteins by joining amino acids in the order the mRNA spells out.',
    more: 'Some float free in the cytoplasm and make proteins used inside the cell; others sit on the rough ER.',
    size: 'About 25 to 30 nm',
    dot: '#fbb61b',
  },
  {
    id: 'rough-er',
    name: 'Rough ER',
    job: 'A network of folded membranes covered in ribosomes. It makes and folds proteins that will be exported or built into membranes.',
    more: 'It is joined to the nuclear envelope. “ER” stands for endoplasmic reticulum.',
    size: 'Spreads through much of the cell',
    dot: '#1fa2a6',
  },
  {
    id: 'smooth-er',
    name: 'Smooth ER',
    job: 'Makes lipids such as the ones in membranes. In liver cells it also helps break down drugs and poisons.',
    more: 'Tubes like the rough ER, but with no ribosomes on them.',
    size: 'Tubes about 50 nm wide',
    dot: '#7fd8cf',
  },
  {
    id: 'golgi',
    name: 'Golgi apparatus',
    job: 'Modifies, sorts and packages proteins and lipids into vesicles, and sends them where they are needed.',
    more: 'A stack of flattened sacs. Think of it as the cell’s post office.',
    size: 'A few µm across',
    dot: '#f0a35e',
  },
  {
    id: 'lysosome',
    name: 'Lysosomes',
    job: 'Small sacs of digestive enzymes that break down waste, worn-out parts and food the cell has taken in.',
    more: 'The cell’s recycling centre: the pieces are reused.',
    size: 'About 0.1 to 1 µm',
    dot: '#d1477a',
  },
  {
    id: 'vesicle',
    name: 'Vesicles',
    job: 'Small membrane bubbles that carry materials around the cell, and out of it by exocytosis.',
    more: 'They bud off the ER and the Golgi, then fuse with their target.',
    size: 'About 50 to 100 nm',
    dot: '#ffd36b',
  },
  {
    id: 'centrosome',
    name: 'Centrosome',
    job: 'Organises the cell’s microtubules, and helps pull the chromosomes apart when the cell divides.',
    more: 'It holds two centrioles set at right angles to each other.',
    size: 'About 0.5 µm',
    dot: '#9aa0b8',
  },
  {
    id: 'cytoskeleton',
    name: 'Cytoskeleton',
    job: 'A network of protein fibres that gives the cell its shape, holds the organelles in place and moves things around.',
    more: 'Made of microtubules, actin filaments and intermediate filaments. Shown here as thin lines.',
    size: 'Fibres 7 to 25 nm wide',
    dot: '#b3b8da',
  },
];

export interface Find {
  id: string;
  title: string;
  text: string;
  answer: string;
  right: string;
  near?: Record<string, string>;
}

export const FINDS: Find[] = [
  {
    id: 'find-dna',
    title: 'Where is the DNA?',
    text: 'Find where the cell keeps almost all of its DNA.',
    answer: 'nucleus',
    right: 'Yes: the nucleus holds the DNA, organised as chromosomes.',
    near: {
      nucleolus: 'Close: the nucleolus sits inside the right place. Pick the whole thing around it.',
      mitochondrion: 'Good thinking: mitochondria do carry a little DNA of their own, but almost all of it is somewhere else.',
    },
  },
  {
    id: 'find-atp',
    title: 'Energy into ATP',
    text: 'Find the organelle that releases energy from glucose and stores it in ATP.',
    answer: 'mitochondrion',
    right: 'Right: mitochondria carry out aerobic respiration and store the energy in ATP.',
  },
  {
    id: 'find-golgi',
    title: 'The post office',
    text: 'Find the organelle that sorts and packages proteins for delivery.',
    answer: 'golgi',
    right: 'Yes: the Golgi apparatus modifies, sorts and packs proteins into vesicles.',
    near: { 'rough-er': 'Close: the rough ER makes the proteins. The sorting and packing happens next door.' },
  },
  {
    id: 'find-lysosome',
    title: 'The recycling centre',
    text: 'Find the organelle that digests worn-out parts.',
    answer: 'lysosome',
    right: 'Right: lysosomes hold digestive enzymes and break down old parts for reuse.',
  },
];

/** The protein secretion pathway, in the right order. */
export const PATHWAY = [
  'In the nucleus, a gene in the DNA is copied into mRNA.',
  'The mRNA leaves the nucleus through a nuclear pore.',
  'A ribosome on the rough ER reads the mRNA and builds the protein.',
  'A transport vesicle carries the protein to the Golgi apparatus.',
  'The Golgi modifies the protein and packs it into a new vesicle.',
  'The vesicle fuses with the cell membrane and releases the protein (exocytosis).',
];

export const QUIZ: Question[] = [
  {
    q: 'Which organelle builds proteins from mRNA instructions?',
    options: ['Ribosome', 'Nucleolus', 'Lysosome', 'Golgi apparatus'],
    answer: 0,
    why: 'Ribosomes join amino acids in the order the mRNA spells out. The nucleolus only builds the parts of ribosomes.',
  },
  {
    q: 'A pancreas cell makes and exports lots of digestive enzymes (proteins). What will it have plenty of?',
    options: ['Rough ER and Golgi apparatus', 'Lysosomes and centrioles', 'Smooth ER only', 'Several nuclei'],
    answer: 0,
    why: 'Proteins for export are made on the rough ER and packaged by the Golgi, so secreting cells are packed with both.',
  },
  {
    q: 'What do mitochondria do?',
    options: ['Release energy from glucose and store it in ATP', 'Create energy from nothing', 'Store the cell’s DNA', 'Package proteins for export'],
    answer: 0,
    why: 'Energy is never created. Mitochondria transfer the chemical energy in glucose to ATP during aerobic respiration.',
  },
  {
    q: 'Roughly how wide is a typical animal cell?',
    options: ['10 to 30 µm', '1 to 3 mm', '10 to 30 nm', '1 to 3 cm'],
    answer: 0,
    why: 'About 10 to 30 micrometres: more than 30 cells would fit side by side across 1 mm. That’s why we need microscopes.',
  },
  {
    q: 'Which structure controls what enters and leaves the cell?',
    options: ['Cell membrane', 'Nucleus', 'Cytoskeleton', 'Golgi apparatus'],
    answer: 0,
    why: 'The membrane is a lipid bilayer with protein channels and pumps that let some substances through and keep others out.',
  },
];
