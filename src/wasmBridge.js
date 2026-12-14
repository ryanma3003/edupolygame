// Zero-copy bridge between JavaScript (Three.js) and Rust WebAssembly (edupoly_engine.wasm)

export const MAP = {
  SUNNY: 0,
  FARM_ISLE: 1,
  JUNGLE: 2,
  VOLCANO: 3,
};

export const ZONE = {
  NONE: 0,
  FARM: 1,
  FISH: 2,
  BUILD: 3,
  HOME: 4,
  PAINT: 5,
  BOAT: 6,
  PASTURE_COW: 7,
  PASTURE_SHEEP: 8,
  PASTURE_CHICKEN: 9,
  PASTURE_HORSE: 10,
  COUNTING: 11,
  WOOD: 12,
  BIRDS: 13,
  TENT: 14,
  VOLCANO: 15,
};

export const PLOT_STATE = {
  EMPTY: 0,
  SEEDED: 1,
  WATERED: 2,
  READY: 3,
};

export const FISH_STATE = {
  IDLE: 0,
  WAITING: 1,
  BITE: 2,
  CAUGHT: 3,
};

export const EVT = {
  NONE: 0,
  PLANT: 1,
  WATER: 2,
  CROP_READY: 3,
  HARVEST: 4,
  FISH_CAST: 5,
  FISH_BITE: 6,
  FISH_CATCH: 7,
  BUILD_PLACE: 8,
  BUILD_WRONG: 9,
  QUEST_DONE: 10,
  ZONE_ENTER: 11,
  NPC_HELLO: 12,
  PAINT_POUR: 13,
  PAINT_MIX_OK: 14,
  PAINT_MIX_TRY: 15,
  BOAT_SAIL: 16,
  ANIMAL_PET: 17,
  ANIMAL_FEED: 18,
  ANIMAL_BREED: 19,
  COUNT_OK: 20,
  COUNT_TRY: 21,
  WOOD_PICK: 22,
  BIRD_OK: 23,
  BIRD_TRY: 24,
  TENT_STEP: 25,
  TENT_TRY: 26,
  VOLCANO_COOL: 27,
  VOLCANO_TRY: 28,
};

export const CROP_NAMES = ['CARROT', 'BERRY', 'CORN'];
export const COLOR_NAMES = ['RED', 'BLUE', 'YELLOW', 'GREEN', 'ORANGE'];
export const SHAPE_NAMES = ['SQUARE', 'CIRCLE', 'TRIANGLE'];
export const BLUEPRINT_NAMES = ['HOUSE', 'TOWER', 'CASTLE'];

export const PAINT_NAMES = ['RED', 'YELLOW', 'BLUE', 'ORANGE', 'GREEN', 'PURPLE'];
export const PAINT_HEX = [
  0xff4d5a, // 0: Red
  0xffd43b, // 1: Yellow
  0x339af0, // 2: Blue
  0xff922b, // 3: Orange
  0x51cf66, // 4: Green
  0x9775fa, // 5: Purple
];
export const PAINT_CSS = [
  '#ff4d5a',
  '#ffd43b',
  '#339af0',
  '#ff922b',
  '#51cf66',
  '#9775fa',
];

// 4 Farm Animal Species
export const FARM_SPECIES = [
  {
    id: 0,
    name: 'COW',
    plural: 'COWS',
    baby: 'CALF',
    emoji: '🐄',
    foodEmoji: '🌾',
    foodName: 'hay',
    sound: 'Moo! Happy cow loves your pets!',
    feedText: 'Yum! The cow loves fresh golden hay!',
    x: -13.5,
    z: -10.0,
  },
  {
    id: 1,
    name: 'SHEEP',
    plural: 'SHEEP',
    baby: 'LAMB',
    emoji: '🐑',
    foodEmoji: '🌿',
    foodName: 'clover',
    sound: 'Baa! Fluffy sheep is so happy!',
    feedText: 'Yum! The sheep loves sweet green clover!',
    x: 13.5,
    z: -10.0,
  },
  {
    id: 2,
    name: 'CHICKEN',
    plural: 'CHICKENS',
    baby: 'CHICK',
    emoji: '🐔',
    foodEmoji: '🌽',
    foodName: 'corn',
    sound: 'Cluck cluck! Cute chicken says hello!',
    feedText: 'Yum! The chicken loves crunchy corn!',
    x: -13.5,
    z: 10.5,
  },
  {
    id: 3,
    name: 'HORSE',
    plural: 'HORSES',
    baby: 'FOAL',
    emoji: '🐴',
    foodEmoji: '🍎',
    foodName: 'apple',
    sound: 'Neigh! Friendly horse loves to run!',
    feedText: 'Yum! The horse loves a sweet red apple!',
    x: 13.5,
    z: 10.5,
  },
];

// Sunny Isle NPCs (0..7)
export const NPCS = [
  {
    id: 0,
    name: 'BUNNY',
    emoji: '🐰',
    wanders: false,
    phrases: [
      'Hi friend! Welcome to our sunny home!',
      'I love sunny days on the island with you!',
      'Try taking the sailboat to visit Animal Farm!',
    ],
  },
  {
    id: 1,
    name: 'DUCK',
    emoji: '🐥',
    wanders: false,
    phrases: [
      'Quack! Let us plant seeds and water them!',
      'Look how fast the yummy carrots grow!',
      'Pick three veggies to earn a shiny star!',
    ],
  },
  {
    id: 2,
    name: 'PENGUIN',
    emoji: '🐧',
    wanders: false,
    phrases: [
      'Hello! Cast your line into the blue water!',
      'Watch the bobber splash when a fish bites!',
      'So many colorful fish are swimming today!',
    ],
  },
  {
    id: 3,
    name: 'BEAR',
    emoji: '🐻',
    wanders: false,
    phrases: [
      'Hi builder! Match the shape and color!',
      'Stack the blocks high to build a house!',
      'Wow, you are a super island builder!',
    ],
  },
  {
    id: 4,
    name: 'CAT',
    emoji: '🐱',
    wanders: false,
    phrases: [
      'Meow! Pick two colors to mix a new one!',
      'Red and yellow make bright sunny orange!',
      'Yellow and blue make pretty leafy green!',
    ],
  },
  {
    id: 5,
    name: 'PUPPY',
    emoji: '🐶',
    wanders: true,
    phrases: [
      'Woof woof! I love walking on the grass!',
      'Want to sail on the boat to see the cows?',
      'Look at the pretty butterflies flying by!',
    ],
  },
  {
    id: 6,
    name: 'SHEEP',
    emoji: '🐑',
    wanders: true,
    phrases: [
      'Baa! The flowers smell so sweet today!',
      'Have you tried mixing colors with Cat?',
      'Walking around the island is so much fun!',
    ],
  },
  {
    id: 7,
    name: 'FROG',
    emoji: '🐸',
    wanders: true,
    phrases: [
      'Ribbit! I love hopping down the sunny path!',
      'The water by the pier looks super splashy!',
      'Hi little fox! You have a very cool hat!',
    ],
  },
];

// Animal Farm Island Wandering NPCs (ids 100..102 in events)
export const FARM_NPCS = [
  {
    id: 0,
    eventId: 100,
    name: 'FARMER GOAT',
    emoji: '🐐',
    phrases: [
      'Howdy friend! Welcome to Happy Animal Farm!',
      'Feed two animals in a pen to welcome a cute baby!',
      'Visit the red barn to play the animal counting game!',
    ],
  },
  {
    id: 1,
    eventId: 101,
    name: 'PIGGY',
    emoji: '🐷',
    phrases: [
      'Oink oink! The cows and horses love tasty snacks!',
      'Tap any animal to pet them and hear their sound!',
      'Look at all the cute baby animals hopping around!',
    ],
  },
  {
    id: 2,
    eventId: 102,
    name: 'ROOSTER',
    emoji: '🐓',
    phrases: [
      'Cock-a-doodle-doo! What a bright farm morning!',
      'Can you count how many sheep and chickens we have?',
      'Our wooden sailboat can take you back to Sunny Isle!',
    ],
  },
];

// Jungle Island: 4 Tropical Birds, 4 Tent Steps, 4 Wandering Masked Villagers!
export const JUNGLE_BIRDS = [
  { id: 0, name: 'PARROT', emoji: '🦜', fun: 'Squawk! Colorful red and blue Parrot!' },
  { id: 1, name: 'TOUCAN', emoji: '🐦', fun: 'Wow! Toucan has a big bright orange beak!' },
  { id: 2, name: 'OWL', emoji: '🦉', fun: 'Hoo hoo! Wise Owl with big golden eyes!' },
  { id: 3, name: 'FLAMINGO', emoji: '🦩', fun: 'Yay! Tall bright pink Flamingo!' },
];

export const TENT_PARTS = [
  { id: 0, name: 'POLES', emoji: '🪵', msg: 'Great! The strong wooden poles are up!' },
  { id: 1, name: 'LEAVES', emoji: '🍃', msg: 'Awesome! Big green leaves make a cozy roof!' },
  { id: 2, name: 'ROPE', emoji: '🧵', msg: 'Nice! Golden ropes hold the tent tight!' },
  { id: 3, name: 'LAMP', emoji: '🏮', msg: 'Yay! The warm camp lantern is glowing!' },
];

export const JUNGLE_NPCS = [
  {
    id: 0,
    eventId: 200,
    name: 'CHIEF TIKI',
    emoji: '🎭',
    phrases: [
      'Hello little explorer! Welcome to our green Jungle Island!',
      'Can you help us build a cozy primordial tent?',
      'Listen to the waterfall splashing into the flowing river!',
    ],
  },
  {
    id: 1,
    eventId: 201,
    name: 'KOKO',
    emoji: '🌿',
    phrases: [
      'Hi friend! Let us collect firewood for our warm campfire!',
      'I love my colorful jungle mask! Do you like it?',
      'Walk across the wooden bridge to explore the whole jungle!',
    ],
  },
  {
    id: 2,
    eventId: 202,
    name: 'MAYA',
    emoji: '🦜',
    phrases: [
      'Look up! So many colorful jungle birds are visiting today!',
      'Can you spot the Parrot, Toucan, Owl, and Flamingo?',
      'The palm trees dance in the warm tropical breeze!',
    ],
  },
  {
    id: 3,
    eventId: 203,
    name: 'BONGO',
    emoji: '🥁',
    phrases: [
      'Boom boom! What a fun day by the jungle waterfall!',
      'Our wooden boat can sail to Sunny Isle or Animal Farm!',
      'You are a super helpful jungle explorer!',
    ],
  },
];

// Volcano Dino Island: 4 Friendly Wandering Dinosaurs + 3 Volcano Cooling Steps!
export const VOLCANO_HELPERS = [
  { id: 0, name: 'WATER', emoji: '💧', msg: 'Splash! Cool blue water calms the hot lava!' },
  { id: 1, name: 'ICE', emoji: '❄️', msg: 'Brrr! Sparkling ice crystals cool the volcano!' },
  { id: 2, name: 'BREEZE', emoji: '💨', msg: 'Whoosh! Cool breeze! Yay, you saved all the dinosaurs!' },
];

const TRIXIE_ICON_SVG = `<svg class="dino-svg-icon" viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="30" cy="30" r="20" fill="#ffa94d" stroke="#ffffff" stroke-width="3"/>
  <rect x="20" y="22" width="28" height="24" rx="10" fill="#ff7b42"/>
  <polygon points="38,24 54,14 44,30" fill="#ffffff"/>
  <polygon points="34,20 46,8 40,26" fill="#ffffff"/>
  <polygon points="46,32 58,28 48,38" fill="#ffffff"/>
  <circle cx="34" cy="31" r="4" fill="#ffffff"/>
  <circle cx="35" cy="31" r="2.2" fill="#212529"/>
  <circle cx="30" cy="37" r="3" fill="#ff8fab"/>
</svg>`;

const STEGGY_ICON_SVG = `<svg class="dino-svg-icon" viewBox="0 0 64 64" aria-hidden="true">
  <polygon points="18,24 24,10 30,24" fill="#ffd43b" stroke="#ffffff" stroke-width="2"/>
  <polygon points="28,22 35,7 42,22" fill="#ffd43b" stroke="#ffffff" stroke-width="2"/>
  <polygon points="39,25 46,12 52,26" fill="#ffd43b" stroke="#ffffff" stroke-width="2"/>
  <ellipse cx="34" cy="38" rx="18" ry="13" fill="#9775fa"/>
  <circle cx="15" cy="37" r="8" fill="#9775fa"/>
  <polygon points="48,38 60,34 50,45" fill="#9775fa"/>
  <rect x="22" y="47" width="6" height="9" rx="3" fill="#7950f2"/>
  <rect x="38" y="47" width="6" height="9" rx="3" fill="#7950f2"/>
  <circle cx="13" cy="35" r="2.6" fill="#ffffff"/>
  <circle cx="12.5" cy="35" r="1.4" fill="#212529"/>
</svg>`;

export const DINO_NPCS = [
  {
    id: 0,
    eventId: 300,
    name: 'BRONTO',
    emoji: '🦕',
    phrases: [
      'Hello little friend! My long neck can reach the tallest trees!',
      'Please help us cool the rumbling volcano with water, ice, and breeze!',
      'Look out at the blue ocean! Our sea dinosaur cousins are swimming!',
    ],
  },
  {
    id: 1,
    eventId: 301,
    name: 'TRIXIE',
    emoji: '🦖',
    iconHtml: TRIXIE_ICON_SVG,
    phrases: [
      'Hi explorer! Count my three shiny white horns: one, two, three!',
      'Our prehistoric forest is full of giant ferns and cycad plants!',
      'Thank you for helping keep our dinosaur home safe and cool!',
    ],
  },
  {
    id: 2,
    eventId: 302,
    name: 'REXY',
    emoji: '🦖',
    phrases: [
      'Rawr! Just a happy friendly roar! I love making new friends!',
      'My little arms are tiny, so we need your help at the volcano!',
      'You are the bravest little fox in the whole dinosaur world!',
    ],
  },
  {
    id: 3,
    eventId: 303,
    name: 'STEGGY',
    emoji: '🦕',
    iconHtml: STEGGY_ICON_SVG,
    phrases: [
      'Hi! Look at the sunny yellow diamond plates on my back!',
      'The glowing mushrooms and amber crystals are so pretty!',
      'Take the wooden sailboat anytime to visit all four islands!',
    ],
  },
];

export const COLOR_HEX = [
  0xff5964,
  0x3898ff,
  0xffcf33,
  0x4cd964,
  0xff9533,
];

export const COLOR_CSS = [
  '#ff5964',
  '#3898ff',
  '#ffcf33',
  '#4cd964',
  '#ff9533',
];

export const BLUEPRINTS = [
  [
    { shape: 0, color: 0 },
    { shape: 0, color: 2 },
    { shape: 2, color: 1 },
    { shape: 1, color: 3 },
  ],
  [
    { shape: 1, color: 1 },
    { shape: 1, color: 0 },
    { shape: 1, color: 2 },
    { shape: 2, color: 0 },
  ],
  [
    { shape: 0, color: 2 },
    { shape: 1, color: 1 },
    { shape: 0, color: 3 },
    { shape: 2, color: 0 },
  ],
];

export class WasmEngine {
  constructor() {
    this.exports = null;
    this.memory = null;
    this.renderPtr = 0;
    this.renderLen = 384;
    this.eventPtr = 0;
  }

  async init(savedStars = 0) {
    const wasmUrl = new URL('./wasm/edupoly_engine.wasm', window.location.href).href;
    let instance;

    try {
      const res = await fetch(wasmUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const bytes = await res.arrayBuffer();
      const result = await WebAssembly.instantiate(bytes, {});
      instance = result.instance;
    } catch (err) {
      console.error('Failed to load Rust WASM engine:', err);
      throw err;
    }

    this.exports = instance.exports;
    this.memory = this.exports.memory;
    this.exports.init_game(savedStars >>> 0);
    this.renderPtr = this.exports.get_render_buf_ptr();
    this.renderLen = this.exports.get_render_buf_len();
    this.eventPtr = this.exports.get_event_buf_ptr();
  }

  tick(dt) {
    const evtCount = this.exports.tick(dt);
    const events = [];
    if (evtCount > 0) {
      const view = new Uint32Array(this.memory.buffer, this.eventPtr, evtCount * 3);
      for (let i = 0; i < evtCount; i++) {
        events.push({
          kind: view[i * 3],
          arg1: view[i * 3 + 1],
          arg2: view[i * 3 + 2],
        });
      }
    }
    return events;
  }

  getSnapshot() {
    const b = new Float32Array(this.memory.buffer, this.renderPtr, this.renderLen);
    const plots = [];
    for (let i = 0; i < 4; i++) {
      const base = 20 + i * 3;
      plots.push({
        state: b[base] | 0,
        cropType: b[base + 1] | 0,
        growth: b[base + 2],
      });
    }
    const fishes = [];
    for (let i = 0; i < 5; i++) {
      const base = 32 + i * 5;
      fishes.push({
        x: b[base],
        z: b[base + 1],
        angle: b[base + 2],
        colorId: b[base + 3] | 0,
        state: b[base + 4] | 0,
      });
    }
    const npcs = [];
    for (let i = 0; i < 8; i++) {
      const pbase = 71 + i * 3;
      npcs.push({
        x: b[pbase],
        z: b[pbase + 1],
        angle: b[pbase + 2],
        speed: b[95 + i],
        waveTimer: b[63 + i],
      });
    }
    const farmNpcs = [];
    for (let i = 0; i < 3; i++) {
      const fbase = 124 + i * 5;
      farmNpcs.push({
        x: b[fbase],
        z: b[fbase + 1],
        angle: b[fbase + 2],
        speed: b[fbase + 3],
        waveTimer: b[fbase + 4],
      });
    }
    const animals = [];
    for (let i = 0; i < 20; i++) {
      const abase = 140 + i * 5;
      const flags = b[abase + 3] | 0;
      animals.push({
        species: (i / 5) | 0,
        x: b[abase],
        z: b[abase + 1],
        angle: b[abase + 2],
        active: (flags & 1) !== 0,
        isBaby: (flags & 2) !== 0,
        fed: (flags & 4) !== 0,
        hopTimer: b[abase + 4],
      });
    }

    const jungleNpcs = [];
    for (let i = 0; i < 4; i++) {
      const jbase = 240 + i * 5;
      jungleNpcs.push({
        x: b[jbase],
        z: b[jbase + 1],
        angle: b[jbase + 2],
        speed: b[jbase + 3],
        waveTimer: b[jbase + 4],
      });
    }
    const logs = [];
    for (let i = 0; i < 5; i++) {
      const lbase = 261 + i * 3;
      logs.push({
        x: b[lbase],
        z: b[lbase + 1],
        collected: b[lbase + 2] > 0.5,
      });
    }

    const dinoNpcs = [];
    for (let i = 0; i < 4; i++) {
      const db = 283 + i * 5;
      dinoNpcs.push({
        x: b[db],
        z: b[db + 1],
        angle: b[db + 2],
        speed: b[db + 3],
        waveTimer: b[db + 4],
      });
    }
    const seaDinos = [];
    for (let i = 0; i < 3; i++) {
      const sb = 304 + i * 5;
      seaDinos.push({
        x: b[sb],
        z: b[sb + 1],
        angle: b[sb + 2],
        orbitAngle: b[sb + 3],
        colorId: b[sb + 4] | 0,
      });
    }

    return {
      px: b[0],
      pz: b[1],
      pAngle: b[2],
      pSpeed: b[3],
      walkPhase: b[4],
      celebrateTimer: b[5],
      hasTarget: b[6] > 0.5,
      targetX: b[7],
      targetZ: b[8],
      activeZone: b[9] | 0,
      stars: b[10] | 0,
      farmRoundCount: b[11] | 0,
      fishRoundCount: b[12] | 0,
      buildStep: b[13] | 0,
      blueprintIdx: b[14] | 0,
      fishState: b[15] | 0,
      fishTimer: b[16],
      lastCaughtColor: b[17] | 0,
      nearestPlot: b[18] | 0,
      buildCompleteTimer: b[19],
      plots,
      fishes,
      nextBuildShape: b[57] | 0,
      nextBuildColor: b[58] | 0,
      time: b[59],
      fishCastTimer: b[60],
      fishReelTimer: b[61],
      nearestNpc: b[62] | 0,
      npcs,
      paintTarget: b[103] | 0,
      paintSlot1: b[104] | 0,
      paintSlot2: b[105] | 0,
      paintResult: b[106] | 0,
      paintRoundCount: b[107] | 0,
      paintResultTimer: b[108],
      paintMatchOk: b[109] > 0.5,
      // Animal Farm Island state
      currentMap: b[110] | 0,
      boatTimer: b[111],
      activePasture: b[112] | 0,
      countSpecies: b[113] | 0,
      countTargetNum: b[114] | 0,
      countRound: b[115] | 0,
      speciesCounts: [b[116] | 0, b[117] | 0, b[118] | 0, b[119] | 0],
      speciesFed: [b[120] | 0, b[121] | 0, b[122] | 0, b[123] | 0],
      farmNpcs,
      nearestFarmNpc: b[139] | 0,
      animals,
      // Jungle Island state
      jungleNpcs,
      nearestJungleNpc: b[260] | 0,
      logs,
      woodRoundCount: b[276] | 0,
      nearestLog: b[277] | 0,
      birdTarget: b[278] | 0,
      birdRoundCount: b[279] | 0,
      tentStep: b[280] | 0,
      tentCompleteTimer: b[281],
      boatTargetMap: b[282] | 0,
      // Dino Volcano Island state
      dinoNpcs,
      nearestDino: b[303] | 0,
      seaDinos,
      volcanoStep: b[319] | 0,
      volcanoCalmTimer: b[320],
    };
  }

  setMoveTarget(x, z) { this.exports.set_move_target(x, z); }
  setJoystick(x, z) { this.exports.set_joystick(x, z); }
  travelByBoat(targetMap) { this.exports.travel_by_boat(targetMap); }
  walkToZone(zoneId) { this.exports.walk_to_zone(zoneId); }
  farmInteract(plotIdx = -1) { this.exports.farm_interact(plotIdx); }
  fishInteract() { this.exports.fish_interact(); }
  buildPlace(shapeId, colorId) { this.exports.build_place(shapeId, colorId); }
  paintAdd(primaryId) { this.exports.paint_add(primaryId); }
  animalPet(speciesId) { this.exports.animal_pet(speciesId); }
  animalFeed(speciesId) { this.exports.animal_feed(speciesId); }
  animalBreed(speciesId) { this.exports.animal_breed(speciesId); }
  countAnswer(guess) { this.exports.count_answer(guess); }
  junglePickWood(logIdx = -1) { this.exports.jungle_pick_wood(logIdx); }
  jungleGuessBird(birdId) { this.exports.jungle_guess_bird(birdId); }
  jungleBuildTent(partId) { this.exports.jungle_build_tent(partId); }
  volcanoCool(helperId) { this.exports.volcano_cool(helperId); }
  npcInteract(npcId = -1) { this.exports.npc_interact(npcId); }
}
