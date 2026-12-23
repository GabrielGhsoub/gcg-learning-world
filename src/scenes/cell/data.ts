/** Animal-cell parts and what they do, written from OpenStax Biology 2e, section 4.3. */
import type { Question } from '../../ui/quiz';
import { tr } from '../../core/i18n';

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
    name: tr('Cell membrane', 'Membrane plasmique'),
    job: tr('Controls what enters and leaves the cell.', 'Contrôle ce qui entre dans la cellule et ce qui en sort.'),
    more: tr(
      'A double layer of lipid molecules with proteins that work as channels, pumps and signal receivers.',
      'Une double couche de lipides, avec des protéines qui servent de canaux, de pompes et de récepteurs de signaux.',
    ),
    size: tr('About 7 to 10 nm thick', 'Environ 7 à 10 nm d’épaisseur'),
    dot: '#c9a3e0',
  },
  {
    id: 'nucleus',
    name: tr('Nucleus', 'Noyau'),
    job: tr(
      'Stores the cell’s DNA and controls what the cell does, by deciding which genes are read.',
      'Contient l’ADN de la cellule et dirige son activité, en déterminant quels gènes sont lus.',
    ),
    more: tr(
      'Wrapped in a double membrane, the nuclear envelope. Its pores let mRNA out to the ribosomes.',
      'Entouré d’une double membrane, l’enveloppe nucléaire. Ses pores laissent sortir l’ARNm vers les ribosomes.',
    ),
    size: tr('About 5 to 10 µm across', 'Environ 5 à 10 µm de diamètre'),
    dot: '#7b5fb5',
  },
  {
    id: 'nucleolus',
    name: tr('Nucleolus', 'Nucléole'),
    job: tr('Builds the parts of ribosomes.', 'Fabrique les constituants des ribosomes.'),
    more: tr(
      'A dense patch inside the nucleus. It has no membrane of its own.',
      'Une zone dense à l’intérieur du noyau. Il n’a pas de membrane propre.',
    ),
    size: tr('About 1 to 2 µm', 'Environ 1 à 2 µm'),
    dot: '#3d2a70',
  },
  {
    id: 'mitochondrion',
    name: tr('Mitochondria', 'Mitochondries'),
    job: tr(
      'Release the energy stored in glucose (aerobic respiration) and store it in ATP, the cell’s energy currency.',
      'Libèrent l’énergie contenue dans le glucose (respiration aérobie) et la stockent sous forme d’ATP, la monnaie énergétique de la cellule.',
    ),
    more: tr(
      'They don’t create energy: they transfer it. The folds of the inner membrane (cristae) give more surface for the reactions. They even carry a little DNA of their own.',
      'Elles ne créent pas d’énergie : elles la transfèrent. Les replis de la membrane interne (les crêtes) offrent plus de surface aux réactions. Elles possèdent même un peu d’ADN à elles.',
    ),
    size: tr('About 1 to 2 µm long', 'Environ 1 à 2 µm de long'),
    dot: '#f07a52',
  },
  {
    id: 'ribosome',
    name: tr('Ribosomes', 'Ribosomes'),
    job: tr(
      'Build proteins by joining amino acids in the order the mRNA spells out.',
      'Fabriquent les protéines en assemblant les acides aminés dans l’ordre indiqué par l’ARNm.',
    ),
    more: tr(
      'Some float free in the cytoplasm and make proteins used inside the cell; others sit on the rough ER.',
      'Certains flottent librement dans le cytoplasme et fabriquent des protéines utilisées dans la cellule ; d’autres sont fixés sur le RE rugueux.',
    ),
    size: tr('About 25 to 30 nm', 'Environ 25 à 30 nm'),
    dot: '#fbb61b',
  },
  {
    id: 'rough-er',
    name: tr('Rough ER', 'RE rugueux'),
    job: tr(
      'A network of folded membranes covered in ribosomes. It makes and folds proteins that will be exported or built into membranes.',
      'Un réseau de membranes repliées, couvertes de ribosomes. Il fabrique et replie les protéines destinées à être exportées ou intégrées aux membranes.',
    ),
    more: tr(
      'It is joined to the nuclear envelope. “ER” stands for endoplasmic reticulum.',
      'Il est relié à l’enveloppe nucléaire. « RE » signifie réticulum endoplasmique ; on dit aussi RE granuleux (REG).',
    ),
    size: tr('Spreads through much of the cell', 'S’étend dans une grande partie de la cellule'),
    dot: '#1fa2a6',
  },
  {
    id: 'smooth-er',
    name: tr('Smooth ER', 'RE lisse'),
    job: tr(
      'Makes lipids such as the ones in membranes. In liver cells it also helps break down drugs and poisons.',
      'Fabrique des lipides, comme ceux des membranes. Dans les cellules du foie, il aide aussi à dégrader les médicaments et les poisons.',
    ),
    more: tr('Tubes like the rough ER, but with no ribosomes on them.', 'Des tubes comme ceux du RE rugueux, mais sans ribosomes.'),
    size: tr('Tubes about 50 nm wide', 'Tubes d’environ 50 nm de large'),
    dot: '#7fd8cf',
  },
  {
    id: 'golgi',
    name: tr('Golgi apparatus', 'Appareil de Golgi'),
    job: tr(
      'Modifies, sorts and packages proteins and lipids into vesicles, and sends them where they are needed.',
      'Modifie, trie et emballe les protéines et les lipides dans des vésicules, puis les envoie là où ils sont nécessaires.',
    ),
    more: tr(
      'A stack of flattened sacs. Think of it as the cell’s post office.',
      'Un empilement de sacs aplatis. Imaginez le bureau de poste de la cellule.',
    ),
    size: tr('A few µm across', 'Quelques µm de large'),
    dot: '#f0a35e',
  },
  {
    id: 'lysosome',
    name: tr('Lysosomes', 'Lysosomes'),
    job: tr(
      'Small sacs of digestive enzymes that break down waste, worn-out parts and food the cell has taken in.',
      'De petits sacs d’enzymes digestives qui décomposent les déchets, les éléments usés et les aliments absorbés par la cellule.',
    ),
    more: tr('The cell’s recycling centre: the pieces are reused.', 'Le centre de recyclage de la cellule : les morceaux sont réutilisés.'),
    size: tr('About 0.1 to 1 µm', 'Environ 0,1 à 1 µm'),
    dot: '#d1477a',
  },
  {
    id: 'vesicle',
    name: tr('Vesicles', 'Vésicules'),
    job: tr(
      'Small membrane bubbles that carry materials around the cell, and out of it by exocytosis.',
      'De petites bulles de membrane qui transportent des substances dans la cellule, et vers l’extérieur par exocytose.',
    ),
    more: tr(
      'They bud off the ER and the Golgi, then fuse with their target.',
      'Elles se détachent du RE et de l’appareil de Golgi, puis fusionnent avec leur cible.',
    ),
    size: tr('About 50 to 100 nm', 'Environ 50 à 100 nm'),
    dot: '#ffd36b',
  },
  {
    id: 'centrosome',
    name: tr('Centrosome', 'Centrosome'),
    job: tr(
      'Organises the cell’s microtubules, and helps pull the chromosomes apart when the cell divides.',
      'Organise les microtubules de la cellule et aide à séparer les chromosomes quand la cellule se divise.',
    ),
    more: tr(
      'It holds two centrioles set at right angles to each other.',
      'Il contient deux centrioles disposés à angle droit l’un par rapport à l’autre.',
    ),
    size: tr('About 0.5 µm', 'Environ 0,5 µm'),
    dot: '#9aa0b8',
  },
  {
    id: 'cytoskeleton',
    name: tr('Cytoskeleton', 'Cytosquelette'),
    job: tr(
      'A network of protein fibres that gives the cell its shape, holds the organelles in place and moves things around.',
      'Un réseau de fibres de protéines qui donne sa forme à la cellule, maintient les organites en place et déplace des éléments.',
    ),
    more: tr(
      'Made of microtubules, actin filaments and intermediate filaments. Shown here as thin lines.',
      'Constitué de microtubules, de filaments d’actine et de filaments intermédiaires. Représenté ici par des lignes fines.',
    ),
    size: tr('Fibres 7 to 25 nm wide', 'Fibres de 7 à 25 nm de large'),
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
    title: tr('Where is the DNA?', 'Où est l’ADN ?'),
    text: tr('Find where the cell keeps almost all of its DNA.', 'Trouvez l’endroit où la cellule garde presque tout son ADN.'),
    answer: 'nucleus',
    right: tr('Yes: the nucleus holds the DNA, organised as chromosomes.', 'Oui : le noyau contient l’ADN, organisé en chromosomes.'),
    near: {
      nucleolus: tr(
        'Close: the nucleolus sits inside the right place. Pick the whole thing around it.',
        'Presque : le nucléole se trouve à l’intérieur du bon endroit. Choisissez l’ensemble qui l’entoure.',
      ),
      mitochondrion: tr(
        'Good thinking: mitochondria do carry a little DNA of their own, but almost all of it is somewhere else.',
        'Bien vu : les mitochondries possèdent un peu d’ADN à elles, mais presque tout l’ADN est ailleurs.',
      ),
    },
  },
  {
    id: 'find-atp',
    title: tr('Energy into ATP', 'De l’énergie à l’ATP'),
    text: tr(
      'Find the organelle that releases energy from glucose and stores it in ATP.',
      'Trouvez l’organite qui libère l’énergie du glucose et la stocke sous forme d’ATP.',
    ),
    answer: 'mitochondrion',
    right: tr(
      'Right: mitochondria carry out aerobic respiration and store the energy in ATP.',
      'Exact : les mitochondries réalisent la respiration aérobie et stockent l’énergie sous forme d’ATP.',
    ),
  },
  {
    id: 'find-golgi',
    title: tr('The post office', 'Le bureau de poste'),
    text: tr(
      'Find the organelle that sorts and packages proteins for delivery.',
      'Trouvez l’organite qui trie et emballe les protéines avant leur livraison.',
    ),
    answer: 'golgi',
    right: tr(
      'Yes: the Golgi apparatus modifies, sorts and packs proteins into vesicles.',
      'Oui : l’appareil de Golgi modifie, trie et emballe les protéines dans des vésicules.',
    ),
    near: {
      'rough-er': tr(
        'Close: the rough ER makes the proteins. The sorting and packing happens next door.',
        'Presque : le RE rugueux fabrique les protéines. Le tri et l’emballage se font juste à côté.',
      ),
    },
  },
  {
    id: 'find-lysosome',
    title: tr('The recycling centre', 'Le centre de recyclage'),
    text: tr('Find the organelle that digests worn-out parts.', 'Trouvez l’organite qui digère les éléments usés.'),
    answer: 'lysosome',
    right: tr(
      'Right: lysosomes hold digestive enzymes and break down old parts for reuse.',
      'Exact : les lysosomes contiennent des enzymes digestives et décomposent les vieux éléments pour les réutiliser.',
    ),
  },
];

/** The protein secretion pathway, in the right order. */
export const PATHWAY = [
  tr('In the nucleus, a gene in the DNA is copied into mRNA.', 'Dans le noyau, un gène de l’ADN est copié en ARNm.'),
  tr('The mRNA leaves the nucleus through a nuclear pore.', 'L’ARNm quitte le noyau par un pore nucléaire.'),
  tr('A ribosome on the rough ER reads the mRNA and builds the protein.', 'Un ribosome du RE rugueux lit l’ARNm et fabrique la protéine.'),
  tr('A transport vesicle carries the protein to the Golgi apparatus.', 'Une vésicule de transport amène la protéine à l’appareil de Golgi.'),
  tr(
    'The Golgi modifies the protein and packs it into a new vesicle.',
    'L’appareil de Golgi modifie la protéine et l’emballe dans une nouvelle vésicule.',
  ),
  tr(
    'The vesicle fuses with the cell membrane and releases the protein (exocytosis).',
    'La vésicule fusionne avec la membrane plasmique et libère la protéine (exocytose).',
  ),
];

export const QUIZ: Question[] = [
  {
    q: tr(
      'Which organelle builds proteins from mRNA instructions?',
      'Quel organite fabrique les protéines à partir des instructions de l’ARNm ?',
    ),
    options: [tr('Ribosome', 'Ribosome'), tr('Nucleolus', 'Nucléole'), tr('Lysosome', 'Lysosome'), tr('Golgi apparatus', 'Appareil de Golgi')],
    answer: 0,
    why: tr(
      'Ribosomes join amino acids in the order the mRNA spells out. The nucleolus only builds the parts of ribosomes.',
      'Les ribosomes assemblent les acides aminés dans l’ordre indiqué par l’ARNm. Le nucléole fabrique seulement les constituants des ribosomes.',
    ),
  },
  {
    q: tr(
      'A pancreas cell makes and exports lots of digestive enzymes (proteins). What will it have plenty of?',
      'Une cellule du pancréas fabrique et exporte beaucoup d’enzymes digestives (des protéines). Que contient-elle en grande quantité ?',
    ),
    options: [
      tr('Rough ER and Golgi apparatus', 'RE rugueux et appareil de Golgi'),
      tr('Lysosomes and centrioles', 'Lysosomes et centrioles'),
      tr('Smooth ER only', 'RE lisse uniquement'),
      tr('Several nuclei', 'Plusieurs noyaux'),
    ],
    answer: 0,
    why: tr(
      'Proteins for export are made on the rough ER and packaged by the Golgi, so secreting cells are packed with both.',
      'Les protéines à exporter sont fabriquées sur le RE rugueux et emballées par l’appareil de Golgi : les cellules sécrétrices en sont donc remplies.',
    ),
  },
  {
    q: tr('What do mitochondria do?', 'Que font les mitochondries ?'),
    options: [
      tr('Release energy from glucose and store it in ATP', 'Elles libèrent l’énergie du glucose et la stockent sous forme d’ATP'),
      tr('Create energy from nothing', 'Elles créent de l’énergie à partir de rien'),
      tr('Store the cell’s DNA', 'Elles contiennent l’ADN de la cellule'),
      tr('Package proteins for export', 'Elles emballent les protéines à exporter'),
    ],
    answer: 0,
    why: tr(
      'Energy is never created. Mitochondria transfer the chemical energy in glucose to ATP during aerobic respiration.',
      'L’énergie n’est jamais créée. Pendant la respiration aérobie, les mitochondries transfèrent l’énergie chimique du glucose à l’ATP.',
    ),
  },
  {
    q: tr('Roughly how wide is a typical animal cell?', 'Quelle est, à peu près, la largeur d’une cellule animale typique ?'),
    options: [tr('10 to 30 µm', '10 à 30 µm'), tr('1 to 3 mm', '1 à 3 mm'), tr('10 to 30 nm', '10 à 30 nm'), tr('1 to 3 cm', '1 à 3 cm')],
    answer: 0,
    why: tr(
      'About 10 to 30 micrometres: more than 30 cells would fit side by side across 1 mm. That’s why we need microscopes.',
      'Environ 10 à 30 micromètres : plus de 30 cellules tiendraient côte à côte sur 1 mm. C’est pourquoi il faut un microscope.',
    ),
  },
  {
    q: tr(
      'Which structure controls what enters and leaves the cell?',
      'Quelle structure contrôle ce qui entre dans la cellule et ce qui en sort ?',
    ),
    options: [tr('Cell membrane', 'Membrane plasmique'), tr('Nucleus', 'Noyau'), tr('Cytoskeleton', 'Cytosquelette'), tr('Golgi apparatus', 'Appareil de Golgi')],
    answer: 0,
    why: tr(
      'The membrane is a lipid bilayer with protein channels and pumps that let some substances through and keep others out.',
      'La membrane est une bicouche lipidique avec des canaux et des pompes protéiques qui laissent passer certaines substances et en retiennent d’autres.',
    ),
  },
];
