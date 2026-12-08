(() => {
  const bank = [
  [
    "Uranus",
    "My clouds contain methane.",
    "My rings are faint and my rotation axis is highly tilted.",
    "Which planet lies between Saturn and Neptune?",
    "Uranus is the seventh planet from the Sun. Its sideways tilt produces unusually long seasons at its poles."
  ],
  [
    "Mercury",
    "My thin exosphere does little to spread heat.",
    "My cratered surface can look rather like the Moon.",
    "Which planet orbits closest to the Sun?",
    "Mercury makes one orbit in about 88 Earth days. Venus has the hotter surface because its thick atmosphere traps heat."
  ],
  [
    "Tungsten",
    "I am a metal used where very high temperatures are expected.",
    "My chemical symbol comes from the name wolfram.",
    "Which element has the symbol W?",
    "Tungsten has a very high melting point, which made it suitable for filaments in traditional incandescent lamps."
  ],
  [
    "Refraction",
    "I can make a straw look bent in a glass of water.",
    "I happen because light changes speed as it crosses between materials.",
    "What is this bending of light called?",
    "Refraction changes the direction of an oblique ray where it enters a material in which its speed differs. A lens uses this effect to focus light."
  ],
  [
    "Condensation",
    "I happen on the outside of a cold drinks glass.",
    "I can turn invisible water vapour into drops.",
    "What is the change from gas to liquid called?",
    "Condensation forms the drops on a cold glass from water vapour in the surrounding air. They do not leak through the glass."
  ],
  [
    "Photosphere",
    "I am a layer of a star.",
    "I am the familiar bright surface in images of our Sun.",
    "What is the name of the visible surface of the Sun?",
    "The photosphere is the layer from which most visible sunlight escapes. The Sun has no solid surface like Earth."
  ],
  [
    "Rhine",
    "I flow through part of western Europe.",
    "Ships pass through the German city of Cologne on my waters.",
    "Which river reaches the North Sea through the Netherlands?",
    "The Rhine rises in the Swiss Alps and passes through several countries before reaching the North Sea in the Netherlands."
  ],
  [
    "Kilimanjaro",
    "I am a mountain massif in Tanzania.",
    "Kibo is my highest volcanic cone.",
    "What is the highest mountain in Africa?",
    "Kilimanjaro rises close to the Equator. Uhuru Peak, on Kibo, is its highest point."
  ],
  [
    "Lake Titicaca",
    "I lie high on the Andean plateau.",
    "I am shared by Peru and Bolivia.",
    "Which lake is associated with the floating reed islands of the Uros?",
    "Lake Titicaca straddles the international border. Residents have traditionally used totora reeds to build floating islands and boats."
  ],
  [
    "Lisbon",
    "I am a European capital near the Atlantic.",
    "I stand beside the estuary of the Tagus.",
    "Which city is the capital of Portugal?",
    "Lisbon lies on the north side of the Tagus estuary. The estuary opens west into the Atlantic."
  ],
  [
    "Suez Canal",
    "I provide a shipping shortcut between two seas.",
    "My route crosses north-eastern Egypt.",
    "What joins the Mediterranean to the Red Sea?",
    "The Suez Canal allows ships to travel between the Mediterranean and Red Sea without sailing around southern Africa."
  ],
  [
    "English Channel",
    "I separate southern England from mainland Europe.",
    "The Strait of Dover is my narrowest section.",
    "Which body of water does the Channel Tunnel cross beneath?",
    "The English Channel lies between England and France. The Channel Tunnel runs between the Folkestone and Coquelles areas."
  ],
  [
    "Rosetta Stone",
    "I carry versions of one ancient decree.",
    "My inscriptions include Greek and two Egyptian scripts.",
    "Which object helped scholars decipher Egyptian hieroglyphs?",
    "The Rosetta Stone records the decree in hieroglyphic, Demotic and Greek scripts. Reading the Greek helped scholars compare the versions."
  ],
  [
    "Domesday Book",
    "I am an unusually detailed survey of medieval England.",
    "William the Conqueror ordered the survey after the Norman Conquest.",
    "What is the name of the manuscript that records landholdings and their values in 1086?",
    "Domesday Book records details such as landholders, resources and values. The survey was useful to the Crown in assessing its wealth and revenues."
  ],
  [
    "Ada Lovelace",
    "I wrote about a machine that was never finished in my lifetime.",
    "My published notes discuss Charles Babbage’s Analytical Engine.",
    "Which mathematician published a method for calculating Bernoulli numbers on that machine?",
    "Ada Lovelace’s 1843 notes included instructions for the Analytical Engine to calculate Bernoulli numbers, as well as ideas about uses beyond arithmetic."
  ],
  [
    "Marie Curie",
    "My work connected research on radioactivity with chemistry.",
    "I shared a Nobel Prize in Physics and later won one in Chemistry.",
    "Which scientist helped discover polonium and radium?",
    "Marie Curie shared the 1903 physics prize and received the 1911 chemistry prize. Polonium was named after Poland, her country of birth."
  ],
  [
    "HMS Beagle",
    "I was a Royal Navy survey ship.",
    "A passenger on my second survey voyage studied geology and natural history.",
    "On what ship did Charles Darwin travel between 1831 and 1836?",
    "Darwin gathered specimens and observations on the Beagle voyage. These helped inform ideas he developed after returning to Britain."
  ],
  [
    "Appian Way",
    "Parts of my route are still visible south of Rome.",
    "I was named after a Roman censor called Appius Claudius.",
    "Which ancient Roman road is also known as the Via Appia?",
    "The Appian Way first linked Rome with Capua and was later extended south towards Brindisi, connecting Rome with an important port."
  ],
  [
    "Platypus",
    "I swim in freshwater and search the bed for prey.",
    "My bill detects weak electrical signals.",
    "Which duck-billed Australian mammal lays eggs?",
    "The platypus is a monotreme, a mammal that lays eggs. It uses its bill to detect prey while foraging underwater."
  ],
  [
    "Axolotl",
    "I am a salamander that usually keeps larval features as an adult.",
    "My external gills look like feathery branches.",
    "What is the name of this aquatic amphibian native to Mexico?",
    "Axolotls typically retain their external gills once they can reproduce. Development with retained juvenile traits is called paedomorphosis."
  ],
  [
    "Nautilus",
    "I add rooms to my shell as I grow.",
    "I am related to octopuses and squid.",
    "Which cephalopod carries a spiral, chambered outer shell?",
    "A nautilus lives in the outermost chamber. It adjusts the amount of liquid and gas in the older chambers to help control buoyancy."
  ],
  [
    "Wombat",
    "I am a burrowing marsupial.",
    "I have a heavily built body and short legs.",
    "Which Australian animal is known for producing cube-shaped droppings?",
    "Wombats form the cubes in their intestines. Research suggests that differences in how the intestinal wall stretches help form the corners."
  ],
  [
    "Chameleon",
    "My eyes can look in different directions.",
    "I catch some prey with a rapidly projected tongue.",
    "Which lizard is famous for changing colour?",
    "Many chameleons change colour in communication or in response to conditions such as temperature. Matching the background is only one possible function."
  ],
  [
    "Narwhal",
    "I am an Arctic whale.",
    "Some of us carry a long spiral feature on the head.",
    "Which whale is often nicknamed the unicorn of the sea?",
    "A narwhal’s tusk is an elongated tooth. It occurs most often in males, though some females have one too."
  ],
  [
    "Harp",
    "I have an open frame with strings of different lengths.",
    "An orchestral player can use pedals to alter the pitches available.",
    "Which roughly triangular instrument is played by plucking its strings?",
    "Concert harps use pedals to change the pitches of strings. Players pluck with the fingers of both hands to play melodies, chords and glissandos."
  ],
  [
    "Bassoon",
    "I have a long tube folded back on itself.",
    "My player blows through a double reed on a curved metal tube.",
    "Which low woodwind instrument has a name that begins with bass?",
    "The bassoon uses two reeds vibrating against one another. Folding its long air column makes it possible to hold the instrument while playing."
  ],
  [
    "Timpani",
    "My head is stretched across a bowl.",
    "I may have a pedal that changes the tension of my head.",
    "What are orchestral kettledrums called?",
    "Timpani have a recognisable pitch. Adjusting the head tension changes that pitch, so the drums can be tuned to notes used in a piece."
  ],
  [
    "Pizzicato",
    "I change how a violinist or cellist produces a note.",
    "The player puts the bow aside for the marked passage.",
    "What is the musical instruction for plucking the strings?",
    "Pizzicato is the instruction to pluck. The marking arco tells a string player to return to using the bow."
  ],
  [
    "Treble clef",
    "I sit at the beginning of a musical stave.",
    "My spiral curls around the line for G above middle C.",
    "Which clef is also called the G clef?",
    "The treble clef fixes the second line from the bottom as G above middle C. That reference tells the reader where the other notes belong."
  ],
  [
    "Crescendo",
    "I change what the listener hears as a phrase continues.",
    "My sign can look like two lines gradually opening out.",
    "What instruction means to get gradually louder?",
    "Crescendo describes increasing loudness over time. Its opposite, diminuendo or decrescendo, indicates a gradual decrease."
  ],
  [
    "Stop motion",
    "I can make a clay model appear to walk.",
    "An animator moves the subject a little between exposures.",
    "What technique animates physical objects one frame at a time?",
    "Stop motion creates apparent movement by playing successive photographs of slightly different poses. Clay animation is one form of the technique."
  ],
  [
    "Foley",
    "I add sounds that actors appear to make on screen.",
    "Footsteps and clothing rustle are common examples of my work.",
    "What is this performance of synchronised sound effects called?",
    "Foley artists record sounds in sync with a picture. A separate recording gives the sound team control over detail and volume."
  ],
  [
    "Subtitles",
    "I help audiences follow spoken words.",
    "I can translate dialogue or transcribe it in the same language.",
    "What are lines of dialogue text displayed with a film called?",
    "Subtitles make dialogue available as text. Accessibility captions may also identify speakers and describe other significant sounds."
  ],
  [
    "Credits",
    "I may appear at the beginning or end of a film.",
    "I identify contributors and the jobs they performed.",
    "What lists the cast, crew and other contributors on screen?",
    "Credits acknowledge work viewers may never see directly, such as costume construction, location management or sound editing."
  ],
  [
    "Clapperboard",
    "I identify a scene and take.",
    "I make a visible movement and a sharp sound at the same instant.",
    "What board is snapped shut in front of a film camera?",
    "A clapperboard gives editors a visible and audible cue. It helps line up picture and sound when those were recorded separately."
  ],
  [
    "Chroma key",
    "I let a crew replace part of an image after filming.",
    "A bright green background is a familiar part of this technique.",
    "What process makes a selected colour transparent so another image can appear behind it?",
    "Chroma key isolates pixels close to a chosen colour so they can be replaced. Even lighting helps the software separate the backdrop from the subject."
  ]
];
  const destination = document.querySelector('#daily-questions');
  const template = destination.querySelector('.question');
  const now = new Date();
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  const start = ((day * 5) % bank.length + bank.length) % bank.length;
  const questions = Array.from({ length: 5 }, (_, index) => {
    const [answer, ...text] = bank[(start + index * 13) % bank.length];
    const explanation = text.pop();
    const question = template.cloneNode(true);
    question.querySelector('h2').textContent = 'Challenge ' + (index + 1);
    question.querySelectorAll('.clues li').forEach((element, i) => {
      element.textContent = text[i];
    });
    question.querySelector('[data-answer="true"]').textContent = answer;
    const answerHeading = question.querySelector('details strong');
    answerHeading.textContent = answer + '.';
    answerHeading.parentElement.lastChild.textContent = ' ' + explanation;
    return question;
  });
  destination.replaceChildren(...questions);
  document.querySelector('#daily-date').textContent = now.toLocaleDateString('en-GB', { dateStyle: 'full' });
})();
