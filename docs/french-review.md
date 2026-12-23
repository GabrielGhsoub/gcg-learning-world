# French wording to check

Every text of the demo, English first and French under it, in the order of the source files.
The science sections come first: these are the ones to read for wording a teacher would use
(terms, units, symbols, number formats). `${…}` marks a value filled in while the demo runs.

To correct a text, change the French in the file named in the heading (the second text of the
pair), then run `node scripts/french-review.mjs` to refresh this list.

Points worth a decision:

- Weight is written P = m·g in French (W = m·g in English), and astronomical units are UA.
- "Surface gravity" is "pesanteur à la surface"; g is given in m/s².
- Isotopes are written "carbone 14" (no hyphen); half-life is "demi-vie".
- Electron shells are shown as 2, 8, 8, 2 ("couches"), not as K, L, M or 1s² 2s² 2p⁶.
- The cell membrane is "membrane plasmique"; the rough ER is "RE rugueux" (with "RE granuleux (REG)" given once).
- mRNA is "ARNm", DNA is "ADN", organelle is "organite", "parts" of the cell are "éléments".
- Readers are addressed as "vous".

## Solar System (physics, maths)

### src/scenes/solar/data.ts

- EN: The Sun
  FR: Le Soleil
- EN: Sun
  FR: Soleil
- EN: the Sun
  FR: le Soleil
- EN: on the Sun
  FR: sur le Soleil
- EN: The Sun holds 99.8% of the Solar System’s mass. About 1.3 million Earths would fit inside it.
  FR: Le Soleil contient 99,8 % de la masse du Système solaire. On pourrait y loger environ 1,3 million de Terres.
- EN: Mercury
  FR: Mercure
- EN: on Mercury
  FR: sur Mercure
- EN: One day here, sunrise to sunrise, lasts 176 Earth days: two whole Mercury years.
  FR: Ici, une journée, d’un lever de Soleil au suivant, dure 176 jours terrestres : deux années entières de Mercure.
- EN: Venus
  FR: Vénus
- EN: on Venus
  FR: sur Vénus
- EN: Hotter than Mercury, though twice as far from the Sun: its thick carbon dioxide air traps heat. It also spins backwards.
  FR: Plus chaude que Mercure, bien que deux fois plus loin du Soleil : son épaisse atmosphère de dioxyde de carbone retient la chaleur. Elle tourne aussi à l’envers.
- EN: Earth
  FR: La Terre
- EN: Earth
  FR: Terre
- EN: Earth
  FR: la Terre
- EN: on Earth
  FR: sur Terre
- EN: The only world we know with liquid water on its surface, and life.
  FR: Le seul monde connu avec de l’eau liquide à sa surface, et de la vie.
- EN: The Moon
  FR: La Lune
- EN: Moon
  FR: Lune
- EN: the Moon
  FR: la Lune
- EN: on the Moon
  FR: sur la Lune
- EN: It always shows us the same face, because it spins once for every orbit. It has a far side, not a dark side.
  FR: Elle nous montre toujours la même face, car elle fait un tour sur elle-même à chaque orbite. Elle a une face cachée, pas une face sombre.
- EN: on Mars
  FR: sur Mars
- EN: Red because of iron oxide (rust) in its dust. Olympus Mons, a volcano about 22 km high, is nearly three times the height of Everest.
  FR: Rouge à cause de l’oxyde de fer (la rouille) de sa poussière. Olympus Mons, un volcan d’environ 22 km de haut, fait presque trois fois la hauteur de l’Everest.
- EN: on Jupiter
  FR: sur Jupiter
- EN: More than twice as massive as all the other planets together. The Great Red Spot is a storm wider than Earth.
  FR: Plus de deux fois plus massive que toutes les autres planètes réunies. La Grande Tache rouge est une tempête plus large que la Terre.
- EN: Saturn
  FR: Saturne
- EN: on Saturn
  FR: sur Saturne
- EN: Its rings are mostly chunks of water ice, from dust grains to house-sized blocks. The planet is less dense than water.
  FR: Ses anneaux sont surtout faits de morceaux de glace d’eau, du grain de poussière au bloc gros comme une maison. La planète est moins dense que l’eau.
- EN: on Uranus
  FR: sur Uranus
- EN: Tipped on its side (98°), so each pole gets about 42 years of sunlight, then 42 years of night.
  FR: Couchée sur le côté (98°) : chaque pôle connaît environ 42 ans de lumière, puis 42 ans de nuit.
- EN: on Neptune
  FR: sur Neptune
- EN: The windiest planet, with winds over 2,000 km/h. Since its discovery in 1846 it has gone round the Sun only once.
  FR: La planète la plus venteuse, avec des vents à plus de 2 000 km/h. Depuis sa découverte en 1846, elle n’a fait qu’un seul tour du Soleil.
- EN: On which world is surface gravity strongest?
  FR: Sur quel astre la pesanteur à la surface est-elle la plus forte ?
- EN: Jupiter’s g is 23.1 m/s², about 2.4 times Earth’s. Saturn is huge too, but far less dense, so its g (9.0 m/s²) is close to Earth’s.
  FR: Sur Jupiter, g vaut 23,1 m/s², environ 2,4 fois la valeur terrestre. Saturne est énorme aussi, mais bien moins dense : son g (9,0 m/s²) est proche de celui de la Terre.
- EN: An astronaut has a mass of 70 kg on Earth. What is her mass on the Moon?
  FR: Une astronaute a une masse de 70 kg sur Terre. Quelle est sa masse sur la Lune ?
- EN: 11.4 kg
  FR: 11,4 kg
- EN: Mass is the amount of matter, so it doesn’t change. Her weight does: W = m·g = 70 × 1.6 = 112 N on the Moon, against 686 N on Earth.
  FR: La masse est la quantité de matière : elle ne change pas. Son poids, lui, change : P = m·g = 70 × 1,6 = 112 N sur la Lune, contre 686 N sur Terre.
- EN: A planet orbits the Sun at 4 AU. How long is its year?
  FR: Une planète tourne autour du Soleil à 4 UA. Combien dure son année ?
- EN: 8 Earth years
  FR: 8 années terrestres
- EN: 4 Earth years
  FR: 4 années terrestres
- EN: 16 Earth years
  FR: 16 années terrestres
- EN: 64 Earth years
  FR: 64 années terrestres
- EN: Kepler’s third law in years and AU: T² = a³ = 4³ = 64, so T = √64 = 8 years.
  FR: Troisième loi de Kepler, en années et en UA : T² = a³ = 4³ = 64, donc T = √64 = 8 ans.
- EN: If Earth were a 1 cm marble, roughly how far away would the Sun be?
  FR: Si la Terre était une bille de 1 cm, à quelle distance environ serait le Soleil ?
- EN: About 117 m
  FR: Environ 117 m
- EN: About 1 m
  FR: Environ 1 m
- EN: About 12 m
  FR: Environ 12 m
- EN: About 12 km
  FR: Environ 12 km
- EN: The Sun is 150 million km away, about 11,700 Earth widths. At 1 cm per Earth that is 117 m, which is why no drawing shows true distances.
  FR: Le Soleil est à 150 millions de km, soit environ 11 700 fois le diamètre de la Terre. À 1 cm par Terre, cela fait 117 m : c’est pourquoi aucun dessin ne montre les vraies distances.
- EN: Venus is farther from the Sun than Mercury. Why is Venus hotter?
  FR: Vénus est plus loin du Soleil que Mercure. Pourquoi est-elle plus chaude ?
- EN: Its thick CO₂ atmosphere traps heat (greenhouse effect)
  FR: Son épaisse atmosphère de CO₂ retient la chaleur (effet de serre)
- EN: It is closer to the Sun’s core
  FR: Elle est plus proche du centre du Soleil
- EN: Its day is shorter
  FR: Son jour est plus court
- EN: It has no atmosphere to let heat out
  FR: Elle n’a pas d’atmosphère pour laisser sortir la chaleur
- EN: Venus’s air is about 96% carbon dioxide, and at the surface it presses about 90 times harder than Earth’s. It traps heat, so the surface averages 464 °C, against 167 °C on Mercury.
  FR: L’atmosphère de Vénus contient environ 96 % de dioxyde de carbone et, à la surface, sa pression vaut environ 90 fois celle de la Terre. Elle retient la chaleur : la surface est à 464 °C en moyenne, contre 167 °C sur Mercure.

### src/scenes/solar/solar.ts

- EN: Kepler’s third law
  FR: Troisième loi de Kepler
- EN: ${o.body.name}. First visit.
  FR: ${o.body.name}. Première visite.
- EN: Next
  FR: Ensuite
- EN: Visit all eight planets (${p}/8). Pick one below or tap it.
  FR: Visitez les huit planètes (${p}/8). Choisissez-en une ci-dessous ou touchez-la.
- EN: Solve the challenges (${c}/4).
  FR: Réussissez les défis (${c}/4).
- EN: Take the quiz to earn ${badgeName('gravity-guru')}.
  FR: Faites le quiz pour gagner le badge ${badgeName('gravity-guru')}.
- EN: Done
  FR: Terminé
- EN: All three Solar System badges earned. Press Esc to go back to the island.
  FR: Les trois badges du Système solaire sont gagnés. Appuyez sur Échap pour revenir à l’île.
- EN: Pick a world
  FR: Choisissez un astre
- EN: Choose one above, or tap it in space. The camera flies there and shows its numbers. Turn with the arrow keys or by dragging; zoom with + and −.
  FR: Choisissez-en un ci-dessus, ou touchez-le dans l’espace. La caméra s’y rend et affiche ses données. Tournez avec les flèches ou en glissant ; zoomez avec + et −.
- EN: × Earth
  FR: × la Terre
- EN: Diameter
  FR: Diamètre
- EN: Surface gravity
  FR: Pesanteur à la surface
- EN: From the Sun
  FR: Distance au Soleil
- EN: AU
  FR: UA
- EN: million km
  FR: millions de km
- EN: From Earth
  FR: Distance à la Terre
- EN: 384,400 km
  FR: 384 400 km
- EN: about 30 Earths
  FR: environ 30 Terres
- EN: One orbit
  FR: Une orbite
- EN: Year
  FR: Année
- EN: Earth years
  FR: années terrestres
- EN: days
  FR: jours
- EN: round Earth
  FR: autour de la Terre
- EN: Spins once in
  FR: Un tour sur lui-même en
- EN: Day
  FR: Jour
- EN: Earth days
  FR: jours terrestres
- EN: hours
  FR: heures
- EN: spins backwards
  FR: tourne à l’envers
- EN: Mean temperature
  FR: Température moyenne
- EN: Known moons
  FR: Lunes connues
- EN: still rising
  FR: en hausse
- EN: Kepler check: a³ = ${fmt(b.au ** 3, 2)} and T² = ${fmt(years ** 2, 2)} (a in AU, T in years). They match: T² = a³.
  FR: Vérification de Kepler : a³ = ${fmt(b.au ** 3, 2)} et T² = ${fmt(years ** 2, 2)} (a en UA, T en années). Les deux valeurs concordent : T² = a³.
- EN: Star
  FR: Étoile
- EN: Planet
  FR: Planète
- EN: Moon
  FR: Satellite
- EN: Your weight here
  FR: Votre poids ici
- EN: Mass
  FR: Masse
- EN: Drop a ball from ${DROP_H} m
  FR: Lâchez une balle de ${DROP_H} m de haut
- EN: Drop it
  FR: Lâcher
- EN: W = m·g = ${mass} × ${fmt(b.gravity, 1)} = ${fmt(W)} NOn Earth: ${fmt(mass * EARTH_G)} N. Here it would feel like carrying ${fmt(W / EARTH_G)} kg on Earth. Your mass is still ${mass} kg.
  FR: P = m·g = ${mass} × ${fmt(b.gravity, 1)} = ${fmt(W)} NSur Terre : ${fmt(mass * EARTH_G)} N. Ici, vous auriez l’impression de porter ${fmt(W / EARTH_G)} kg sur Terre. Votre masse reste ${mass} kg.
- EN: On Earth it takes ${fmt(tE, 2)} s.
  FR: Sur Terre, il faut ${fmt(tE, 2)} s.
- EN: Earth
  FR: Terre
- EN: Mystery weigh-in
  FR: Pesée mystère
- EN: A 60 kg student stands on a scale and it reads 222 N. Which world are they on? Fly there, then check.
  FR: Un élève de 60 kg monte sur une balance qui indique 222 N. Sur quel astre se trouve-t-il ? Allez-y, puis vérifiez.
- EN: Yes: g = W ÷ m = 222 ÷ 60 = 3.7 m/s². Mercury and Mars both have g = 3.7 m/s²: Mars is wider but less dense.
  FR: Oui : g = P ÷ m = 222 ÷ 60 = 3,7 m/s². Mercure et Mars ont toutes deux g = 3,7 m/s² : Mars est plus large mais moins dense.
- EN: Not there: ${p.at}, 60 kg weighs ${fmt(60 * p.gravity)} N. Work out g = W ÷ m first.
  FR: Pas ici : ${p.at}, 60 kg pèsent ${fmt(60 * p.gravity)} N. Calculez d’abord g = P ÷ m.
- EN: Slow fall
  FR: Chute lente
- EN: A ball dropped from 2 m takes 1.58 s to land. Where are you?
  FR: Une balle lâchée de 2 m met 1,58 s à toucher le sol. Où êtes-vous ?
- EN: Right: g = 2h ÷ t² = 4 ÷ 1.58² ≈ 1.6 m/s², the Moon.
  FR: Exact : g = 2h ÷ t² = 4 ÷ 1,58² ≈ 1,6 m/s², c’est la Lune.
- EN: Not quite: there it would take ${…} s. Rearrange t = √(2h/g) to get g = 2h ÷ t².
  FR: Pas tout à fait : là-bas, il faudrait ${…} s. Transformez t = √(2h/g) pour obtenir g = 2h ÷ t².
- EN: A day longer than a year
  FR: Un jour plus long qu’une année
- EN: On one planet, a day (sunrise to sunrise) lasts longer than its year. Find it.
  FR: Sur une planète, un jour (d’un lever de Soleil au suivant) dure plus longtemps que son année. Trouvez-la.
- EN: Yes: Mercury’s day is 176 Earth days and its year only 88. Venus is close, but its day (117 days) is still shorter than its year (225 days).
  FR: Oui : sur Mercure, le jour dure 176 jours terrestres et l’année seulement 88. Vénus n’en est pas loin, mais son jour (117 jours) reste plus court que son année (225 jours).
- EN: n/a
  FR: sans objet
- EN: ${p.short}: day ${day}, year ${year}. Compare the two in each card.
  FR: ${p.short} : jour ${day}, année ${year}. Comparez les deux dans chaque fiche.
- EN: Use the numbers in the Explore cards. For the first three, fly to your answer and press Check.
  FR: Servez-vous des données des fiches de l’onglet Explorer. Pour les trois premiers, allez sur votre réponse et appuyez sur Vérifier.
- EN: Solved.
  FR: Réussi.
- EN: Check: is it ${selected.body.the}?
  FR: Vérifier : est-ce ${selected.body.the} ?
- EN: Pick a world first
  FR: Choisissez d’abord un astre
- EN: Challenge solved
  FR: Défi réussi
- EN: Try again.
  FR: Réessayez.
- EN: Mars is 1.524 AU from the Sun. Use T² = a³ (T in Earth years, a in AU) to find the length of its year, to 2 decimals.
  FR: Mars est à 1,524 UA du Soleil. Utilisez T² = a³ (T en années terrestres, a en UA) pour trouver la durée de son année, à 2 décimales près.
- EN: Mars year in Earth years
  FR: Année de Mars en années terrestres
- EN: years
  FR: années
- EN: Check
  FR: Vérifier
- EN: T = 1.524^1.5 ≈ 1.88 years, which is 687 days: exactly NASA’s value.
  FR: T = 1,524^1,5 ≈ 1,88 an, soit 687 jours : exactement la valeur de la NASA.
- EN: Type a number of years first.
  FR: Saisissez d’abord un nombre d’années.
- EN: Nearly.
  FR: Presque.
- EN: 3.54 is a³, which equals T². Now take the square root.
  FR: 3,54 est a³, qui est égal à T². Prenez maintenant la racine carrée.
- EN: Not yet.
  FR: Pas encore.
- EN: Cube 1.524, then take the square root: T = √(a³).
  FR: Élevez 1,524 au cube, puis prenez la racine carrée : T = √(a³).
- EN: Explore
  FR: Explorer
- EN: Not to scale. Sizes and distances are squeezed so everything fits. For real: if Earth were a 1 cm marble, the Sun would be 1.09 m wide and 117 m away, and Neptune 3.5 km away.
  FR: Pas à l’échelle. Les tailles et les distances sont resserrées pour que tout tienne à l’écran. En vrai : si la Terre était une bille de 1 cm, le Soleil ferait 1,09 m de large et serait à 117 m, et Neptune à 3,5 km.
- EN: Planet sizes
  FR: Taille des planètes
- EN: Squeezed sizes
  FR: Tailles resserrées
- EN: True to the Sun
  FR: À l’échelle du Soleil
- EN: True sizes: planets shown at their real size compared with the Sun.
  FR: Tailles réelles : les planètes sont montrées à leur vraie taille par rapport au Soleil.
- EN: Squeezed sizes.
  FR: Tailles resserrées.
- EN: True sizes
  FR: Tailles réelles
- EN: Planets now have their real size compared with the Sun. Earth is 109 times narrower than the Sun.
  FR: Les planètes ont maintenant leur vraie taille par rapport au Soleil. La Terre est 109 fois moins large que le Soleil.
- EN: Pause orbits
  FR: Mettre les orbites en pause
- EN: Play orbits
  FR: Lancer les orbites
- EN: Whole system
  FR: Vue d’ensemble
- EN: Worlds
  FR: Astres
- EN: Challenges
  FR: Défis

## Atom (chemistry, physics)

### src/scenes/atom/atom.ts

- EN: Shell ${i + 1}:
  FR: Couche ${i + 1} :
- EN: Nucleus
  FR: Noyau
- EN: Shell ${i + 1}
  FR: Couche ${i + 1}
- EN: No element yet
  FR: Pas encore d’élément
- EN: Just neutrons. A lone neutron decays in about 15 minutes. Add a proton to make an element.
  FR: Seulement des neutrons. Un neutron isolé se désintègre en 15 minutes environ. Ajoutez un proton pour former un élément.
- EN: Empty
  FR: Vide
- EN: Electrons alone are not an atom. Add a proton.
  FR: Des électrons seuls ne font pas un atome. Ajoutez un proton.
- EN: Add a proton to start.
  FR: Ajoutez un proton pour commencer.
- EN: Stable nucleus
  FR: Noyau stable
- EN: ${iso} is one of the stable forms ${E.of}.
  FR: ${iso} : l’une des formes stables ${E.of}.
- EN: Radioactive
  FR: Radioactif
- EN: or
  FR: ou
- EN: Unstable nucleus
  FR: Noyau instable
- EN: This nucleus would fall apart or decay. Stable forms ${E.of} have ${counts} neutrons: try ${want}.
  FR: Ce noyau se briserait ou se désintégrerait. Les formes stables ${E.of} ont ${counts} neutrons : essayez ${want}.
- EN: Neutral atom: protons = electrons.
  FR: Atome neutre : protons = électrons.
- EN: Positive ion (cation): ${qn} more proton${qn > 1 ? 's' : ''} than electrons, charge ${qn}+.
  FR: Ion positif (cation) : ${qn} proton${qn > 1 ? 's' : ''} de plus que d’électrons, charge ${qn}+.
- EN: Negative ion (anion): ${-qn} more electron${qn < -1 ? 's' : ''} than protons, charge ${-qn}−.
  FR: Ion négatif (anion) : ${-qn} électron${qn < -1 ? 's' : ''} de plus que de protons, charge ${-qn}−.
- EN: no element
  FR: aucun élément
- EN: Add protons to choose an element
  FR: Ajoutez des protons pour choisir un élément
- EN: Electron shells:
  FR: Couches électroniques :
- EN: none
  FR: aucune
- EN: ${sh[sh.length - 1]} in the outer shell
  FR: ${sh[sh.length - 1]} sur la couche externe
- EN: (built)
  FR: (construit)
- EN: , built
  FR: , construit
- EN: , current
  FR: , actuel
- EN: New element: ${E.name}
  FR: Nouvel élément : ${E.name}
- EN: ${isotope(E.name, A())} is stable and neutral. ${got} of ${ATOM_ELEMENTS_NEEDED} for ${…}.
  FR: ${isotope(E.name, A())} est stable et neutre. ${got} sur ${ATOM_ELEMENTS_NEEDED} pour le badge ${…}.
- EN: Build complete: ${b.title}
  FR: Construction réussie : ${b.title}
- EN: No element
  FR: Aucun élément
- EN: ${…} ${en}
  FR: ${fr} ${…}
- EN: Atom set
  FR: Atome défini
- EN: Next
  FR: Ensuite
- EN: Start
  FR: Départ
- EN: Add a proton. The number of protons decides the element.
  FR: Ajoutez un proton. C’est le nombre de protons qui détermine l’élément.
- EN: Build stable, neutral atoms of different elements (${f}/${ATOM_ELEMENTS_NEEDED}).
  FR: Construisez des atomes stables et neutres d’éléments différents (${f}/${ATOM_ELEMENTS_NEEDED}).
- EN: Try the builds in Challenges (${b}/${BUILDS.length}).
  FR: Essayez les constructions de l’onglet Défis (${b}/${BUILDS.length}).
- EN: Take the quiz to earn ${badgeName('atomic-ace')}.
  FR: Faites le quiz pour gagner le badge ${badgeName('atomic-ace')}.
- EN: Done
  FR: Terminé
- EN: All three atom badges earned. Press Esc to go back to the island.
  FR: Les trois badges de l’atome sont gagnés. Appuyez sur Échap pour revenir à l’île.
- EN: Use the counters in Build. A challenge completes as soon as your atom matches.
  FR: Utilisez les compteurs de l’onglet Construire. Un défi est réussi dès que votre atome correspond.
- EN: Done.
  FR: Réussi.
- EN: Show me how many
  FR: Montrez-moi combien
- EN: ${parts}. Now build it.
  FR: ${parts}. À vous de le construire.
- EN: Build
  FR: Construire
- EN: Decide the element (Z). Key P
  FR: Déterminent l’élément (Z). Touche P
- EN: Change the isotope. Key N
  FR: Changent l’isotope. Touche N
- EN: Electrons
  FR: Électrons
- EN: electron
  FR: électron
- EN: Change the charge. Key E
  FR: Changent la charge. Touche E
- EN: Remove one ${one}
  FR: Retirer un ${one}
- EN: Add one ${one}
  FR: Ajouter un ${one}
- EN: Electron model
  FR: Modèle des électrons
- EN: Shell model
  FR: Modèle en couches
- EN: Electron cloud
  FR: Nuage électronique
- EN: Electron cloud: where electrons are likely to be found.
  FR: Nuage électronique : là où l’on a des chances de trouver les électrons.
- EN: Shell model.
  FR: Modèle en couches.
- EN: Empty
  FR: Vider
- EN: Elements you have built (stable and neutral):
  FR: Éléments que vous avez construits (stables et neutres) :
- EN: A model, not a photo. Real electrons are not tiny planets on rings: they form fuzzy clouds (orbitals). The shell picture still counts them correctly: 2, then 8, then 8. And the nucleus is drawn far too big: it is 10,000 to 100,000 times smaller than the atom, like a pea in the middle of a stadium, yet holds over 99.9% of the mass.
  FR: Un modèle, pas une photo. Les vrais électrons ne sont pas de petites planètes sur des anneaux : ils forment des nuages flous (les orbitales). Le modèle en couches les compte quand même correctement : 2, puis 8, puis 8. Et le noyau est dessiné bien trop gros : il est 10 000 à 100 000 fois plus petit que l’atome, comme un petit pois au milieu d’un stade, et contient pourtant plus de 99,9 % de la masse.
- EN: Challenges
  FR: Défis

### src/scenes/atom/data.ts

- EN: Hydrogen
  FR: Hydrogène
- EN: of hydrogen
  FR: de l’hydrogène
- EN: Helium
  FR: Hélium
- EN: of helium
  FR: de l’hélium
- EN: of lithium
  FR: du lithium
- EN: Beryllium
  FR: Béryllium
- EN: of beryllium
  FR: du béryllium
- EN: Boron
  FR: Bore
- EN: of boron
  FR: du bore
- EN: Carbon
  FR: Carbone
- EN: of carbon
  FR: du carbone
- EN: Nitrogen
  FR: Azote
- EN: of nitrogen
  FR: de l’azote
- EN: Oxygen
  FR: Oxygène
- EN: of oxygen
  FR: de l’oxygène
- EN: Fluorine
  FR: Fluor
- EN: of fluorine
  FR: du fluor
- EN: Neon
  FR: Néon
- EN: of neon
  FR: du néon
- EN: of sodium
  FR: du sodium
- EN: Magnesium
  FR: Magnésium
- EN: of magnesium
  FR: du magnésium
- EN: of aluminium
  FR: de l’aluminium
- EN: Silicon
  FR: Silicium
- EN: of silicon
  FR: du silicium
- EN: Phosphorus
  FR: Phosphore
- EN: of phosphorus
  FR: du phosphore
- EN: Sulfur
  FR: Soufre
- EN: of sulfur
  FR: du soufre
- EN: Chlorine
  FR: Chlore
- EN: of chlorine
  FR: du chlore
- EN: of argon
  FR: de l’argon
- EN: of potassium
  FR: du potassium
- EN: of calcium
  FR: du calcium
- EN: ${name}-${a}
  FR: ${name} ${a}
- EN: Deuterium, or heavy hydrogen. Stable: about 1 hydrogen atom in 6,400 is this kind.
  FR: Deutérium, ou hydrogène lourd. Stable : environ 1 atome d’hydrogène sur 6 400 est de ce type.
- EN: Tritium: radioactive, half-life 12.3 years. Used in glow-in-the-dark signs.
  FR: Tritium : radioactif, demi-vie de 12,3 ans. Utilisé dans les panneaux qui brillent dans le noir.
- EN: Radioactive, half-life 5,730 years. Living things take it in; after death it decays, which lets scientists date old remains.
  FR: Radioactif, demi-vie de 5 730 ans. Les êtres vivants en absorbent ; après la mort, il se désintègre, ce qui permet aux scientifiques de dater des restes anciens.
- EN: Radioactive but very long-lived (half-life 1.25 billion years). It is why bananas are very slightly radioactive.
  FR: Radioactif mais à très longue durée de vie (demi-vie de 1,25 milliard d’années). C’est pourquoi les bananes sont très légèrement radioactives.
- EN: Very long-lived: its half-life is about 10¹⁹ years, far longer than the age of the universe.
  FR: Très longue durée de vie : sa demi-vie est d’environ 10¹⁹ ans, bien plus que l’âge de l’Univers.
- EN: Splits into two helium-4 nuclei almost instantly.
  FR: Se sépare presque instantanément en deux noyaux d’hélium 4.
- EN: Group 18: a noble gas, very unreactive
  FR: Groupe 18 : un gaz noble, très peu réactif
- EN: Group 1: an alkali metal, reacts with water
  FR: Groupe 1 : un métal alcalin, réagit avec l’eau
- EN: Group 2: an alkaline earth metal
  FR: Groupe 2 : un métal alcalino-terreux
- EN: Group 17: a halogen, very reactive
  FR: Groupe 17 : un halogène, très réactif
- EN: Group 1, but a non-metal: a gas
  FR: Groupe 1, mais un non-métal : un gaz
- EN: Group 1: an alkali metal
  FR: Groupe 1 : un métal alcalin
- EN: Group 13
  FR: Groupe 13
- EN: Group 14: forms four bonds, the basis of life
  FR: Groupe 14 : forme quatre liaisons, la base du vivant
- EN: Group 15
  FR: Groupe 15
- EN: Group 16
  FR: Groupe 16
- EN: Group 13: a light metal
  FR: Groupe 13 : un métal léger
- EN: Group 14: a semiconductor, used in chips
  FR: Groupe 14 : un semi-conducteur, utilisé dans les puces électroniques
- EN: Hydrogen-1
  FR: Hydrogène 1
- EN: Build the simplest atom of all.
  FR: Construisez l’atome le plus simple de tous.
- EN: One proton and one electron, and no neutron. Most of the universe’s atoms are this one.
  FR: Un proton, un électron, et aucun neutron. La plupart des atomes de l’Univers sont de ce type.
- EN: Carbon-12
  FR: Carbone 12
- EN: Build a neutral carbon-12 atom.
  FR: Construisez un atome neutre de carbone 12.
- EN: Z = 6, A = 12, so 6 neutrons. Shells 2, 4: four outer electrons, so carbon makes four bonds.
  FR: Z = 6, A = 12, donc 6 neutrons. Couches 2, 4 : quatre électrons externes, donc le carbone forme quatre liaisons.
- EN: An alpha particle
  FR: Une particule alpha
- EN: Build a helium-4 nucleus with no electrons at all.
  FR: Construisez un noyau d’hélium 4, sans aucun électron.
- EN: Two protons, two neutrons, charge 2+. Some radioactive nuclei throw these out (alpha decay).
  FR: Deux protons, deux neutrons, charge 2+. Certains noyaux radioactifs en émettent (désintégration alpha).
- EN: A sodium ion, Na⁺
  FR: Un ion sodium, Na⁺
- EN: Build sodium-23, then make it a positive ion.
  FR: Construisez du sodium 23, puis faites-en un ion positif.
- EN: Sodium loses its single outer electron, leaving full shells 2, 8 and a charge of +1. That’s the sodium in table salt.
  FR: Le sodium perd son unique électron externe : il reste des couches complètes 2, 8 et une charge de +1. C’est le sodium du sel de table.
- EN: Carbon-14
  FR: Carbone 14
- EN: Build the radioactive carbon used to date old remains.
  FR: Construisez le carbone radioactif qui sert à dater des restes anciens.
- EN: Same 6 protons as carbon-12, but 8 neutrons. Same chemistry, unstable nucleus: half-life 5,730 years.
  FR: Les mêmes 6 protons que le carbone 12, mais 8 neutrons. Même chimie, noyau instable : demi-vie de 5 730 ans.
- EN: A fluoride ion, F⁻
  FR: Un ion fluorure, F⁻
- EN: Build fluorine-19 and give it one extra electron.
  FR: Construisez du fluor 19 et donnez-lui un électron de plus.
- EN: Fluorine gains one electron to fill its outer shell (2, 8), so it carries a charge of −1. Fluoride is in toothpaste.
  FR: Le fluor gagne un électron pour compléter sa couche externe (2, 8) : il porte donc une charge de −1. On trouve du fluorure dans le dentifrice.
- EN: How many neutrons are in chlorine-35? (Z = 17)
  FR: Combien de neutrons y a-t-il dans le chlore 35 ? (Z = 17)
- EN: An atom has 11 protons and 10 electrons. What is it?
  FR: Un atome a 11 protons et 10 électrons. De quoi s’agit-il ?
- EN: A neon atom
  FR: Un atome de néon
- EN: A sodium ion, Na⁻
  FR: Un ion sodium, Na⁻
- EN: A neutral sodium atom
  FR: Un atome de sodium neutre
- EN: 11 protons make it sodium, whatever the electrons. One electron fewer than protons gives a charge of +1: Na⁺. Neon has 10 protons.
  FR: Avec 11 protons, c’est du sodium, quel que soit le nombre d’électrons. Un électron de moins que de protons donne une charge de +1 : Na⁺. Le néon a 10 protons.
- EN: Carbon-12 and carbon-14 have different numbers of…
  FR: Le carbone 12 et le carbone 14 n’ont pas le même nombre de…
- EN: electrons
  FR: électrons
- EN: electron shells
  FR: couches électroniques
- EN: Isotopes of one element share the proton number (6 for carbon) but differ in neutrons: 6 and 8. Their chemistry is the same.
  FR: Les isotopes d’un même élément ont le même nombre de protons (6 pour le carbone) mais pas le même nombre de neutrons : 6 et 8. Leur chimie est la même.
- EN: What is the electron arrangement of magnesium (Z = 12)?
  FR: Quelle est la répartition des électrons du magnésium (Z = 12) ?
- EN: Fill the shells in order: 2, then 8, then the last 2 in the third shell. Two outer electrons put magnesium in group 2.
  FR: Remplissez les couches dans l’ordre : 2, puis 8, puis les 2 derniers sur la troisième couche. Avec deux électrons externes, le magnésium est dans le groupe 2.
- EN: Most of the volume of an atom is…
  FR: La plus grande partie du volume d’un atome est…
- EN: nearly empty space around a tiny nucleus
  FR: du vide, ou presque, autour d’un noyau minuscule
- EN: the nucleus
  FR: le noyau
- EN: electrons packed tightly together
  FR: des électrons serrés les uns contre les autres
- EN: air
  FR: de l’air
- EN: The nucleus is 10,000 to 100,000 times smaller across than the atom, yet holds over 99.9% of its mass. The rest is where the electrons are likely to be found.
  FR: Le noyau est 10 000 à 100 000 fois plus petit que l’atome, et il contient pourtant plus de 99,9 % de sa masse. Le reste est la zone où l’on a des chances de trouver les électrons.

## Cell (biology)

### src/scenes/cell/cell.ts

- EN: ${part.name}: new part found.
  FR: ${part.name} : nouvel élément trouvé.
- EN: Next
  FR: Ensuite
- EN: Find every part of the cell (${f}/${CELL_PARTS.length}). Tap a part, or pick it below.
  FR: Trouvez tous les éléments de la cellule (${f}/${CELL_PARTS.length}). Touchez un élément, ou choisissez-le ci-dessous.
- EN: Solve the challenges (${c}/${CELL_CHALLENGES.length}).
  FR: Réussissez les défis (${c}/${CELL_CHALLENGES.length}).
- EN: Take the quiz to earn ${badgeName('cell-scholar')}.
  FR: Faites le quiz pour gagner le badge ${badgeName('cell-scholar')}.
- EN: Done
  FR: Terminé
- EN: All three cell badges earned. Press Esc to go back to the island.
  FR: Les trois badges de la cellule sont gagnés. Appuyez sur Échap pour revenir à l’île.
- EN: Tap a part of the cell
  FR: Touchez un élément de la cellule
- EN: A quarter of the cell is cut away so you can see inside. Tap any coloured part, or pick one above. Drag to turn, pinch or + − to zoom.
  FR: Un quart de la cellule est découpé pour que vous puissiez voir l’intérieur. Touchez un élément coloré, ou choisissez-en un ci-dessus. Glissez pour tourner, pincez ou utilisez + − pour zoomer.
- EN: The rest of the cell is faded so nothing hides this part. Whole cell shows everything again.
  FR: Le reste de la cellule est estompé pour que rien ne cache cet élément. Cellule entière réaffiche tout.
- EN: Job:
  FR: Rôle :
- EN: Real size
  FR: Taille réelle
- EN: Colour here
  FR: Couleur ici
- EN: thin lines
  FR: lignes fines
- EN: blocks
  FR: blocs
- EN: For the first four, select a part (tap it or use the Explore list), then press Check.
  FR: Pour les quatre premiers, sélectionnez un élément (touchez-le ou utilisez la liste de l’onglet Explorer), puis appuyez sur Vérifier.
- EN: Solved.
  FR: Réussi.
- EN: Check: ${selected.name}
  FR: Vérifier : ${selected.name}
- EN: Select a part first
  FR: Sélectionnez d’abord un élément
- EN: Challenge solved
  FR: Défi réussi
- EN: The ${…}: ${job} Try another part.
  FR: ${selected.name} : ${job} Essayez un autre élément.
- EN: Not this one.
  FR: Pas celui-ci.
- EN: Make and export a protein
  FR: Fabriquer et exporter une protéine
- EN: Put the steps in order, from the gene to outside the cell. Use the arrows to move a step.
  FR: Remettez les étapes dans l’ordre, du gène jusqu’à l’extérieur de la cellule. Utilisez les flèches pour déplacer une étape.
- EN: Steps, in your order
  FR: Étapes, dans votre ordre
- EN: Move step up: ${PATHWAY[stepIdx]}
  FR: Monter l’étape : ${PATHWAY[stepIdx]}
- EN: Move step down: ${PATHWAY[stepIdx]}
  FR: Descendre l’étape : ${PATHWAY[stepIdx]}
- EN: Moved to position ${j + 1}.
  FR: Déplacée en position ${j + 1}.
- EN: Gene → mRNA → ribosome on the rough ER → vesicle → Golgi → vesicle → out of the cell.
  FR: Gène → ARNm → ribosome du RE rugueux → vésicule → Golgi → vésicule → extérieur de la cellule.
- EN: Show the path in 3D
  FR: Montrer le trajet en 3D
- EN: Check my order
  FR: Vérifier mon ordre
- EN: Pathway complete
  FR: Trajet réussi
- EN: Watch the protein travel through the cell.
  FR: Regardez la protéine voyager dans la cellule.
- EN: ${right} of ${PATHWAY.length} in the right place (marked green). Start from the DNA in the nucleus.
  FR: ${right} sur ${PATHWAY.length} à la bonne place (en vert). Partez de l’ADN, dans le noyau.
- EN: Explore
  FR: Explorer
- EN: A typical animal cell is about 10 to 30 µm across. Real cells are crowded and come in many shapes: a nerve cell can be over a metre long, and red blood cells have no nucleus at all.
  FR: Une cellule animale typique mesure environ 10 à 30 µm. Les vraies cellules sont très encombrées et ont des formes très variées : une cellule nerveuse peut dépasser un mètre de long, et les globules rouges n’ont pas de noyau du tout.
- EN: Show all labels
  FR: Afficher toutes les étiquettes
- EN: Hide labels
  FR: Masquer les étiquettes
- EN: Whole cell
  FR: Cellule entière
- EN: Parts of the cell
  FR: Éléments de la cellule
- EN: Challenges
  FR: Défis

### src/scenes/cell/data.ts

- EN: Cell membrane
  FR: Membrane plasmique
- EN: Controls what enters and leaves the cell.
  FR: Contrôle ce qui entre dans la cellule et ce qui en sort.
- EN: A double layer of lipid molecules with proteins that work as channels, pumps and signal receivers.
  FR: Une double couche de lipides, avec des protéines qui servent de canaux, de pompes et de récepteurs de signaux.
- EN: About 7 to 10 nm thick
  FR: Environ 7 à 10 nm d’épaisseur
- EN: Nucleus
  FR: Noyau
- EN: Stores the cell’s DNA and controls what the cell does, by deciding which genes are read.
  FR: Contient l’ADN de la cellule et dirige son activité, en déterminant quels gènes sont lus.
- EN: Wrapped in a double membrane, the nuclear envelope. Its pores let mRNA out to the ribosomes.
  FR: Entouré d’une double membrane, l’enveloppe nucléaire. Ses pores laissent sortir l’ARNm vers les ribosomes.
- EN: About 5 to 10 µm across
  FR: Environ 5 à 10 µm de diamètre
- EN: Nucleolus
  FR: Nucléole
- EN: Builds the parts of ribosomes.
  FR: Fabrique les constituants des ribosomes.
- EN: A dense patch inside the nucleus. It has no membrane of its own.
  FR: Une zone dense à l’intérieur du noyau. Il n’a pas de membrane propre.
- EN: About 1 to 2 µm
  FR: Environ 1 à 2 µm
- EN: Mitochondria
  FR: Mitochondries
- EN: Release the energy stored in glucose (aerobic respiration) and store it in ATP, the cell’s energy currency.
  FR: Libèrent l’énergie contenue dans le glucose (respiration aérobie) et la stockent sous forme d’ATP, la monnaie énergétique de la cellule.
- EN: They don’t create energy: they transfer it. The folds of the inner membrane (cristae) give more surface for the reactions. They even carry a little DNA of their own.
  FR: Elles ne créent pas d’énergie : elles la transfèrent. Les replis de la membrane interne (les crêtes) offrent plus de surface aux réactions. Elles possèdent même un peu d’ADN à elles.
- EN: About 1 to 2 µm long
  FR: Environ 1 à 2 µm de long
- EN: Build proteins by joining amino acids in the order the mRNA spells out.
  FR: Fabriquent les protéines en assemblant les acides aminés dans l’ordre indiqué par l’ARNm.
- EN: Some float free in the cytoplasm and make proteins used inside the cell; others sit on the rough ER.
  FR: Certains flottent librement dans le cytoplasme et fabriquent des protéines utilisées dans la cellule ; d’autres sont fixés sur le RE rugueux.
- EN: About 25 to 30 nm
  FR: Environ 25 à 30 nm
- EN: Rough ER
  FR: RE rugueux
- EN: A network of folded membranes covered in ribosomes. It makes and folds proteins that will be exported or built into membranes.
  FR: Un réseau de membranes repliées, couvertes de ribosomes. Il fabrique et replie les protéines destinées à être exportées ou intégrées aux membranes.
- EN: It is joined to the nuclear envelope. “ER” stands for endoplasmic reticulum.
  FR: Il est relié à l’enveloppe nucléaire. « RE » signifie réticulum endoplasmique ; on dit aussi RE granuleux (REG).
- EN: Spreads through much of the cell
  FR: S’étend dans une grande partie de la cellule
- EN: Smooth ER
  FR: RE lisse
- EN: Makes lipids such as the ones in membranes. In liver cells it also helps break down drugs and poisons.
  FR: Fabrique des lipides, comme ceux des membranes. Dans les cellules du foie, il aide aussi à dégrader les médicaments et les poisons.
- EN: Tubes like the rough ER, but with no ribosomes on them.
  FR: Des tubes comme ceux du RE rugueux, mais sans ribosomes.
- EN: Tubes about 50 nm wide
  FR: Tubes d’environ 50 nm de large
- EN: Golgi apparatus
  FR: Appareil de Golgi
- EN: Modifies, sorts and packages proteins and lipids into vesicles, and sends them where they are needed.
  FR: Modifie, trie et emballe les protéines et les lipides dans des vésicules, puis les envoie là où ils sont nécessaires.
- EN: A stack of flattened sacs. Think of it as the cell’s post office.
  FR: Un empilement de sacs aplatis. Imaginez le bureau de poste de la cellule.
- EN: A few µm across
  FR: Quelques µm de large
- EN: Small sacs of digestive enzymes that break down waste, worn-out parts and food the cell has taken in.
  FR: De petits sacs d’enzymes digestives qui décomposent les déchets, les éléments usés et les aliments absorbés par la cellule.
- EN: The cell’s recycling centre: the pieces are reused.
  FR: Le centre de recyclage de la cellule : les morceaux sont réutilisés.
- EN: About 0.1 to 1 µm
  FR: Environ 0,1 à 1 µm
- EN: Vesicles
  FR: Vésicules
- EN: Small membrane bubbles that carry materials around the cell, and out of it by exocytosis.
  FR: De petites bulles de membrane qui transportent des substances dans la cellule, et vers l’extérieur par exocytose.
- EN: They bud off the ER and the Golgi, then fuse with their target.
  FR: Elles se détachent du RE et de l’appareil de Golgi, puis fusionnent avec leur cible.
- EN: About 50 to 100 nm
  FR: Environ 50 à 100 nm
- EN: Organises the cell’s microtubules, and helps pull the chromosomes apart when the cell divides.
  FR: Organise les microtubules de la cellule et aide à séparer les chromosomes quand la cellule se divise.
- EN: It holds two centrioles set at right angles to each other.
  FR: Il contient deux centrioles disposés à angle droit l’un par rapport à l’autre.
- EN: About 0.5 µm
  FR: Environ 0,5 µm
- EN: Cytoskeleton
  FR: Cytosquelette
- EN: A network of protein fibres that gives the cell its shape, holds the organelles in place and moves things around.
  FR: Un réseau de fibres de protéines qui donne sa forme à la cellule, maintient les organites en place et déplace des éléments.
- EN: Made of microtubules, actin filaments and intermediate filaments. Shown here as thin lines.
  FR: Constitué de microtubules, de filaments d’actine et de filaments intermédiaires. Représenté ici par des lignes fines.
- EN: Fibres 7 to 25 nm wide
  FR: Fibres de 7 à 25 nm de large
- EN: Where is the DNA?
  FR: Où est l’ADN ?
- EN: Find where the cell keeps almost all of its DNA.
  FR: Trouvez l’endroit où la cellule garde presque tout son ADN.
- EN: Yes: the nucleus holds the DNA, organised as chromosomes.
  FR: Oui : le noyau contient l’ADN, organisé en chromosomes.
- EN: Close: the nucleolus sits inside the right place. Pick the whole thing around it.
  FR: Presque : le nucléole se trouve à l’intérieur du bon endroit. Choisissez l’ensemble qui l’entoure.
- EN: Good thinking: mitochondria do carry a little DNA of their own, but almost all of it is somewhere else.
  FR: Bien vu : les mitochondries possèdent un peu d’ADN à elles, mais presque tout l’ADN est ailleurs.
- EN: Energy into ATP
  FR: De l’énergie à l’ATP
- EN: Find the organelle that releases energy from glucose and stores it in ATP.
  FR: Trouvez l’organite qui libère l’énergie du glucose et la stocke sous forme d’ATP.
- EN: Right: mitochondria carry out aerobic respiration and store the energy in ATP.
  FR: Exact : les mitochondries réalisent la respiration aérobie et stockent l’énergie sous forme d’ATP.
- EN: The post office
  FR: Le bureau de poste
- EN: Find the organelle that sorts and packages proteins for delivery.
  FR: Trouvez l’organite qui trie et emballe les protéines avant leur livraison.
- EN: Yes: the Golgi apparatus modifies, sorts and packs proteins into vesicles.
  FR: Oui : l’appareil de Golgi modifie, trie et emballe les protéines dans des vésicules.
- EN: Close: the rough ER makes the proteins. The sorting and packing happens next door.
  FR: Presque : le RE rugueux fabrique les protéines. Le tri et l’emballage se font juste à côté.
- EN: The recycling centre
  FR: Le centre de recyclage
- EN: Find the organelle that digests worn-out parts.
  FR: Trouvez l’organite qui digère les éléments usés.
- EN: Right: lysosomes hold digestive enzymes and break down old parts for reuse.
  FR: Exact : les lysosomes contiennent des enzymes digestives et décomposent les vieux éléments pour les réutiliser.
- EN: In the nucleus, a gene in the DNA is copied into mRNA.
  FR: Dans le noyau, un gène de l’ADN est copié en ARNm.
- EN: The mRNA leaves the nucleus through a nuclear pore.
  FR: L’ARNm quitte le noyau par un pore nucléaire.
- EN: A ribosome on the rough ER reads the mRNA and builds the protein.
  FR: Un ribosome du RE rugueux lit l’ARNm et fabrique la protéine.
- EN: A transport vesicle carries the protein to the Golgi apparatus.
  FR: Une vésicule de transport amène la protéine à l’appareil de Golgi.
- EN: The Golgi modifies the protein and packs it into a new vesicle.
  FR: L’appareil de Golgi modifie la protéine et l’emballe dans une nouvelle vésicule.
- EN: The vesicle fuses with the cell membrane and releases the protein (exocytosis).
  FR: La vésicule fusionne avec la membrane plasmique et libère la protéine (exocytose).
- EN: Which organelle builds proteins from mRNA instructions?
  FR: Quel organite fabrique les protéines à partir des instructions de l’ARNm ?
- EN: Ribosomes join amino acids in the order the mRNA spells out. The nucleolus only builds the parts of ribosomes.
  FR: Les ribosomes assemblent les acides aminés dans l’ordre indiqué par l’ARNm. Le nucléole fabrique seulement les constituants des ribosomes.
- EN: A pancreas cell makes and exports lots of digestive enzymes (proteins). What will it have plenty of?
  FR: Une cellule du pancréas fabrique et exporte beaucoup d’enzymes digestives (des protéines). Que contient-elle en grande quantité ?
- EN: Rough ER and Golgi apparatus
  FR: RE rugueux et appareil de Golgi
- EN: Lysosomes and centrioles
  FR: Lysosomes et centrioles
- EN: Smooth ER only
  FR: RE lisse uniquement
- EN: Several nuclei
  FR: Plusieurs noyaux
- EN: Proteins for export are made on the rough ER and packaged by the Golgi, so secreting cells are packed with both.
  FR: Les protéines à exporter sont fabriquées sur le RE rugueux et emballées par l’appareil de Golgi : les cellules sécrétrices en sont donc remplies.
- EN: What do mitochondria do?
  FR: Que font les mitochondries ?
- EN: Release energy from glucose and store it in ATP
  FR: Elles libèrent l’énergie du glucose et la stockent sous forme d’ATP
- EN: Create energy from nothing
  FR: Elles créent de l’énergie à partir de rien
- EN: Store the cell’s DNA
  FR: Elles contiennent l’ADN de la cellule
- EN: Package proteins for export
  FR: Elles emballent les protéines à exporter
- EN: Energy is never created. Mitochondria transfer the chemical energy in glucose to ATP during aerobic respiration.
  FR: L’énergie n’est jamais créée. Pendant la respiration aérobie, les mitochondries transfèrent l’énergie chimique du glucose à l’ATP.
- EN: Roughly how wide is a typical animal cell?
  FR: Quelle est, à peu près, la largeur d’une cellule animale typique ?
- EN: 10 to 30 µm
  FR: 10 à 30 µm
- EN: 1 to 3 mm
  FR: 1 à 3 mm
- EN: 10 to 30 nm
  FR: 10 à 30 nm
- EN: 1 to 3 cm
  FR: 1 à 3 cm
- EN: About 10 to 30 micrometres: more than 30 cells would fit side by side across 1 mm. That’s why we need microscopes.
  FR: Environ 10 à 30 micromètres : plus de 30 cellules tiendraient côte à côte sur 1 mm. C’est pourquoi il faut un microscope.
- EN: Which structure controls what enters and leaves the cell?
  FR: Quelle structure contrôle ce qui entre dans la cellule et ce qui en sort ?
- EN: The membrane is a lipid bilayer with protein channels and pumps that let some substances through and keep others out.
  FR: La membrane est une bicouche lipidique avec des canaux et des pompes protéiques qui laissent passer certaines substances et en retiennent d’autres.

## Island facts and scene introductions

### src/hub/facts.ts

- EN: Physics
  FR: Physique
- EN: Chemistry
  FR: Chimie
- EN: Biology
  FR: Biologie
- EN: Sunlight takes about 8 minutes 20 seconds to reach Earth: 150 million km at 300,000 km per second.
  FR: La lumière du Soleil met environ 8 minutes 20 secondes pour atteindre la Terre : 150 millions de km à 300 000 km par seconde.
- EN: Fold a 0.1 mm sheet of paper in half 42 times and it would be 0.1 mm × 2⁴² ≈ 440,000 km thick: past the Moon.
  FR: Pliez en deux 42 fois une feuille de papier de 0,1 mm : elle ferait 0,1 mm × 2⁴² ≈ 440 000 km d’épaisseur, plus loin que la Lune.
- EN: Your body holds about 7 × 10²⁷ atoms, far more than the number of stars in the observable universe.
  FR: Votre corps contient environ 7 × 10²⁷ atomes, bien plus que le nombre d’étoiles dans l’Univers observable.
- EN: Your bone marrow makes roughly 2 to 3 million new red blood cells every second.
  FR: Votre moelle osseuse fabrique environ 2 à 3 millions de nouveaux globules rouges chaque seconde.
- EN: With no air, a hammer and a feather fall together. Astronaut David Scott showed it on the Moon in 1971.
  FR: Sans air, un marteau et une plume tombent ensemble. L’astronaute David Scott l’a montré sur la Lune en 1971.
- EN: Kepler found that a planet’s year squared is proportional to its distance cubed: T² ∝ a³. Try it in the Solar System.
  FR: Kepler a découvert que le carré de l’année d’une planète est proportionnel au cube de sa distance au Soleil : T² ∝ a³. Vérifiez-le dans le Système solaire.
- EN: Water expands by about 9% when it freezes. That is why ice floats and lakes freeze from the top down.
  FR: L’eau augmente de volume d’environ 9 % en gelant. C’est pourquoi la glace flotte et les lacs gèlent par le dessus.
- EN: The DNA in just one of your cells, stretched out, would be about 2 metres long.
  FR: L’ADN d’une seule de vos cellules, une fois déroulé, mesurerait environ 2 mètres de long.

### src/scenes/info.ts

- EN: The Solar System
  FR: Le Système solaire
- EN: Enter The Solar System
  FR: Entrer dans le Système solaire
- EN: Physics · Maths
  FR: Physique · Maths
- EN: Fly to the planets: size, gravity and Kepler’s law.
  FR: Volez vers les planètes : taille, pesanteur et loi de Kepler.
- EN: Leaving the island
  FR: On quitte l’île
- EN: 10 km up
  FR: 10 km d’altitude
- EN: Above the clouds
  FR: Au-dessus des nuages
- EN: Where the International Space Station orbits
  FR: L’orbite de la Station spatiale internationale
- EN: 384,400 km
  FR: 384 400 km
- EN: The Moon
  FR: La Lune
- EN: 150 million km
  FR: 150 millions de km
- EN: The Sun, 8 light-minutes away
  FR: Le Soleil, à 8 minutes-lumière
- EN: Inside an Atom
  FR: Dans un atome
- EN: Enter Inside an Atom
  FR: Entrer dans l’atome
- EN: Chemistry · Physics
  FR: Chimie · Physique
- EN: Shrink down and build elements from protons, neutrons and electrons.
  FR: Rétrécissez et construisez des éléments avec des protons, des neutrons et des électrons.
- EN: Shrinking down
  FR: On rétrécit
- EN: A grain of sand
  FR: Un grain de sable
- EN: A bacterium, a thousand times smaller
  FR: Une bactérie, mille fois plus petite
- EN: A sugar molecule
  FR: Une molécule de sucre
- EN: 0.1 nm
  FR: 0,1 nm
- EN: One atom
  FR: Un atome
- EN: Inside a Cell
  FR: Dans une cellule
- EN: Enter Inside a Cell
  FR: Entrer dans la cellule
- EN: Biology
  FR: Biologie
- EN: Step inside an animal cell and find the parts that keep it alive.
  FR: Entrez dans une cellule animale et trouvez les éléments qui la font vivre.
- EN: A fingertip
  FR: Le bout d’un doigt
- EN: 0.1 mm
  FR: 0,1 mm
- EN: The width of a hair
  FR: L’épaisseur d’un cheveu
- EN: One animal cell
  FR: Une cellule animale

## Guided tour

### src/ui/tour.ts

- EN: Pick Jupiter in the list. The camera flies there and a card shows its numbers.
  FR: Choisissez Jupiter dans la liste. La caméra s’y rend et une fiche affiche ses données.
- EN: Size, gravity, year, day: the numbers are checked against NASA’s fact sheet.
  FR: Taille, pesanteur, année, jour : les données sont vérifiées avec la fiche de la NASA.
- EN: Move the mass slider and watch your weight on this world.
  FR: Déplacez le curseur de masse et observez votre poids sur cet astre.
- EN: Same mass, different weight: the formula W = m·g updates with every move.
  FR: Même masse, poids différent : la formule P = m·g se met à jour à chaque mouvement.
- EN: Drop a ball from 2 m and compare the fall with Earth.
  FR: Lâchez une balle de 2 m de haut et comparez la chute avec celle sur Terre.
- EN: Two balls, two gravities, one formula: t = √(2h/g). Next stop: inside an atom.
  FR: Deux balles, deux pesanteurs, une seule formule : t = √(2h/g). Prochaine étape : dans un atome.
- EN: This is a helium atom. Add one proton and see what it becomes.
  FR: Voici un atome d’hélium. Ajoutez un proton et voyez ce qu’il devient.
- EN: The number of protons decides the element. The name, the charge and the stability all update at once.
  FR: C’est le nombre de protons qui détermine l’élément. Le nom, la charge et la stabilité se mettent à jour en même temps.
- EN: Switch to the electron cloud.
  FR: Passez au nuage électronique.
- EN: Electrons are not small planets on rings: the cloud shows where they are likely to be. Next stop: inside a cell.
  FR: Les électrons ne sont pas de petites planètes sur des anneaux : le nuage montre où l’on a des chances de les trouver. Prochaine étape : dans une cellule.
- EN: Pick the mitochondria in the list.
  FR: Choisissez les mitochondries dans la liste.
- EN: The rest of the cell fades so nothing hides them. Each part comes with its job and its real size.
  FR: Le reste de la cellule s’estompe pour que rien ne les cache. Chaque élément est présenté avec son rôle et sa taille réelle.
- EN: Open the Challenges tab.
  FR: Ouvrez l’onglet Défis.
- EN: Every place ends with challenges and a five-question quiz. Badges reward what a student understood, not time spent.
  FR: Chaque lieu se termine par des défis et un quiz de cinq questions. Les badges récompensent ce que l’élève a compris, pas le temps passé.
- EN: Guided tour
  FR: Visite guidée
- EN: Three short stops in about three minutes: the Solar System, an atom and a living cell. At each stop, try the highlighted control yourself, or press Show me.
  FR: Trois courtes étapes en trois minutes environ : le Système solaire, un atome et une cellule vivante. À chaque étape, essayez vous-même la commande mise en évidence, ou appuyez sur Montrez-moi.
- EN: Start
  FR: Commencer
- EN: Show me
  FR: Montrez-moi
- EN: Finish
  FR: Terminer
- EN: Next
  FR: Suivant
- EN: Step ${index + 1} of ${STEPS.length}
  FR: Étape ${index + 1} sur ${STEPS.length}
- EN: Skip tour
  FR: Passer la visite
- EN: End of the tour
  FR: Fin de la visite
- EN: GCG brings lessons like this into schools.
  FR: GCG fait entrer des cours comme celui-ci dans les écoles.
- EN: Learning World is an R&amp;D concept by Ghoussoub Consulting Group.
  FR: Learning World est un concept R&amp;D de Ghoussoub Consulting Group.
- EN: Contact GCG
  FR: Contacter GCG
- EN: Keep exploring
  FR: Continuer à explorer
- EN: Tour ended.
  FR: Visite terminée.

## Badges, menus, help and messages

### src/core/input.ts

- EN: Drag here to walk
  FR: Glissez ici pour marcher

### src/core/progress.ts

- EN: Island Scout
  FR: Éclaireur de l’île
- EN: Find all ${SPARK_COUNT} fact sparks on the island.
  FR: Trouvez les ${SPARK_COUNT} étincelles de savoir de l’île.
- EN: Planet Hopper
  FR: Globe-trotteur des planètes
- EN: Visit all eight planets.
  FR: Visitez les huit planètes.
- EN: Space Navigator
  FR: Navigateur de l’espace
- EN: Solve the four Solar System challenges.
  FR: Réussissez les quatre défis du Système solaire.
- EN: Gravity Guru
  FR: As de la pesanteur
- EN: Score ${QUIZ_PASS} or more in the Solar System quiz.
  FR: Obtenez au moins ${QUIZ_PASS} au quiz du Système solaire.
- EN: Element Collector
  FR: Collectionneur d’éléments
- EN: Build ${ATOM_ELEMENTS_NEEDED} different stable, neutral atoms.
  FR: Construisez ${ATOM_ELEMENTS_NEEDED} atomes différents, stables et neutres.
- EN: Atom Architect
  FR: Architecte d’atomes
- EN: Complete all six atom builds.
  FR: Réussissez les six constructions d’atomes.
- EN: Atomic Ace
  FR: As de l’atome
- EN: Score ${QUIZ_PASS} or more in the atom quiz.
  FR: Obtenez au moins ${QUIZ_PASS} au quiz de l’atome.
- EN: Cell Explorer
  FR: Explorateur de la cellule
- EN: Find every part of the cell.
  FR: Trouvez tous les éléments de la cellule.
- EN: Protein Pathfinder
  FR: Guide des protéines
- EN: Solve the cell challenges, including the protein pathway.
  FR: Réussissez les défis de la cellule, y compris le trajet de la protéine.
- EN: Cell Scholar
  FR: Expert de la cellule
- EN: Score ${QUIZ_PASS} or more in the cell quiz.
  FR: Obtenez au moins ${QUIZ_PASS} au quiz de la cellule.
- EN: GCG Explorer
  FR: Explorateur GCG
- EN: Earn every other badge.
  FR: Gagnez tous les autres badges.

### src/hub/hub.ts

- EN: Complete ✓
  FR: Terminé ✓
- EN: Step in to explore
  FR: Entrez pour explorer
- EN: Badges ${got} of ${total}
  FR: Badges ${got} sur ${total}

### src/main.ts

- EN: Sorry: this browser or device cannot show 3D graphics (WebGL is off or missing).
  FR: Désolé : ce navigateur ou cet appareil ne peut pas afficher la 3D (WebGL est désactivé ou absent).
- EN: 3D world
  FR: monde en 3D
- EN: GCG Learning World. Use W A S D or the arrow keys to move, left and right arrows to turn, E to enter a portal, M for the travel menu, H for help.
  FR: GCG Learning World. Déplacez-vous avec W A S D ou les flèches, tournez avec les flèches gauche et droite, E pour franchir un portail, M pour le menu de voyage, H pour l’aide.
- EN: Spark ${n} of ${SPARK_COUNT} · ${f.subject}
  FR: Étincelle ${n} sur ${SPARK_COUNT} · ${f.subject}
- EN: Spark found. ${f.subject}: ${f.text}
  FR: Étincelle trouvée. ${f.subject} : ${f.text}
- EN: Jump
  FR: Sauter
- EN: Enter
  FR: Entrer
- EN: ${info.title}. Use the panel to explore, or drag to look around. Escape goes back to the island.
  FR: ${info.title}. Explorez avec le panneau, ou glissez pour regarder autour de vous. Échap ramène à l’île.
- EN: Could not open this place
  FR: Impossible d’ouvrir ce lieu
- EN: Check your connection and try again.
  FR: Vérifiez votre connexion et réessayez.
- EN: Back to
  FR: Retour à
- EN: The island
  FR: L’île
- EN: Badge earned: ${e.badge.name}
  FR: Badge gagné : ${e.badge.name}
- EN: You are on the island. Walk north to the plaza. Portals are north, east and west.
  FR: Vous êtes sur l’île. Marchez vers le nord jusqu’à la place. Les portails sont au nord, à l’est et à l’ouest.

### src/ui/hud.ts

- EN: Guided tour (3 min)
  FR: Visite guidée (3 min)
- EN: Travel menu
  FR: Menu de voyage
- EN: Help and settings
  FR: Aide et réglages
- EN: GCG · R&amp;D concept
  FR: GCG · concept R&amp;D
- EN: Points:
  FR: Points :
- EN: Back to the island (Esc)
  FR: Retour à l’île (Échap)
- EN: Badges: ${progress.badgeCount} of ${BADGES.length}
  FR: Badges : ${progress.badgeCount} sur ${BADGES.length}
- EN: Where to?
  FR: Où aller ?
- EN: Jump straight to a place, or walk there across the island.
  FR: Allez directement à un lieu, ou rejoignez-le à pied en traversant l’île.
- EN: ${pct}% of badges earned
  FR: ${pct} % des badges gagnés
- EN: Go
  FR: Y aller
- EN: Go to ${info.title}
  FR: Aller : ${info.title}
- EN: Back to the start point
  FR: Retour au point de départ
- EN: My badges
  FR: Mes badges
- EN: ${progress.badgeCount} of ${BADGES.length} earned. Badges are for showing what you understand, not for time spent.
  FR: ${progress.badgeCount} sur ${BADGES.length} gagnés. Les badges récompensent ce que vous avez compris, pas le temps passé.
- EN: Earned.
  FR: Gagné.
- EN: W A S D or arrows
  FR: W A S D ou flèches
- EN: Walk. Hold Shift to run.
  FR: Marcher (Z Q S D sur un clavier AZERTY). Maintenez Maj pour courir.
- EN: ← → or drag
  FR: ← → ou glisser
- EN: Turn the camera. + − or the wheel to zoom.
  FR: Tourner la caméra. + − ou la molette pour zoomer.
- EN: Space
  FR: Espace
- EN: Jump (you also step up single blocks by walking).
  FR: Sauter (on monte aussi d’un bloc simplement en marchant).
- EN: E or Enter
  FR: E ou Entrée
- EN: Step through a portal when you stand in front of it.
  FR: Franchir un portail quand vous êtes devant.
- EN: Travel menu, badges, this help.
  FR: Menu de voyage, badges, cette aide.
- EN: Esc
  FR: Échap
- EN: Close a window, or go back to the island.
  FR: Fermer une fenêtre, ou revenir à l’île.
- EN: Move through the panels and buttons. Every 3D action has a button.
  FR: Passer d’un panneau ou d’un bouton à l’autre. Chaque action en 3D a son bouton.
- EN: On a phone: drag on the left to walk, drag on the right to look, pinch to zoom.
  FR: Sur téléphone : glissez à gauche pour marcher, à droite pour regarder, pincez pour zoomer.
- EN: How to play
  FR: Comment jouer
- EN: Walk the island, find the eight golden sparks, and step through a portal to explore. Inside each place: explore first, then try the challenges, then the quiz.
  FR: Parcourez l’île, trouvez les huit étincelles dorées et franchissez un portail pour explorer. Dans chaque lieu : explorez d’abord, puis tentez les défis, puis le quiz.
- EN: Settings
  FR: Réglages
- EN: The page reloads in the language you choose.
  FR: La page se recharge dans la langue choisie.
- EN: Reduce motion
  FR: Réduire les animations
- EN: Camera cuts instead of flying, animations pause.
  FR: La caméra change de vue sans survol, les animations s’arrêtent.
- EN: Graphics
  FR: Graphismes
- EN: Low is lighter on phones. Applies after reload.
  FR: « Bas » est plus léger sur téléphone. S’applique après rechargement.
- EN: Low
  FR: Bas
- EN: High
  FR: Élevé
- EN: Progress
  FR: Progression
- EN: Saved on this device only. No account, no tracking.
  FR: Enregistrée sur cet appareil uniquement. Ni compte, ni suivi.
- EN: Reset progress
  FR: Effacer la progression
- EN: A concept by Ghoussoub Consulting Group, Beirut. Original art and code. Science checked against the NASA Planetary Fact Sheet, standard nuclide tables and OpenStax Biology 2e.
  FR: Un concept de Ghoussoub Consulting Group, Beyrouth. Illustrations et code originaux. Contenu scientifique vérifié avec la NASA Planetary Fact Sheet, les tables de nucléides de référence et OpenStax Biology 2e.
- EN: Reduced motion on
  FR: Animations réduites activées
- EN: Reduced motion off
  FR: Animations réduites désactivées
- EN: Reload now
  FR: Recharger maintenant
- EN: Tap again to erase
  FR: Touchez encore pour effacer
- EN: Progress erased
  FR: Progression effacée
- EN: R&amp;D concept
  FR: Concept R&amp;D
- EN: Walk a blocky island, step through a portal and explore science from the inside. Find sparks, solve challenges, earn badges.
  FR: Parcourez une île en blocs, franchissez un portail et explorez les sciences de l’intérieur. Trouvez des étincelles, relevez des défis, gagnez des badges.
- EN: Drag on the left to walk, on the right to look.
  FR: Glissez à gauche pour marcher, à droite pour regarder.
- EN: W A S D to walk, drag or arrow keys to look, E to enter a portal, H for help.
  FR: W A S D (Z Q S D en AZERTY) pour marcher, glisser ou flèches pour regarder, E pour franchir un portail, H pour l’aide.
- EN: Progress is saved on this device.
  FR: La progression est enregistrée sur cet appareil.
- EN: Start exploring
  FR: Commencer l’exploration
- EN: ${p.title}. Press E or Enter.
  FR: ${p.title}. Appuyez sur E ou Entrée.

### src/ui/modal.ts

- EN: Close
  FR: Fermer

### src/ui/panel.ts

- EN: Science panel
  FR: Panneau de sciences
- EN: Fold or unfold the panel
  FR: Replier ou déplier le panneau

### src/ui/quiz.ts

- EN: Quick quiz
  FR: Quiz rapide
- EN: ${questions.length} questions. Each answer comes with a short explanation. Score ${QUIZ_PASS} or more to earn ${badge.name}.
  FR: ${questions.length} questions. Chaque réponse est suivie d’une courte explication. Obtenez au moins ${QUIZ_PASS} pour gagner le badge ${badge.name}.
- EN: Earned. You can still practise.
  FR: Gagné. Vous pouvez encore vous entraîner.
- EN: Best so far: ${best} of ${questions.length}
  FR: Meilleur score : ${best} sur ${questions.length}
- EN: Not earned yet
  FR: Pas encore gagné
- EN: Start the quiz
  FR: Commencer le quiz
- EN: Question ${i + 1} of ${questions.length}
  FR: Question ${i + 1} sur ${questions.length}
- EN: (correct answer)
  FR: (bonne réponse)
- EN: Correct.
  FR: Exact.
- EN: Not quite.
  FR: Pas tout à fait.
- EN: Next question
  FR: Question suivante
- EN: See my score
  FR: Voir mon score
- EN: You scored ${score} of ${questions.length}
  FR: Votre score : ${score} sur ${questions.length}
- EN: Well done again.
  FR: Bravo, encore une fois.
- EN: Well done: you earned ${badge.name}.
  FR: Bravo : vous avez gagné le badge ${badge.name}.
- EN: You need ${QUIZ_PASS} to earn ${badge.name}. Read the explanations, explore a little more, and try again.
  FR: Il faut ${QUIZ_PASS} pour gagner le badge ${badge.name}. Relisez les explications, explorez encore un peu, puis réessayez.
- EN: Try again
  FR: Réessayer
- EN: Quiz finished. You scored ${score} of ${questions.length}.
  FR: Quiz terminé. Votre score : ${score} sur ${questions.length}.

### src/ui/toast.ts

- EN: Dismiss
  FR: Fermer

605 texts.
