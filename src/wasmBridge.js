// Zero-copy bridge between JavaScript (Three.js) and Rust WebAssembly (edupoly_engine.wasm)

export const ZONE = {
  NONE: 0,
  FARM: 1,
  FISH: 2,
  BUILD: 3,
  HOME: 4,
  PAINT: 5,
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
};

export const CROP_NAMES = ['CARROT', 'BERRY', 'CORN'];
export const COLOR_NAMES = ['RED', 'BLUE', 'YELLOW', 'GREEN', 'ORANGE'];
export const SHAPE_NAMES = ['SQUARE', 'CIRCLE', 'TRIANGLE'];
export const BLUEPRINT_NAMES = ['HOUSE', 'TOWER', 'CASTLE'];

// Paint studio colors: 0=Red, 1=Yellow, 2=Blue, 3=Orange, 4=Green, 5=Purple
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

// 8 Friendly NPCs with warm, short, toddler-friendly conversations!
// 0..4: Home & Minigame Keepers | 5..7: Wandering Island Friends
export const NPCS = [
  {
    id: 0,
    name: 'BUNNY',
    emoji: '🐰',
    role: 'Home Friend',
    wanders: false,
    phrases: [
      'Hi friend! Welcome to our sunny home!',
      'I love sunny days on the island with you!',
      'You are doing such a great job today!',
    ],
  },
  {
    id: 1,
    name: 'DUCK',
    emoji: '🐥',
    role: 'Farm Keeper',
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
    role: 'Fish Keeper',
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
    role: 'Build Keeper',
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
    role: 'Paint Keeper',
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
    role: 'Wandering Friend',
    wanders: true,
    phrases: [
      'Woof woof! I love walking on the grass!',
      'Want to play together on Sunny Isle?',
      'Look at the pretty butterflies flying by!',
    ],
  },
  {
    id: 6,
    name: 'SHEEP',
    emoji: '🐑',
    role: 'Wandering Friend',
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
    role: 'Wandering Friend',
    wanders: true,
    phrases: [
      'Ribbit! I love hopping down the sunny path!',
      'The water by the pier looks super splashy!',
      'Hi little fox! You have a very cool hat!',
    ],
  },
];

export const COLOR_HEX = [
  0xff5964, // 0: Red
  0x3898ff, // 1: Blue
  0xffcf33, // 2: Yellow
  0x4cd964, // 3: Green
  0xff9533, // 4: Orange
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
    this.renderLen = 128;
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
    };
  }

  setMoveTarget(x, z) {
    this.exports.set_move_target(x, z);
  }

  setJoystick(x, z) {
    this.exports.set_joystick(x, z);
  }

  walkToZone(zoneId) {
    this.exports.walk_to_zone(zoneId);
  }

  farmInteract(plotIdx = -1) {
    this.exports.farm_interact(plotIdx);
  }

  fishInteract() {
    this.exports.fish_interact();
  }

  buildPlace(shapeId, colorId) {
    this.exports.build_place(shapeId, colorId);
  }

  paintAdd(primaryId) {
    this.exports.paint_add(primaryId);
  }

  npcInteract(npcId = -1) {
    this.exports.npc_interact(npcId);
  }
}
