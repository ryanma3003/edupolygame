// Sunny Isle + Animal Farm + Jungle + Prehistoric Volcano Dino Island - Rust WASM Engine
// Four full open-world islands connected by live 3D sailboat travel:
//   Map 0: Sunny Isle
//   Map 1: Animal Farm Island
//   Map 2: Jungle Island
//   Map 3: Dino Volcano Island (Volcano + Prehistoric Forest + 4 Friendly Dinos + 3 Sea Dinos + Prevent Eruption Mini-Game)

use std::f32::consts::TAU;

// ============================================================================
// Constants & Enums
// ============================================================================

pub const MAP_SUNNY: u32 = 0;
pub const MAP_FARM_ISLE: u32 = 1;
pub const MAP_JUNGLE: u32 = 2;
pub const MAP_VOLCANO: u32 = 3;

// Zones
pub const ZONE_NONE: u32 = 0;
pub const ZONE_FARM: u32 = 1;
pub const ZONE_FISH: u32 = 2;
pub const ZONE_BUILD: u32 = 3;
pub const ZONE_HOME: u32 = 4;
pub const ZONE_PAINT: u32 = 5;
pub const ZONE_BOAT: u32 = 6;
pub const ZONE_PASTURE_COW: u32 = 7;
pub const ZONE_PASTURE_SHEEP: u32 = 8;
pub const ZONE_PASTURE_CHICKEN: u32 = 9;
pub const ZONE_PASTURE_HORSE: u32 = 10;
pub const ZONE_COUNTING: u32 = 11;
pub const ZONE_WOOD: u32 = 12;
pub const ZONE_BIRDS: u32 = 13;
pub const ZONE_TENT: u32 = 14;
pub const ZONE_VOLCANO: u32 = 15;

pub const PLOT_COUNT: usize = 4;
pub const FISH_COUNT: usize = 5;
pub const BUILD_STEPS: usize = 4;
pub const BLUEPRINT_COUNT: usize = 3;
pub const NPC_COUNT: usize = 8;
pub const FARM_NPC_COUNT: usize = 3;
pub const JUNGLE_NPC_COUNT: usize = 4;
pub const DINO_NPC_COUNT: usize = 4; // 0=Bronto, 1=Triceratops, 2=Happy T-Rex, 3=Stegosaurus
pub const SEA_DINO_COUNT: usize = 3;
pub const LOG_COUNT: usize = 5;
pub const TENT_STEPS: u32 = 4;
pub const VOLCANO_STEPS: u32 = 3; // 0=Water, 1=Ice, 2=Breeze

pub const SPECIES_COUNT: usize = 4;
pub const MAX_PER_SPECIES: usize = 5;
pub const TOTAL_ANIMALS: usize = SPECIES_COUNT * MAX_PER_SPECIES;

// Plot states
pub const PLOT_EMPTY: u32 = 0;
pub const PLOT_SEEDED: u32 = 1;
pub const PLOT_WATERED: u32 = 2;
pub const PLOT_READY: u32 = 3;

// Fishing states
pub const FISH_IDLE: u32 = 0;
pub const FISH_WAITING: u32 = 1;
pub const FISH_BITE: u32 = 2;
pub const FISH_CAUGHT: u32 = 3;

// Event types emitted to JS
pub const EVT_NONE: u32 = 0;
pub const EVT_PLANT: u32 = 1;
pub const EVT_WATER: u32 = 2;
pub const EVT_CROP_READY: u32 = 3;
pub const EVT_HARVEST: u32 = 4;
pub const EVT_FISH_CAST: u32 = 5;
pub const EVT_FISH_BITE: u32 = 6;
pub const EVT_FISH_CATCH: u32 = 7;
pub const EVT_BUILD_PLACE: u32 = 8;
pub const EVT_BUILD_WRONG: u32 = 9;
pub const EVT_QUEST_DONE: u32 = 10;
pub const EVT_ZONE_ENTER: u32 = 11;
pub const EVT_NPC_HELLO: u32 = 12;       // 0..7 Sunny, 100..102 Farm, 200..203 Jungle, 300..303 Dino
pub const EVT_PAINT_POUR: u32 = 13;
pub const EVT_PAINT_MIX_OK: u32 = 14;
pub const EVT_PAINT_MIX_TRY: u32 = 15;
pub const EVT_BOAT_SAIL: u32 = 16;
pub const EVT_ANIMAL_PET: u32 = 17;
pub const EVT_ANIMAL_FEED: u32 = 18;
pub const EVT_ANIMAL_BREED: u32 = 19;
pub const EVT_COUNT_OK: u32 = 20;
pub const EVT_COUNT_TRY: u32 = 21;
pub const EVT_WOOD_PICK: u32 = 22;
pub const EVT_BIRD_OK: u32 = 23;
pub const EVT_BIRD_TRY: u32 = 24;
pub const EVT_TENT_STEP: u32 = 25;
pub const EVT_TENT_TRY: u32 = 26;
pub const EVT_VOLCANO_COOL: u32 = 27;    // arg1 = step_done (0..2), arg2 = new_step (1..3)
pub const EVT_VOLCANO_TRY: u32 = 28;     // arg1 = expected_step (0..2), arg2 = 0

const MAX_EVENTS: usize = 32;

// Sunny Isle geometry
const ISLAND_RADIUS: f32 = 28.0;
const FARM_CENTER_X: f32 = -14.5;
const FARM_CENTER_Z: f32 = -10.5;
const PIER_STAND_X: f32 = 24.4;
const PIER_STAND_Z: f32 = 13.6;
const BOBBER_X: f32 = 29.0;
const BOBBER_Z: f32 = 16.0;
const POND_CENTER_X: f32 = 30.0;
const POND_CENTER_Z: f32 = 16.5;
const BUILD_PAD_X: f32 = 14.5;
const BUILD_PAD_Z: f32 = -12.0;
const HOME_CENTER_X: f32 = -13.2;
const HOME_CENTER_Z: f32 = 12.6;
const HOUSE_BODY_X: f32 = -16.5;
const HOUSE_BODY_Z: f32 = 15.0;
const PAINT_CENTER_X: f32 = 1.5;
const PAINT_CENTER_Z: f32 = 19.0;
const PAINT_BOWL_X: f32 = 1.5;
const PAINT_BOWL_Z: f32 = 20.8;
const SUNNY_BOAT_X: f32 = -25.0;
const SUNNY_BOAT_Z: f32 = -1.0;

// Animal Farm Island geometry
const FARM_ISLE_RADIUS: f32 = 26.8;
const FARM_BOAT_X: f32 = 24.2;
const FARM_BOAT_Z: f32 = 1.0;
const BARN_X: f32 = 0.0;
const BARN_Z: f32 = -18.5;
const COUNT_STAGE_X: f32 = 0.0;
const COUNT_STAGE_Z: f32 = -8.5;

// Jungle Island geometry
const JUNGLE_RADIUS: f32 = 27.2;
const JUNGLE_BOAT_X: f32 = -24.5;
const JUNGLE_BOAT_Z: f32 = 2.0;
const WOOD_CENTER_X: f32 = -12.5;
const WOOD_CENTER_Z: f32 = -7.5;
const BIRDS_CENTER_X: f32 = 13.5;
const BIRDS_CENTER_Z: f32 = -7.5;
const TENT_CENTER_X: f32 = -10.5;
const TENT_CENTER_Z: f32 = 12.0;
const TENT_PAD_X: f32 = -12.5;
const TENT_PAD_Z: f32 = 13.5;

// Dino Volcano Island geometry (radius 27.2)
const VOLCANO_ISLE_RADIUS: f32 = 27.0;
const VOLCANO_BOAT_X: f32 = 24.2;
const VOLCANO_BOAT_Z: f32 = 2.0;
const VOLCANO_PEAK_X: f32 = 0.0;
const VOLCANO_PEAK_Z: f32 = -16.5;
const VOLCANO_STAGE_X: f32 = 0.0;
const VOLCANO_STAGE_Z: f32 = -4.5;

const DINO_NPC_INIT_POS: [(f32, f32); DINO_NPC_COUNT] = [
    (-9.5, 4.0),   // 0: Bronto (Brontosaurus)
    (9.5, -2.5),   // 1: Trixie (Triceratops)
    (-5.5, -5.0),  // 2: Rexy (Happy T-Rex)
    (6.5, 11.5),   // 3: Steggy (Stegosaurus)
];

const LOG_INIT_POS: [(f32, f32); LOG_COUNT] = [
    (-15.5, -10.0), (-10.2, -10.8), (-15.2, -4.8), (-9.5, -5.2), (-12.5, -8.2),
];

const JUNGLE_NPC_INIT_POS: [(f32, f32); JUNGLE_NPC_COUNT] = [
    (-6.5, 8.5), (-8.0, -5.0), (8.5, -4.5), (6.0, 9.5),
];

const PASTURE_CENTERS: [(f32, f32); SPECIES_COUNT] = [
    (-13.5, -10.0), (13.5, -10.0), (-13.5, 10.5), (13.5, 10.5),
];

const PASTURE_STAND: [(f32, f32); SPECIES_COUNT] = [
    (-9.2, -6.5), (9.2, -6.5), (-9.2, 7.2), (9.2, 7.2),
];

const PLOT_POS: [(f32, f32); PLOT_COUNT] = [
    (-16.4, -12.2), (-12.6, -12.2), (-16.4, -8.8), (-12.6, -8.8),
];

const NPC_INIT_POS: [(f32, f32, bool); NPC_COUNT] = [
    (-13.2, 12.6, false), (-18.2, -7.2, false), (20.6, 10.2, false),
    (10.6, -13.0, false), (5.2, 19.6, false), (3.5, 3.5, true),
    (-6.0, 5.5, true), (7.5, -2.5, true),
];

const FARM_NPC_INIT_POS: [(f32, f32); FARM_NPC_COUNT] = [
    (-2.8, -5.5), (4.5, 3.5), (-4.5, 5.5),
];

const PLOT_CROPS: [u32; PLOT_COUNT] = [0, 1, 2, 0];

const BLUEPRINTS: [[(u32, u32); BUILD_STEPS]; BLUEPRINT_COUNT] = [
    [(0, 0), (0, 2), (2, 1), (1, 3)],
    [(1, 1), (1, 0), (1, 2), (2, 0)],
    [(0, 2), (1, 1), (0, 3), (2, 0)],
];

// ============================================================================
// State Structures
// ============================================================================

#[derive(Clone, Copy)]
struct Plot { state: u32, crop_type: u32, growth: f32 }

#[derive(Clone, Copy)]
struct Fish {
    x: f32, z: f32, angle: f32, orbit_angle: f32, orbit_radius: f32,
    speed: f32, color_id: u32, state: u32, respawn_timer: f32,
}

#[derive(Clone, Copy)]
struct Npc {
    x: f32, z: f32, angle: f32, speed: f32, wanders: bool,
    target_x: f32, target_z: f32, pause_timer: f32, wave_timer: f32, talk_count: u32,
}

#[derive(Clone, Copy)]
struct SeaDino {
    x: f32, z: f32, angle: f32, orbit_angle: f32, orbit_radius: f32, speed: f32, color_id: u32,
}

#[derive(Clone, Copy)]
struct FarmAnimal {
    species: u32, active: bool, is_baby: bool, fed: bool,
    x: f32, z: f32, angle: f32, target_x: f32, target_z: f32, pause_timer: f32, hop_timer: f32,
}

#[derive(Clone, Copy)]
struct FirewoodLog { x: f32, z: f32, collected: bool, respawn_timer: f32 }

#[derive(Clone, Copy)]
struct EventItem { kind: u32, arg1: u32, arg2: u32 }

struct GameState {
    time: f32,
    rng_state: u32,

    current_map: u32,
    boat_timer: f32,
    pending_map: i32,
    boat_target_map: u32,

    px: f32, pz: f32, p_angle: f32, p_speed: f32, walk_phase: f32, celebrate_timer: f32,
    has_target: bool, target_x: f32, target_z: f32, joy_x: f32, joy_z: f32,

    active_zone: u32,
    nearest_plot: i32,
    nearest_npc: i32,
    nearest_farm_npc: i32,
    nearest_jungle_npc: i32,
    nearest_dino: i32,
    active_pasture: i32,
    nearest_log: i32,

    // Map 0: Sunny Isle
    plots: [Plot; PLOT_COUNT],
    farm_round_count: u32, farm_total: u32,
    fish_state: u32, fish_timer: f32, fish_cast_timer: f32, fish_reel_timer: f32,
    active_fish_idx: i32, last_caught_color: u32, fish_round_count: u32, fish_total: u32,
    fishes: [Fish; FISH_COUNT],
    blueprint_idx: u32, build_step: u32, build_complete_timer: f32, build_total: u32,
    paint_target: u32, paint_slot1: i32, paint_slot2: i32, paint_result: i32,
    paint_round_count: u32, paint_result_timer: f32, paint_match_ok: bool,
    npcs: [Npc; NPC_COUNT],

    // Map 1: Animal Farm
    farm_npcs: [Npc; FARM_NPC_COUNT],
    animals: [FarmAnimal; TOTAL_ANIMALS],
    species_counts: [u32; SPECIES_COUNT],
    species_fed: [u32; SPECIES_COUNT],
    count_species: u32, count_round: u32,

    // Map 2: Jungle Island
    jungle_npcs: [Npc; JUNGLE_NPC_COUNT],
    logs: [FirewoodLog; LOG_COUNT],
    wood_round_count: u32,
    bird_target: u32, bird_round_count: u32,
    tent_step: u32, tent_complete_timer: f32,

    // Map 3: Dino Volcano Island
    dino_npcs: [Npc; DINO_NPC_COUNT],
    sea_dinos: [SeaDino; SEA_DINO_COUNT],
    volcano_step: u32,
    volcano_calm_timer: f32,

    stars: u32,
    events: [EventItem; MAX_EVENTS],
    event_count: usize,
}

const RENDER_BUF_LEN: usize = 384;
static mut RENDER_BUF: [f32; RENDER_BUF_LEN] = [0.0; RENDER_BUF_LEN];
static mut EVENT_BUF: [u32; MAX_EVENTS * 3] = [0; MAX_EVENTS * 3];
static mut GAME: Option<GameState> = None;

// ============================================================================
// Internal Helpers
// ============================================================================

fn mix_primaries(c1: u32, c2: u32) -> u32 {
    if c1 == c2 { return c1; }
    let lo = c1.min(c2);
    let hi = c1.max(c2);
    match (lo, hi) { (0, 1) => 3, (1, 2) => 4, (0, 2) => 5, _ => 3 }
}

// Jungle river centerline x(z) — shared by collision, bridge routing, and 3D sunken river!
fn jungle_river_x(z: f32) -> f32 {
    1.5 + (z * 0.08).sin() * 1.4
}

fn dock_info(map_id: u32) -> (f32, f32, f32) {
    match map_id {
        MAP_SUNNY => (-28.9, -1.0, -1.0),
        MAP_FARM_ISLE => (28.1, 1.0, 1.0),
        MAP_JUNGLE => (-28.4, 2.0, -1.0),
        _ => (28.1, 2.0, 1.0), // MAP_VOLCANO: East dock
    }
}

impl GameState {
    fn new() -> Self {
        let mut plots = [Plot { state: PLOT_EMPTY, crop_type: 0, growth: 0.0 }; PLOT_COUNT];
        for i in 0..PLOT_COUNT { plots[i].crop_type = PLOT_CROPS[i]; }

        let mut fishes = [Fish {
            x: POND_CENTER_X, z: POND_CENTER_Z, angle: 0.0, orbit_angle: 0.0,
            orbit_radius: 2.2, speed: 0.65, color_id: 0, state: 0, respawn_timer: 0.0,
        }; FISH_COUNT];
        for i in 0..FISH_COUNT {
            let fi = i as f32;
            let oa = fi * (TAU / FISH_COUNT as f32);
            let rad = 1.7 + (i % 3) as f32 * 0.78;
            fishes[i] = Fish {
                x: POND_CENTER_X + oa.cos() * rad, z: POND_CENTER_Z + oa.sin() * rad,
                angle: oa + 1.57, orbit_angle: oa, orbit_radius: rad,
                speed: 0.52 + (i % 3) as f32 * 0.16, color_id: i as u32, state: 0, respawn_timer: 0.0,
            };
        }

        let mut npcs = [Npc {
            x: 0.0, z: 0.0, angle: 0.0, speed: 0.0, wanders: false,
            target_x: 0.0, target_z: 0.0, pause_timer: 1.0, wave_timer: 0.0, talk_count: 0,
        }; NPC_COUNT];
        for i in 0..NPC_COUNT {
            let (x, z, wanders) = NPC_INIT_POS[i];
            npcs[i] = Npc { x, z, angle: 0.0, speed: 0.0, wanders, target_x: x, target_z: z, pause_timer: 1.0 + (i as f32) * 0.6, wave_timer: 0.0, talk_count: 0 };
        }

        let mut farm_npcs = [Npc {
            x: 0.0, z: 0.0, angle: 0.0, speed: 0.0, wanders: true,
            target_x: 0.0, target_z: 0.0, pause_timer: 1.2, wave_timer: 0.0, talk_count: 0,
        }; FARM_NPC_COUNT];
        for i in 0..FARM_NPC_COUNT {
            let (x, z) = FARM_NPC_INIT_POS[i];
            farm_npcs[i] = Npc { x, z, angle: 0.0, speed: 0.0, wanders: true, target_x: x, target_z: z, pause_timer: 1.0 + (i as f32) * 0.8, wave_timer: 0.0, talk_count: 0 };
        }

        let mut jungle_npcs = [Npc {
            x: 0.0, z: 0.0, angle: 0.0, speed: 0.0, wanders: true,
            target_x: 0.0, target_z: 0.0, pause_timer: 1.0, wave_timer: 0.0, talk_count: 0,
        }; JUNGLE_NPC_COUNT];
        for i in 0..JUNGLE_NPC_COUNT {
            let (x, z) = JUNGLE_NPC_INIT_POS[i];
            jungle_npcs[i] = Npc { x, z, angle: 0.0, speed: 0.0, wanders: true, target_x: x, target_z: z, pause_timer: 0.8 + (i as f32) * 0.7, wave_timer: 0.0, talk_count: 0 };
        }

        let mut dino_npcs = [Npc {
            x: 0.0, z: 0.0, angle: 0.0, speed: 0.0, wanders: true,
            target_x: 0.0, target_z: 0.0, pause_timer: 1.0, wave_timer: 0.0, talk_count: 0,
        }; DINO_NPC_COUNT];
        for i in 0..DINO_NPC_COUNT {
            let (x, z) = DINO_NPC_INIT_POS[i];
            dino_npcs[i] = Npc { x, z, angle: 0.0, speed: 0.0, wanders: true, target_x: x, target_z: z, pause_timer: 0.9 + (i as f32) * 0.7, wave_timer: 0.0, talk_count: 0 };
        }

        // 3 Swimming Sea Dinosaurs (Plesiosaurs) orbiting in the blue ocean right around Dino Island!
        let mut sea_dinos = [SeaDino {
            x: 34.0, z: 0.0, angle: 0.0, orbit_angle: 0.0, orbit_radius: 34.5, speed: 0.14, color_id: 0,
        }; SEA_DINO_COUNT];
        for i in 0..SEA_DINO_COUNT {
            let oa = (i as f32) * (TAU / SEA_DINO_COUNT as f32) + 0.4;
            let rad = 33.8 + (i as f32) * 2.4;
            sea_dinos[i] = SeaDino {
                x: oa.cos() * rad,
                z: oa.sin() * rad,
                angle: oa + 1.57,
                orbit_angle: oa,
                orbit_radius: rad,
                speed: if i % 2 == 0 { 0.13 } else { -0.11 },
                color_id: i as u32,
            };
        }

        let mut logs = [FirewoodLog { x: 0.0, z: 0.0, collected: false, respawn_timer: 0.0 }; LOG_COUNT];
        for i in 0..LOG_COUNT { logs[i].x = LOG_INIT_POS[i].0; logs[i].z = LOG_INIT_POS[i].1; }

        let mut animals = [FarmAnimal {
            species: 0, active: false, is_baby: false, fed: false, x: 0.0, z: 0.0,
            angle: 0.0, target_x: 0.0, target_z: 0.0, pause_timer: 1.0, hop_timer: 0.0,
        }; TOTAL_ANIMALS];
        let init_counts: [usize; SPECIES_COUNT] = [2, 3, 3, 2];
        for s in 0..SPECIES_COUNT {
            let (cx, cz) = PASTURE_CENTERS[s];
            for k in 0..MAX_PER_SPECIES {
                let idx = s * MAX_PER_SPECIES + k;
                let active = k < init_counts[s];
                let ang = (k as f32) * 1.8 + (s as f32) * 0.7;
                let rad = 1.6 + (k % 2) as f32 * 0.9;
                let ax = cx + ang.cos() * rad;
                let az = cz + ang.sin() * rad;
                animals[idx] = FarmAnimal {
                    species: s as u32, active, is_baby: false, fed: false,
                    x: ax, z: az, angle: ang, target_x: ax, target_z: az,
                    pause_timer: 0.8 + (k as f32) * 0.7, hop_timer: 0.0,
                };
            }
        }

        GameState {
            time: 0.0, rng_state: 0x51A9_2026,
            current_map: MAP_SUNNY, boat_timer: 0.0, pending_map: -1, boat_target_map: MAP_SUNNY,
            px: 0.0, pz: 2.0, p_angle: 0.0, p_speed: 0.0, walk_phase: 0.0, celebrate_timer: 0.0,
            has_target: false, target_x: 0.0, target_z: 2.0, joy_x: 0.0, joy_z: 0.0,
            active_zone: ZONE_NONE, nearest_plot: -1, nearest_npc: -1, nearest_farm_npc: -1,
            nearest_jungle_npc: -1, nearest_dino: -1, active_pasture: -1, nearest_log: -1,
            plots, farm_round_count: 0, farm_total: 0,
            fish_state: FISH_IDLE, fish_timer: 0.0, fish_cast_timer: 0.0, fish_reel_timer: 0.0,
            active_fish_idx: -1, last_caught_color: 0, fish_round_count: 0, fish_total: 0, fishes,
            blueprint_idx: 0, build_step: 0, build_complete_timer: 0.0, build_total: 0,
            paint_target: 0, paint_slot1: -1, paint_slot2: -1, paint_result: -1,
            paint_round_count: 0, paint_result_timer: 0.0, paint_match_ok: false,
            npcs, farm_npcs, animals, species_counts: [2, 3, 3, 2], species_fed: [0, 0, 0, 0],
            count_species: 0, count_round: 0,
            jungle_npcs, logs, wood_round_count: 0, bird_target: 0, bird_round_count: 0,
            tent_step: 0, tent_complete_timer: 0.0,
            dino_npcs, sea_dinos, volcano_step: 0, volcano_calm_timer: 0.0,
            stars: 0,
            events: [EventItem { kind: EVT_NONE, arg1: 0, arg2: 0 }; MAX_EVENTS],
            event_count: 0,
        }
    }

    fn next_rand(&mut self) -> u32 {
        let mut x = self.rng_state;
        x ^= x << 13; x ^= x >> 17; x ^= x << 5;
        self.rng_state = x;
        x
    }

    fn rand_f32(&mut self) -> f32 { (self.next_rand() % 10000) as f32 / 10000.0 }

    fn push_event(&mut self, kind: u32, arg1: u32, arg2: u32) {
        if self.event_count < MAX_EVENTS {
            self.events[self.event_count] = EventItem { kind, arg1, arg2 };
            self.event_count += 1;
        }
    }

    fn start_boat_travel(&mut self, target_map: u32) {
        if self.boat_timer > 0.0 || target_map == self.current_map || target_map > MAP_VOLCANO {
            return;
        }
        self.cancel_fishing();
        self.has_target = false;
        self.pending_map = target_map as i32;
        self.boat_target_map = target_map;
        self.boat_timer = 2.4;
        self.push_event(EVT_BOAT_SAIL, target_map, 0);
    }

    fn update_boat(&mut self, dt: f32) {
        if self.boat_timer > 0.0 {
            let prev = self.boat_timer;
            self.boat_timer = (self.boat_timer - dt).max(0.0);

            if prev > 1.2 && self.boat_timer <= 1.2 && self.pending_map >= 0 {
                let target = self.pending_map as u32;
                self.pending_map = -1;
                self.current_map = target;
                self.active_zone = ZONE_NONE;
                self.has_target = false;
            }

            let (dx, dz, dir) = dock_info(self.current_map);
            if self.boat_timer > 0.0 {
                if self.boat_timer > 1.2 {
                    let t = (2.4 - self.boat_timer) / 1.2;
                    let ease = t * t * (3.0 - 2.0 * t);
                    self.px = dx + dir * (ease * 18.0);
                    self.pz = dz;
                    self.p_angle = if dir < 0.0 { -1.57 } else { 1.57 };
                } else {
                    let t = (1.2 - self.boat_timer) / 1.2;
                    let ease = 1.0 - (1.0 - t) * (1.0 - t);
                    self.px = dx + dir * ((1.0 - ease) * 18.0);
                    self.pz = dz;
                    self.p_angle = if dir < 0.0 { 1.57 } else { -1.57 };
                }
            } else {
                self.celebrate_timer = 0.6;
                self.px = dx - dir * 7.2;
                self.pz = dz;
                self.p_angle = if dir < 0.0 { 1.57 } else { -1.57 };
            }
        }
    }

    fn clamp_to_island(&mut self) {
        if self.current_map == MAP_SUNNY {
            let dx_pier = self.px - 23.6;
            let dz_pier = self.pz - 13.0;
            let on_pier = dx_pier * dx_pier + dz_pier * dz_pier < 5.2 * 5.2
                && self.px > 19.5 && self.px < 26.8 && self.pz > 10.0 && self.pz < 15.6;
            let on_boat_dock = self.px < -21.0 && self.px > -27.5 && self.pz.abs() < 3.0;
            if !on_pier && !on_boat_dock {
                let dist = (self.px * self.px + self.pz * self.pz).sqrt();
                if dist > ISLAND_RADIUS { let s = ISLAND_RADIUS / dist; self.px *= s; self.pz *= s; }
            }
            for &(ox, oz, rad) in &[(BUILD_PAD_X, BUILD_PAD_Z, 2.4f32), (HOUSE_BODY_X, HOUSE_BODY_Z, 3.1f32), (PAINT_BOWL_X, PAINT_BOWL_Z, 2.2f32)] {
                let dx = self.px - ox; let dz = self.pz - oz; let d = (dx * dx + dz * dz).sqrt();
                if d < rad && d > 0.001 { self.px = ox + dx * (rad / d); self.pz = oz + dz * (rad / d); }
            }
        } else if self.current_map == MAP_FARM_ISLE {
            let on_boat_dock = self.px > 20.5 && self.px < 27.0 && self.pz.abs() < 3.2;
            if !on_boat_dock {
                let dist = (self.px * self.px + self.pz * self.pz).sqrt();
                if dist > FARM_ISLE_RADIUS { let s = FARM_ISLE_RADIUS / dist; self.px *= s; self.pz *= s; }
            }
            let bdx = self.px - BARN_X; let bdz = self.pz - BARN_Z; let bd = (bdx * bdx + bdz * bdz).sqrt();
            if bd < 4.5 && bd > 0.001 { self.px = BARN_X + bdx * (4.5 / bd); self.pz = BARN_Z + bdz * (4.5 / bd); }
        } else if self.current_map == MAP_JUNGLE {
            let on_boat_dock = self.px < -20.5 && self.px > -27.2 && (self.pz - 2.0).abs() < 3.2;
            if !on_boat_dock {
                let dist = (self.px * self.px + self.pz * self.pz).sqrt();
                if dist > JUNGLE_RADIUS { let s = JUNGLE_RADIUS / dist; self.px *= s; self.pz *= s; }
            }
            // Keepout around the wide north waterfall cliff terrace (z < -16.6)
            if self.pz < -16.6 {
                self.pz = -16.6;
            }
            // Solid Sunken River Barrier: character CANNOT cross water — must use the log rope bridge at z ∈ [0.25, 3.75]!
            let on_bridge = (self.pz - 2.0).abs() <= 1.75;
            if !on_bridge {
                let rx = jungle_river_x(self.pz);
                let dx = self.px - rx;
                let min_bank = 2.75;
                if dx.abs() < min_bank {
                    self.px = if dx < 0.0 { rx - min_bank } else { rx + min_bank };
                }
            }
            // Keepout around Tent pad center
            let tdx = self.px - TENT_PAD_X;
            let tdz = self.pz - TENT_PAD_Z;
            let td = (tdx * tdx + tdz * tdz).sqrt();
            if td < 2.3 && td > 0.001 {
                self.px = TENT_PAD_X + tdx * (2.3 / td);
                self.pz = TENT_PAD_Z + tdz * (2.3 / td);
            }
        } else {
            // Map 3: Dino Volcano Island
            let on_boat_dock = self.px > 20.5 && self.px < 27.2 && (self.pz - 2.0).abs() < 3.2;
            if !on_boat_dock {
                let dist = (self.px * self.px + self.pz * self.pz).sqrt();
                if dist > VOLCANO_ISLE_RADIUS { let s = VOLCANO_ISLE_RADIUS / dist; self.px *= s; self.pz *= s; }
            }
            // Keepout around the giant Volcano base!
            let vdx = self.px - VOLCANO_PEAK_X;
            let vdz = self.pz - VOLCANO_PEAK_Z;
            let vd = (vdx * vdx + vdz * vdz).sqrt();
            if vd < 9.2 && vd > 0.001 {
                self.px = VOLCANO_PEAK_X + vdx * (9.2 / vd);
                self.pz = VOLCANO_PEAK_Z + vdz * (9.2 / vd);
            }
        }
    }

    fn update_player(&mut self, dt: f32) {
        if self.boat_timer > 0.0 { self.p_speed = 0.0; return; }
        let max_speed = 8.0;
        let mut vx = 0.0f32; let mut vz = 0.0f32;
        let joy_mag = (self.joy_x * self.joy_x + self.joy_z * self.joy_z).sqrt();
        if joy_mag > 0.08 {
            self.has_target = false;
            let c = joy_mag.min(1.0);
            vx = (self.joy_x / joy_mag) * max_speed * c;
            vz = (self.joy_z / joy_mag) * max_speed * c;
        } else if self.has_target {
            // Smart 2-stage bridge routing on Jungle Island:
            // Stage 1: line up with the bridge entry on our side (z = 2.0)
            // Stage 2: walk STRAIGHT across the entire log bridge to the far bank before turning toward target!
            let mut goal_x = self.target_x;
            let mut goal_z = self.target_z;
            if self.current_map == MAP_JUNGLE {
                let rx_p = jungle_river_x(self.pz);
                let rx_t = jungle_river_x(self.target_z);
                let px_side = self.px - rx_p;
                let tx_side = self.target_x - rx_t;
                let cross_river = px_side * tx_side < 0.0 || px_side.abs() < 2.9;
                if cross_river && (tx_side.abs() > 2.2) {
                    let bridge_x = jungle_river_x(2.0);
                    let going_east = tx_side > 0.0;
                    if (self.pz - 2.0).abs() > 0.85 && px_side.abs() >= 2.6 {
                        // Stage 1: Walk to our side's bridge entrance
                        goal_x = bridge_x + if going_east { -3.5 } else { 3.5 };
                        goal_z = 2.0;
                    } else {
                        // Stage 2: Walk STRAIGHT across the bridge all the way to the opposite bank!
                        goal_x = bridge_x + if going_east { 3.8 } else { -3.8 };
                        goal_z = 2.0;
                    }
                }
            }
            let dx = goal_x - self.px; let dz = goal_z - self.pz;
            let dist = (dx * dx + dz * dz).sqrt();
            if dist < 0.3 && (goal_x - self.target_x).abs() < 0.1 && (goal_z - self.target_z).abs() < 0.1 {
                self.has_target = false;
            } else if dist > 0.05 {
                let spd = if dist < 1.5 { max_speed * (dist / 1.5).max(0.35) } else { max_speed };
                vx = (dx / dist) * spd; vz = (dz / dist) * spd;
            }
        }
        self.px += vx * dt; self.pz += vz * dt;
        self.clamp_to_island();
        let speed = (vx * vx + vz * vz).sqrt();
        self.p_speed = speed;
        if speed > 0.15 {
            let desired = vx.atan2(vz);
            let mut diff = desired - self.p_angle;
            while diff > std::f32::consts::PI { diff -= TAU; }
            while diff < -std::f32::consts::PI { diff += TAU; }
            self.p_angle += diff * (dt * 12.0).min(1.0);
            self.walk_phase += dt * speed * 1.95;
        } else if self.current_map == MAP_SUNNY && self.active_zone == ZONE_FISH && self.fish_state != FISH_IDLE {
            let desired = (BOBBER_X - self.px).atan2(BOBBER_Z - self.pz);
            let mut diff = desired - self.p_angle;
            while diff > std::f32::consts::PI { diff -= TAU; }
            while diff < -std::f32::consts::PI { diff += TAU; }
            self.p_angle += diff * (dt * 10.0).min(1.0);
        }
        if self.celebrate_timer > 0.0 { self.celebrate_timer = (self.celebrate_timer - dt).max(0.0); }
    }

    fn update_zones(&mut self) {
        let prev_zone = self.active_zone;
        let mut new_zone = ZONE_NONE;

        self.nearest_plot = -1;
        self.nearest_npc = -1;
        self.nearest_farm_npc = -1;
        self.nearest_jungle_npc = -1;
        self.nearest_dino = -1;
        self.active_pasture = -1;
        self.nearest_log = -1;

        if self.current_map == MAP_SUNNY {
            let d_farm = ((self.px - FARM_CENTER_X).powi(2) + (self.pz - FARM_CENTER_Z).powi(2)).sqrt();
            let d_fish = ((self.px - PIER_STAND_X).powi(2) + (self.pz - PIER_STAND_Z).powi(2)).sqrt();
            let d_build = ((self.px - BUILD_PAD_X).powi(2) + (self.pz - BUILD_PAD_Z).powi(2)).sqrt();
            let d_home = ((self.px - HOME_CENTER_X).powi(2) + (self.pz - HOME_CENTER_Z).powi(2)).sqrt();
            let d_paint = ((self.px - PAINT_CENTER_X).powi(2) + (self.pz - PAINT_CENTER_Z).powi(2)).sqrt();
            let d_boat = ((self.px - SUNNY_BOAT_X).powi(2) + (self.pz - SUNNY_BOAT_Z).powi(2)).sqrt();
            if d_farm < 5.5 { new_zone = ZONE_FARM; }
            else if d_fish < 5.0 { new_zone = ZONE_FISH; }
            else if d_build < 5.2 { new_zone = ZONE_BUILD; }
            else if d_home < 5.0 { new_zone = ZONE_HOME; }
            else if d_paint < 5.2 { new_zone = ZONE_PAINT; }
            else if d_boat < 4.8 { new_zone = ZONE_BOAT; }
            if prev_zone == ZONE_FISH && new_zone != ZONE_FISH && self.fish_state != FISH_IDLE { self.cancel_fishing(); }
            let mut bd2 = 3.6 * 3.6;
            for i in 0..PLOT_COUNT { let d2 = (self.px - PLOT_POS[i].0).powi(2) + (self.pz - PLOT_POS[i].1).powi(2); if d2 < bd2 { bd2 = d2; self.nearest_plot = i as i32; } }
            let mut nd2 = 4.6 * 4.6;
            for i in 0..NPC_COUNT { let d2 = (self.px - self.npcs[i].x).powi(2) + (self.pz - self.npcs[i].z).powi(2); if d2 < nd2 { nd2 = d2; self.nearest_npc = i as i32; } }
        } else if self.current_map == MAP_FARM_ISLE {
            let d_boat = ((self.px - FARM_BOAT_X).powi(2) + (self.pz - FARM_BOAT_Z).powi(2)).sqrt();
            let d_count = ((self.px - COUNT_STAGE_X).powi(2) + (self.pz - COUNT_STAGE_Z).powi(2)).sqrt();
            for s in 0..SPECIES_COUNT {
                let (cx, cz) = PASTURE_CENTERS[s];
                if ((self.px - cx).powi(2) + (self.pz - cz).powi(2)).sqrt() < 7.2 { self.active_pasture = s as i32; break; }
            }
            if self.active_pasture >= 0 { new_zone = ZONE_PASTURE_COW + (self.active_pasture as u32); }
            else if d_count < 4.8 { new_zone = ZONE_COUNTING; }
            else if d_boat < 4.8 { new_zone = ZONE_BOAT; }
            let mut fd2 = 4.6 * 4.6;
            for i in 0..FARM_NPC_COUNT { let d2 = (self.px - self.farm_npcs[i].x).powi(2) + (self.pz - self.farm_npcs[i].z).powi(2); if d2 < fd2 { fd2 = d2; self.nearest_farm_npc = i as i32; } }
        } else if self.current_map == MAP_JUNGLE {
            let d_wood = ((self.px - WOOD_CENTER_X).powi(2) + (self.pz - WOOD_CENTER_Z).powi(2)).sqrt();
            let d_birds = ((self.px - BIRDS_CENTER_X).powi(2) + (self.pz - BIRDS_CENTER_Z).powi(2)).sqrt();
            let d_tent = ((self.px - TENT_CENTER_X).powi(2) + (self.pz - TENT_CENTER_Z).powi(2)).sqrt();
            let d_boat = ((self.px - JUNGLE_BOAT_X).powi(2) + (self.pz - JUNGLE_BOAT_Z).powi(2)).sqrt();
            if d_wood < 6.4 { new_zone = ZONE_WOOD; }
            else if d_birds < 5.6 { new_zone = ZONE_BIRDS; }
            else if d_tent < 5.6 { new_zone = ZONE_TENT; }
            else if d_boat < 4.8 { new_zone = ZONE_BOAT; }
            let mut ld2 = 4.2 * 4.2;
            for i in 0..LOG_COUNT { if self.logs[i].collected { continue; } let d2 = (self.px - self.logs[i].x).powi(2) + (self.pz - self.logs[i].z).powi(2); if d2 < ld2 { ld2 = d2; self.nearest_log = i as i32; } }
            let mut jd2 = 4.6 * 4.6;
            for i in 0..JUNGLE_NPC_COUNT { let d2 = (self.px - self.jungle_npcs[i].x).powi(2) + (self.pz - self.jungle_npcs[i].z).powi(2); if d2 < jd2 { jd2 = d2; self.nearest_jungle_npc = i as i32; } }
        } else {
            // Map 3: Dino Volcano Island
            let d_volc = ((self.px - VOLCANO_STAGE_X).powi(2) + (self.pz - VOLCANO_STAGE_Z).powi(2)).sqrt();
            let d_boat = ((self.px - VOLCANO_BOAT_X).powi(2) + (self.pz - VOLCANO_BOAT_Z).powi(2)).sqrt();
            if d_volc < 6.2 { new_zone = ZONE_VOLCANO; }
            else if d_boat < 4.8 { new_zone = ZONE_BOAT; }

            let mut dd2 = 5.4 * 5.4;
            for i in 0..DINO_NPC_COUNT {
                let d2 = (self.px - self.dino_npcs[i].x).powi(2) + (self.pz - self.dino_npcs[i].z).powi(2);
                if d2 < dd2 { dd2 = d2; self.nearest_dino = i as i32; }
            }
        }

        self.active_zone = new_zone;
        if new_zone != ZONE_NONE && new_zone != prev_zone {
            self.push_event(EVT_ZONE_ENTER, new_zone, 0);
        }
    }

    fn update_farm(&mut self, dt: f32) {
        for i in 0..PLOT_COUNT {
            if self.plots[i].state == PLOT_WATERED {
                self.plots[i].growth += dt * 0.48;
                if self.plots[i].growth >= 1.0 {
                    self.plots[i].growth = 1.0; self.plots[i].state = PLOT_READY;
                    self.push_event(EVT_CROP_READY, i as u32, self.plots[i].crop_type);
                }
            }
        }
    }

    fn update_fishing(&mut self, dt: f32) {
        if self.fish_cast_timer > 0.0 { self.fish_cast_timer = (self.fish_cast_timer - dt).max(0.0); }
        if self.fish_reel_timer > 0.0 { self.fish_reel_timer = (self.fish_reel_timer - dt).max(0.0); }
        let mut bite_evt: Option<(u32, u32)> = None;
        let time = self.time;
        for i in 0..FISH_COUNT {
            let f = &mut self.fishes[i];
            match f.state {
                0 => {
                    f.orbit_angle += f.speed * dt;
                    let r = f.orbit_radius + (time * 1.4 + i as f32).sin() * 0.35;
                    let nx = POND_CENTER_X + f.orbit_angle.cos() * r;
                    let nz = POND_CENTER_Z + f.orbit_angle.sin() * r;
                    let dx = nx - f.x; let dz = nz - f.z;
                    if dx * dx + dz * dz > 0.00001 { f.angle = dx.atan2(dz); }
                    f.x = nx; f.z = nz;
                }
                1 => {
                    let dx = BOBBER_X - f.x; let dz = BOBBER_Z - f.z; let dist = (dx * dx + dz * dz).sqrt();
                    if dist < 0.35 { f.state = 2; bite_evt = Some((f.color_id, i as u32)); }
                    else { let step = (2.3 * dt).min(dist); f.x += (dx / dist) * step; f.z += (dz / dist) * step; f.angle = dx.atan2(dz); }
                }
                2 => { f.x = BOBBER_X + (time * 14.0).sin() * 0.12; f.z = BOBBER_Z + (time * 14.0).cos() * 0.12; f.angle = (time * 8.0).sin() * 0.6; }
                3 => { f.respawn_timer -= dt; if f.respawn_timer <= 0.0 { f.state = 0; } }
                _ => {}
            }
        }
        if let Some((c, idx)) = bite_evt { self.fish_state = FISH_BITE; self.fish_timer = 6.5; self.push_event(EVT_FISH_BITE, c, idx); }
        match self.fish_state {
            FISH_WAITING => {
                if self.fish_cast_timer <= 0.0 {
                    self.fish_timer -= dt;
                    if self.fish_timer <= 0.0 && self.active_fish_idx < 0 {
                        let start = (self.next_rand() as usize) % FISH_COUNT;
                        for offset in 0..FISH_COUNT {
                            let idx = (start + offset) % FISH_COUNT;
                            if self.fishes[idx].state == 0 { self.fishes[idx].state = 1; self.active_fish_idx = idx as i32; break; }
                        }
                    }
                }
            }
            FISH_BITE => {
                self.fish_timer -= dt;
                if self.fish_timer <= 0.0 {
                    if self.active_fish_idx >= 0 { self.fishes[self.active_fish_idx as usize].state = 0; self.active_fish_idx = -1; }
                    self.fish_state = FISH_WAITING; self.fish_timer = 1.0;
                }
            }
            FISH_CAUGHT => { self.fish_timer -= dt; if self.fish_timer <= 0.0 { self.fish_state = FISH_IDLE; } }
            _ => {}
        }
    }

    fn update_building(&mut self, dt: f32) {
        if self.build_complete_timer > 0.0 {
            self.build_complete_timer -= dt;
            if self.build_complete_timer <= 0.0 { self.blueprint_idx = (self.blueprint_idx + 1) % (BLUEPRINT_COUNT as u32); self.build_step = 0; }
        }
    }

    fn update_paint(&mut self, dt: f32) {
        if self.paint_result_timer > 0.0 {
            self.paint_result_timer -= dt;
            if self.paint_result_timer <= 0.0 {
                let was_ok = self.paint_match_ok;
                self.paint_slot1 = -1; self.paint_slot2 = -1; self.paint_result = -1; self.paint_match_ok = false;
                if was_ok { self.paint_target = (self.paint_target + 1) % 3; }
            }
        }
    }

    fn update_jungle(&mut self, dt: f32) {
        for i in 0..LOG_COUNT {
            if self.logs[i].collected {
                self.logs[i].respawn_timer -= dt;
                if self.logs[i].respawn_timer <= 0.0 { self.logs[i].collected = false; }
            }
        }
        if self.tent_complete_timer > 0.0 {
            self.tent_complete_timer -= dt;
            if self.tent_complete_timer <= 0.0 { self.tent_step = 0; }
        }
    }

    fn update_volcano(&mut self, dt: f32) {
        if self.volcano_calm_timer > 0.0 {
            self.volcano_calm_timer -= dt;
            if self.volcano_calm_timer <= 0.0 {
                self.volcano_step = 0;
            }
        }
        // Animate the 3 swimming Sea Dinosaurs around Dino Volcano Island!
        for i in 0..SEA_DINO_COUNT {
            let sd = &mut self.sea_dinos[i];
            sd.orbit_angle += sd.speed * dt;
            let r = sd.orbit_radius + (self.time * 0.7 + i as f32).sin() * 1.4;
            let nx = sd.orbit_angle.cos() * r;
            let nz = sd.orbit_angle.sin() * r;
            let dx = nx - sd.x;
            let dz = nz - sd.z;
            if dx * dx + dz * dz > 0.00001 {
                sd.angle = dx.atan2(dz);
            }
            sd.x = nx;
            sd.z = nz;
        }
    }

    fn update_npcs(&mut self, dt: f32) {
        let px = self.px; let pz = self.pz;
        if self.current_map == MAP_SUNNY {
            for i in 0..NPC_COUNT {
                if self.npcs[i].wave_timer > 0.0 { self.npcs[i].wave_timer = (self.npcs[i].wave_timer - dt).max(0.0); }
                if !self.npcs[i].wanders {
                    let desired = (px - self.npcs[i].x).atan2(pz - self.npcs[i].z);
                    let mut diff = desired - self.npcs[i].angle;
                    while diff > std::f32::consts::PI { diff -= TAU; }
                    while diff < -std::f32::consts::PI { diff += TAU; }
                    self.npcs[i].angle += diff * (dt * 4.5).min(1.0); self.npcs[i].speed = 0.0; continue;
                }
                let dp = ((px - self.npcs[i].x).powi(2) + (pz - self.npcs[i].z).powi(2)).sqrt();
                if self.npcs[i].wave_timer > 0.0 || dp < 3.4 {
                    self.npcs[i].speed = 0.0;
                    let desired = (px - self.npcs[i].x).atan2(pz - self.npcs[i].z);
                    let mut diff = desired - self.npcs[i].angle;
                    while diff > std::f32::consts::PI { diff -= TAU; }
                    while diff < -std::f32::consts::PI { diff += TAU; }
                    self.npcs[i].angle += diff * (dt * 6.0).min(1.0); continue;
                }
                if self.npcs[i].pause_timer > 0.0 {
                    self.npcs[i].pause_timer -= dt; self.npcs[i].speed = 0.0;
                    if self.npcs[i].pause_timer <= 0.0 {
                        let a = self.rand_f32() * TAU; let r = 3.5 + self.rand_f32() * 9.5;
                        self.npcs[i].target_x = a.cos() * r; self.npcs[i].target_z = a.sin() * r;
                    }
                } else {
                    let dx = self.npcs[i].target_x - self.npcs[i].x; let dz = self.npcs[i].target_z - self.npcs[i].z;
                    let dist = (dx * dx + dz * dz).sqrt();
                    if dist < 0.4 { self.npcs[i].speed = 0.0; self.npcs[i].pause_timer = 1.8 + self.rand_f32() * 2.4; }
                    else {
                        let spd = 2.15; self.npcs[i].x += (dx / dist) * spd * dt; self.npcs[i].z += (dz / dist) * spd * dt; self.npcs[i].speed = spd;
                        let desired = dx.atan2(dz); let mut diff = desired - self.npcs[i].angle;
                        while diff > std::f32::consts::PI { diff -= TAU; } while diff < -std::f32::consts::PI { diff += TAU; }
                        self.npcs[i].angle += diff * (dt * 7.0).min(1.0);
                    }
                }
            }
        } else if self.current_map == MAP_FARM_ISLE {
            for i in 0..FARM_NPC_COUNT {
                if self.farm_npcs[i].wave_timer > 0.0 { self.farm_npcs[i].wave_timer = (self.farm_npcs[i].wave_timer - dt).max(0.0); }
                let dp = ((px - self.farm_npcs[i].x).powi(2) + (pz - self.farm_npcs[i].z).powi(2)).sqrt();
                if self.farm_npcs[i].wave_timer > 0.0 || dp < 3.4 {
                    self.farm_npcs[i].speed = 0.0;
                    let desired = (px - self.farm_npcs[i].x).atan2(pz - self.farm_npcs[i].z);
                    let mut diff = desired - self.farm_npcs[i].angle;
                    while diff > std::f32::consts::PI { diff -= TAU; } while diff < -std::f32::consts::PI { diff += TAU; }
                    self.farm_npcs[i].angle += diff * (dt * 6.0).min(1.0); continue;
                }
                if self.farm_npcs[i].pause_timer > 0.0 {
                    self.farm_npcs[i].pause_timer -= dt; self.farm_npcs[i].speed = 0.0;
                    if self.farm_npcs[i].pause_timer <= 0.0 {
                        self.farm_npcs[i].target_x = (self.rand_f32() - 0.5) * 14.0;
                        self.farm_npcs[i].target_z = (self.rand_f32() - 0.5) * 14.0;
                    }
                } else {
                    let dx = self.farm_npcs[i].target_x - self.farm_npcs[i].x; let dz = self.farm_npcs[i].target_z - self.farm_npcs[i].z;
                    let dist = (dx * dx + dz * dz).sqrt();
                    if dist < 0.4 { self.farm_npcs[i].speed = 0.0; self.farm_npcs[i].pause_timer = 1.6 + self.rand_f32() * 2.2; }
                    else {
                        let spd = 2.05; self.farm_npcs[i].x += (dx / dist) * spd * dt; self.farm_npcs[i].z += (dz / dist) * spd * dt; self.farm_npcs[i].speed = spd;
                        let desired = dx.atan2(dz); let mut diff = desired - self.farm_npcs[i].angle;
                        while diff > std::f32::consts::PI { diff -= TAU; } while diff < -std::f32::consts::PI { diff += TAU; }
                        self.farm_npcs[i].angle += diff * (dt * 7.0).min(1.0);
                    }
                }
            }
        } else if self.current_map == MAP_JUNGLE {
            for i in 0..JUNGLE_NPC_COUNT {
                if self.jungle_npcs[i].wave_timer > 0.0 { self.jungle_npcs[i].wave_timer = (self.jungle_npcs[i].wave_timer - dt).max(0.0); }
                let dp = ((px - self.jungle_npcs[i].x).powi(2) + (pz - self.jungle_npcs[i].z).powi(2)).sqrt();
                if self.jungle_npcs[i].wave_timer > 0.0 || dp < 3.4 {
                    self.jungle_npcs[i].speed = 0.0;
                    let desired = (px - self.jungle_npcs[i].x).atan2(pz - self.jungle_npcs[i].z);
                    let mut diff = desired - self.jungle_npcs[i].angle;
                    while diff > std::f32::consts::PI { diff -= TAU; } while diff < -std::f32::consts::PI { diff += TAU; }
                    self.jungle_npcs[i].angle += diff * (dt * 6.0).min(1.0); continue;
                }
                if self.jungle_npcs[i].pause_timer > 0.0 {
                    self.jungle_npcs[i].pause_timer -= dt; self.jungle_npcs[i].speed = 0.0;
                    if self.jungle_npcs[i].pause_timer <= 0.0 {
                        let (hx, hz) = JUNGLE_NPC_INIT_POS[i];
                        let a = self.rand_f32() * TAU; let r = 1.2 + self.rand_f32() * 3.2;
                        let mut tx = hx + a.cos() * r;
                        let tz = (hz + a.sin() * r).max(-14.5);
                        // Keep wandering masked villagers on their own dry bank (never inside the sunken river!)
                        let rx = jungle_river_x(tz);
                        if (tx - rx).abs() < 3.4 {
                            tx = if hx < rx { rx - 3.6 } else { rx + 3.6 };
                        }
                        self.jungle_npcs[i].target_x = tx; self.jungle_npcs[i].target_z = tz;
                    }
                } else {
                    let dx = self.jungle_npcs[i].target_x - self.jungle_npcs[i].x; let dz = self.jungle_npcs[i].target_z - self.jungle_npcs[i].z;
                    let dist = (dx * dx + dz * dz).sqrt();
                    if dist < 0.4 { self.jungle_npcs[i].speed = 0.0; self.jungle_npcs[i].pause_timer = 1.5 + self.rand_f32() * 2.2; }
                    else {
                        let spd = 2.0; self.jungle_npcs[i].x += (dx / dist) * spd * dt; self.jungle_npcs[i].z += (dz / dist) * spd * dt; self.jungle_npcs[i].speed = spd;
                        let desired = dx.atan2(dz); let mut diff = desired - self.jungle_npcs[i].angle;
                        while diff > std::f32::consts::PI { diff -= TAU; } while diff < -std::f32::consts::PI { diff += TAU; }
                        self.jungle_npcs[i].angle += diff * (dt * 7.0).min(1.0);
                    }
                }
            }
        } else {
            // Map 3: 4 Wandering Friendly Dinosaurs!
            for i in 0..DINO_NPC_COUNT {
                if self.dino_npcs[i].wave_timer > 0.0 { self.dino_npcs[i].wave_timer = (self.dino_npcs[i].wave_timer - dt).max(0.0); }
                let dp = ((px - self.dino_npcs[i].x).powi(2) + (pz - self.dino_npcs[i].z).powi(2)).sqrt();
                if self.dino_npcs[i].wave_timer > 0.0 || dp < 4.2 {
                    self.dino_npcs[i].speed = 0.0;
                    let desired = (px - self.dino_npcs[i].x).atan2(pz - self.dino_npcs[i].z);
                    let mut diff = desired - self.dino_npcs[i].angle;
                    while diff > std::f32::consts::PI { diff -= TAU; } while diff < -std::f32::consts::PI { diff += TAU; }
                    self.dino_npcs[i].angle += diff * (dt * 5.0).min(1.0); continue;
                }
                if self.dino_npcs[i].pause_timer > 0.0 {
                    self.dino_npcs[i].pause_timer -= dt; self.dino_npcs[i].speed = 0.0;
                    if self.dino_npcs[i].pause_timer <= 0.0 {
                        let (hx, hz) = DINO_NPC_INIT_POS[i];
                        let a = self.rand_f32() * TAU; let r = 1.8 + self.rand_f32() * 5.2;
                        self.dino_npcs[i].target_x = hx + a.cos() * r;
                        self.dino_npcs[i].target_z = (hz + a.sin() * r).max(-6.5);
                    }
                } else {
                    let dx = self.dino_npcs[i].target_x - self.dino_npcs[i].x;
                    let dz = self.dino_npcs[i].target_z - self.dino_npcs[i].z;
                    let dist = (dx * dx + dz * dz).sqrt();
                    if dist < 0.5 { self.dino_npcs[i].speed = 0.0; self.dino_npcs[i].pause_timer = 1.8 + self.rand_f32() * 2.5; }
                    else {
                        let spd = 1.85; self.dino_npcs[i].x += (dx / dist) * spd * dt; self.dino_npcs[i].z += (dz / dist) * spd * dt; self.dino_npcs[i].speed = spd;
                        let desired = dx.atan2(dz); let mut diff = desired - self.dino_npcs[i].angle;
                        while diff > std::f32::consts::PI { diff -= TAU; } while diff < -std::f32::consts::PI { diff += TAU; }
                        self.dino_npcs[i].angle += diff * (dt * 6.0).min(1.0);
                    }
                }
            }
        }
    }

    fn update_farm_animals(&mut self, dt: f32) {
        if self.current_map != MAP_FARM_ISLE { return; }
        for idx in 0..TOTAL_ANIMALS {
            if !self.animals[idx].active { continue; }
            if self.animals[idx].hop_timer > 0.0 { self.animals[idx].hop_timer = (self.animals[idx].hop_timer - dt).max(0.0); }
            let (cx, cz) = PASTURE_CENTERS[self.animals[idx].species as usize];
            if self.animals[idx].pause_timer > 0.0 {
                self.animals[idx].pause_timer -= dt;
                if self.animals[idx].pause_timer <= 0.0 {
                    let a = self.rand_f32() * TAU; let r = 0.6 + self.rand_f32() * 2.8;
                    self.animals[idx].target_x = cx + a.cos() * r; self.animals[idx].target_z = cz + a.sin() * r;
                }
            } else {
                let dx = self.animals[idx].target_x - self.animals[idx].x; let dz = self.animals[idx].target_z - self.animals[idx].z;
                let dist = (dx * dx + dz * dz).sqrt();
                if dist < 0.25 { self.animals[idx].pause_timer = 1.5 + self.rand_f32() * 2.5; }
                else {
                    let spd = if self.animals[idx].species == 2 { 1.65 } else { 1.25 };
                    self.animals[idx].x += (dx / dist) * spd * dt; self.animals[idx].z += (dz / dist) * spd * dt;
                    let desired = dx.atan2(dz); let mut diff = desired - self.animals[idx].angle;
                    while diff > std::f32::consts::PI { diff -= TAU; } while diff < -std::f32::consts::PI { diff += TAU; }
                    self.animals[idx].angle += diff * (dt * 6.0).min(1.0);
                }
            }
        }
    }

    fn cancel_fishing(&mut self) {
        if self.active_fish_idx >= 0 {
            let idx = self.active_fish_idx as usize;
            if self.fishes[idx].state == 1 || self.fishes[idx].state == 2 { self.fishes[idx].state = 0; }
            self.active_fish_idx = -1;
        }
        self.fish_state = FISH_IDLE; self.fish_timer = 0.0; self.fish_cast_timer = 0.0; self.fish_reel_timer = 0.0;
    }

    // ---- Volcano Mini-Game: Help Dinosaurs Prevent the Eruption! ----
    fn cool_volcano_action(&mut self, helper_id: u32) {
        if self.volcano_calm_timer > 0.0 || self.volcano_step >= VOLCANO_STEPS { return; }
        if helper_id == self.volcano_step {
            let done = self.volcano_step;
            self.volcano_step += 1;
            self.celebrate_timer = 1.1;
            // All 4 dinosaurs cheer happily!
            for i in 0..DINO_NPC_COUNT { self.dino_npcs[i].wave_timer = 1.8; }
            let new_step = self.volcano_step;
            self.push_event(EVT_VOLCANO_COOL, done, new_step);

            if self.volcano_step >= VOLCANO_STEPS {
                self.stars += 1;
                self.celebrate_timer = 2.6;
                self.volcano_calm_timer = 3.6;
                for i in 0..DINO_NPC_COUNT { self.dino_npcs[i].wave_timer = 3.0; }
                let stars = self.stars;
                self.push_event(EVT_QUEST_DONE, ZONE_VOLCANO, stars);
            }
        } else {
            self.push_event(EVT_VOLCANO_TRY, self.volcano_step, helper_id);
        }
    }

    // ---- Jungle Mini-Games ----
    fn pick_firewood(&mut self, log_idx: i32) {
        let idx = if log_idx >= 0 && (log_idx as usize) < LOG_COUNT && !self.logs[log_idx as usize].collected { log_idx as usize }
            else if self.nearest_log >= 0 && !self.logs[self.nearest_log as usize].collected { self.nearest_log as usize }
            else {
                let mut f = None;
                for i in 0..LOG_COUNT { if !self.logs[i].collected { f = Some(i); break; } }
                match f { Some(i) => i, None => return }
            };
        self.logs[idx].collected = true; self.logs[idx].respawn_timer = 7.0;
        self.wood_round_count += 1; self.celebrate_timer = 0.8; self.jungle_npcs[1].wave_timer = 1.4;
        let count = self.wood_round_count; self.push_event(EVT_WOOD_PICK, idx as u32, count);
        if self.wood_round_count >= 3 {
            self.stars += 1; self.celebrate_timer = 2.0; self.jungle_npcs[1].wave_timer = 2.2;
            let stars = self.stars; self.push_event(EVT_QUEST_DONE, ZONE_WOOD, stars); self.wood_round_count = 0;
        }
    }

    fn guess_bird(&mut self, bird_id: u32) {
        if bird_id == self.bird_target {
            self.bird_round_count += 1; self.celebrate_timer = 1.2; self.jungle_npcs[2].wave_timer = 1.6;
            let count = self.bird_round_count; let cur = self.bird_target;
            self.push_event(EVT_BIRD_OK, cur, count); self.bird_target = (self.bird_target + 1) % 4;
            if self.bird_round_count >= 3 {
                self.stars += 1; self.celebrate_timer = 2.2; self.jungle_npcs[2].wave_timer = 2.4;
                let stars = self.stars; self.push_event(EVT_QUEST_DONE, ZONE_BIRDS, stars); self.bird_round_count = 0;
            }
        } else { self.push_event(EVT_BIRD_TRY, self.bird_target, bird_id); }
    }

    fn build_tent_part(&mut self, part_id: u32) {
        if self.tent_complete_timer > 0.0 || self.tent_step >= TENT_STEPS { return; }
        if part_id == self.tent_step {
            let done = self.tent_step; self.tent_step += 1; self.celebrate_timer = 0.9; self.jungle_npcs[0].wave_timer = 1.5;
            let ns = self.tent_step; self.push_event(EVT_TENT_STEP, done, ns);
            if self.tent_step >= TENT_STEPS {
                self.stars += 1; self.celebrate_timer = 2.4; self.jungle_npcs[0].wave_timer = 2.6;
                self.tent_complete_timer = 3.5; let stars = self.stars; self.push_event(EVT_QUEST_DONE, ZONE_TENT, stars);
            }
        } else { self.push_event(EVT_TENT_TRY, self.tent_step, part_id); }
    }

    fn interact_plot(&mut self, idx: usize) {
        if idx >= PLOT_COUNT { return; }
        let plot = &mut self.plots[idx];
        match plot.state {
            PLOT_EMPTY => { plot.state = PLOT_SEEDED; plot.growth = 0.15; let c = plot.crop_type; self.push_event(EVT_PLANT, idx as u32, c); }
            PLOT_SEEDED => { plot.state = PLOT_WATERED; self.push_event(EVT_WATER, idx as u32, 0); }
            PLOT_READY => {
                let c = plot.crop_type; plot.state = PLOT_EMPTY; plot.growth = 0.0; plot.crop_type = (plot.crop_type + 1) % 3;
                self.farm_round_count += 1; self.farm_total += 1; self.celebrate_timer = 0.9; self.npcs[1].wave_timer = 1.4;
                let count = self.farm_round_count; self.push_event(EVT_HARVEST, c, count);
                if self.farm_round_count >= 3 {
                    self.stars += 1; self.celebrate_timer = 2.0; self.npcs[1].wave_timer = 2.2;
                    let stars = self.stars; self.push_event(EVT_QUEST_DONE, ZONE_FARM, stars); self.farm_round_count = 0;
                }
            }
            _ => {}
        }
    }

    fn fish_action(&mut self) {
        match self.fish_state {
            FISH_IDLE => {
                self.fish_state = FISH_WAITING; self.fish_cast_timer = 0.65; self.fish_timer = 0.5;
                self.active_fish_idx = -1; self.p_angle = (BOBBER_X - self.px).atan2(BOBBER_Z - self.pz);
                self.push_event(EVT_FISH_CAST, 0, 0);
            }
            FISH_BITE => {
                let mut color = 0u32;
                if self.active_fish_idx >= 0 {
                    let idx = self.active_fish_idx as usize; color = self.fishes[idx].color_id;
                    self.fishes[idx].state = 3; self.fishes[idx].respawn_timer = 2.5; self.active_fish_idx = -1;
                }
                self.last_caught_color = color; self.fish_state = FISH_CAUGHT; self.fish_reel_timer = 0.65; self.fish_timer = 1.6;
                self.fish_round_count += 1; self.fish_total += 1; self.celebrate_timer = 1.2; self.npcs[2].wave_timer = 1.5;
                let count = self.fish_round_count; self.push_event(EVT_FISH_CATCH, color, count);
                if self.fish_round_count >= 3 {
                    self.stars += 1; self.celebrate_timer = 2.2; self.npcs[2].wave_timer = 2.2;
                    let stars = self.stars; self.push_event(EVT_QUEST_DONE, ZONE_FISH, stars); self.fish_round_count = 0;
                }
            }
            FISH_WAITING => { if self.fish_cast_timer <= 0.0 { self.fish_timer = 0.0; } }
            _ => {}
        }
    }

    fn build_place(&mut self, shape_id: u32, color_id: u32) {
        if self.build_complete_timer > 0.0 || self.build_step >= BUILD_STEPS as u32 { return; }
        let (rs, rc) = BLUEPRINTS[self.blueprint_idx as usize][self.build_step as usize];
        if shape_id == rs && color_id == rc {
            self.build_step += 1; self.celebrate_timer = 0.8; self.npcs[3].wave_timer = 1.2;
            self.push_event(EVT_BUILD_PLACE, shape_id, color_id);
            if self.build_step >= BUILD_STEPS as u32 {
                self.stars += 1; self.build_total += 1; self.celebrate_timer = 2.4; self.npcs[3].wave_timer = 2.4;
                self.build_complete_timer = 3.2; let stars = self.stars; self.push_event(EVT_QUEST_DONE, ZONE_BUILD, stars);
            }
        } else { self.push_event(EVT_BUILD_WRONG, rs, rc); }
    }

    fn paint_add_color(&mut self, primary_id: u32) {
        if primary_id > 2 || self.paint_result_timer > 0.0 { return; }
        if self.paint_slot1 < 0 {
            self.paint_slot1 = primary_id as i32; self.paint_result = primary_id as i32; self.push_event(EVT_PAINT_POUR, primary_id, 0);
        } else if self.paint_slot2 < 0 {
            let c1 = self.paint_slot1 as u32; self.paint_slot2 = primary_id as i32;
            let mixed = mix_primaries(c1, primary_id); self.paint_result = mixed as i32;
            if mixed == self.paint_target + 3 {
                self.paint_match_ok = true; self.paint_result_timer = 2.1; self.paint_round_count += 1;
                self.celebrate_timer = 1.3; self.npcs[4].wave_timer = 1.8;
                let count = self.paint_round_count; self.push_event(EVT_PAINT_MIX_OK, mixed, count);
                if self.paint_round_count >= 3 {
                    self.stars += 1; self.celebrate_timer = 2.3; self.npcs[4].wave_timer = 2.4;
                    let stars = self.stars; self.push_event(EVT_QUEST_DONE, ZONE_PAINT, stars); self.paint_round_count = 0;
                }
            } else {
                self.paint_match_ok = false; self.paint_result_timer = 1.9;
                let target = self.paint_target; self.push_event(EVT_PAINT_MIX_TRY, mixed, target);
            }
        }
    }

    fn pet_animal_species(&mut self, species_id: usize) {
        if species_id >= SPECIES_COUNT { return; }
        let base = species_id * MAX_PER_SPECIES;
        for k in 0..MAX_PER_SPECIES { if self.animals[base + k].active { self.animals[base + k].hop_timer = 1.1; } }
        self.celebrate_timer = 0.6; self.push_event(EVT_ANIMAL_PET, species_id as u32, 0);
    }

    fn feed_animal_species(&mut self, species_id: usize) {
        if species_id >= SPECIES_COUNT { return; }
        let base = species_id * MAX_PER_SPECIES;
        for k in 0..MAX_PER_SPECIES {
            if self.animals[base + k].active {
                self.animals[base + k].hop_timer = 1.2;
                if !self.animals[base + k].fed { self.animals[base + k].fed = true; break; }
            }
        }
        if self.species_fed[species_id] < 2 { self.species_fed[species_id] += 1; }
        self.celebrate_timer = 0.7; let fed_now = self.species_fed[species_id];
        self.push_event(EVT_ANIMAL_FEED, species_id as u32, fed_now);
    }

    fn breed_animal_species(&mut self, species_id: usize) {
        if species_id >= SPECIES_COUNT || self.species_fed[species_id] < 2 { return; }
        let base = species_id * MAX_PER_SPECIES;
        let count = self.species_counts[species_id] as usize;
        if count < MAX_PER_SPECIES {
            let (cx, cz) = PASTURE_CENTERS[species_id];
            self.animals[base + count] = FarmAnimal {
                species: species_id as u32, active: true, is_baby: true, fed: false,
                x: cx, z: cz, angle: 0.0, target_x: cx + 1.0, target_z: cz + 1.0, pause_timer: 0.6, hop_timer: 2.2,
            };
            self.species_counts[species_id] += 1;
        }
        self.species_fed[species_id] = 0;
        for k in 0..MAX_PER_SPECIES { if self.animals[base + k].active { self.animals[base + k].fed = false; self.animals[base + k].hop_timer = 1.8; } }
        self.stars += 1; self.celebrate_timer = 2.0;
        let nc = self.species_counts[species_id]; let stars = self.stars;
        self.push_event(EVT_ANIMAL_BREED, species_id as u32, nc);
        self.push_event(EVT_QUEST_DONE, ZONE_PASTURE_COW + (species_id as u32), stars);
    }

    fn submit_count_answer(&mut self, guess: u32) {
        let s = self.count_species as usize;
        let actual = self.species_counts[s];
        if guess == actual {
            self.count_round += 1; self.celebrate_timer = 1.4;
            let base = s * MAX_PER_SPECIES;
            for k in 0..MAX_PER_SPECIES { if self.animals[base + k].active { self.animals[base + k].hop_timer = 1.6; } }
            self.push_event(EVT_COUNT_OK, self.count_species, actual);
            self.count_species = (self.count_species + 1) % (SPECIES_COUNT as u32);
            if self.count_round >= 3 {
                self.stars += 1; self.celebrate_timer = 2.2;
                let stars = self.stars; self.push_event(EVT_QUEST_DONE, ZONE_COUNTING, stars); self.count_round = 0;
            }
        } else { self.push_event(EVT_COUNT_TRY, self.count_species, guess); }
    }

    fn interact_npc(&mut self, npc_id: i32) {
        if self.current_map == MAP_SUNNY {
            let id = if npc_id >= 0 && (npc_id as usize) < NPC_COUNT { npc_id as usize } else if self.nearest_npc >= 0 { self.nearest_npc as usize } else { return };
            self.npcs[id].wave_timer = 2.2; self.celebrate_timer = 0.7;
            let phrase = self.npcs[id].talk_count % 3; self.npcs[id].talk_count += 1;
            self.push_event(EVT_NPC_HELLO, id as u32, phrase);
        } else if self.current_map == MAP_FARM_ISLE {
            let id = if npc_id >= 100 && ((npc_id - 100) as usize) < FARM_NPC_COUNT { (npc_id - 100) as usize } else if npc_id >= 0 && (npc_id as usize) < FARM_NPC_COUNT { npc_id as usize } else if self.nearest_farm_npc >= 0 { self.nearest_farm_npc as usize } else { return };
            self.farm_npcs[id].wave_timer = 2.2; self.celebrate_timer = 0.7;
            let phrase = self.farm_npcs[id].talk_count % 3; self.farm_npcs[id].talk_count += 1;
            self.push_event(EVT_NPC_HELLO, 100 + (id as u32), phrase);
        } else if self.current_map == MAP_JUNGLE {
            let id = if npc_id >= 200 && ((npc_id - 200) as usize) < JUNGLE_NPC_COUNT { (npc_id - 200) as usize } else if npc_id >= 0 && (npc_id as usize) < JUNGLE_NPC_COUNT { npc_id as usize } else if self.nearest_jungle_npc >= 0 { self.nearest_jungle_npc as usize } else { return };
            self.jungle_npcs[id].wave_timer = 2.2; self.celebrate_timer = 0.7;
            let phrase = self.jungle_npcs[id].talk_count % 3; self.jungle_npcs[id].talk_count += 1;
            self.push_event(EVT_NPC_HELLO, 200 + (id as u32), phrase);
        } else {
            let id = if npc_id >= 300 && ((npc_id - 300) as usize) < DINO_NPC_COUNT { (npc_id - 300) as usize } else if npc_id >= 0 && (npc_id as usize) < DINO_NPC_COUNT { npc_id as usize } else if self.nearest_dino >= 0 { self.nearest_dino as usize } else { return };
            self.dino_npcs[id].wave_timer = 2.2; self.celebrate_timer = 0.7;
            let phrase = self.dino_npcs[id].talk_count % 3; self.dino_npcs[id].talk_count += 1;
            self.push_event(EVT_NPC_HELLO, 300 + (id as u32), phrase);
        }
    }

    fn write_render_buf(&self) {
        unsafe {
            let b = &mut *(&raw mut RENDER_BUF);
            b[0] = self.px; b[1] = self.pz; b[2] = self.p_angle; b[3] = self.p_speed;
            b[4] = self.walk_phase; b[5] = self.celebrate_timer;
            b[6] = if self.has_target { 1.0 } else { 0.0 };
            b[7] = self.target_x; b[8] = self.target_z; b[9] = self.active_zone as f32;
            b[10] = self.stars as f32; b[11] = self.farm_round_count as f32;
            b[12] = self.fish_round_count as f32; b[13] = self.build_step as f32; b[14] = self.blueprint_idx as f32;
            b[15] = self.fish_state as f32; b[16] = self.fish_timer; b[17] = self.last_caught_color as f32;
            b[18] = self.nearest_plot as f32; b[19] = self.build_complete_timer;

            for i in 0..PLOT_COUNT { let base = 20 + i * 3; b[base] = self.plots[i].state as f32; b[base + 1] = self.plots[i].crop_type as f32; b[base + 2] = self.plots[i].growth; }
            for i in 0..FISH_COUNT { let base = 32 + i * 5; b[base] = self.fishes[i].x; b[base + 1] = self.fishes[i].z; b[base + 2] = self.fishes[i].angle; b[base + 3] = self.fishes[i].color_id as f32; b[base + 4] = self.fishes[i].state as f32; }

            let sc = (self.build_step as usize).min(BUILD_STEPS - 1);
            let (ns, nc) = BLUEPRINTS[self.blueprint_idx as usize][sc];
            b[57] = ns as f32; b[58] = nc as f32; b[59] = self.time;
            b[60] = self.fish_cast_timer; b[61] = self.fish_reel_timer; b[62] = self.nearest_npc as f32;
            for i in 0..NPC_COUNT {
                b[63 + i] = self.npcs[i].wave_timer;
                let pb = 71 + i * 3; b[pb] = self.npcs[i].x; b[pb + 1] = self.npcs[i].z; b[pb + 2] = self.npcs[i].angle;
                b[95 + i] = self.npcs[i].speed;
            }
            b[103] = self.paint_target as f32; b[104] = self.paint_slot1 as f32; b[105] = self.paint_slot2 as f32;
            b[106] = self.paint_result as f32; b[107] = self.paint_round_count as f32;
            b[108] = self.paint_result_timer; b[109] = if self.paint_match_ok { 1.0 } else { 0.0 };

            // Map 1: Farm [110..240]
            b[110] = self.current_map as f32; b[111] = self.boat_timer; b[112] = self.active_pasture as f32;
            b[113] = self.count_species as f32; b[114] = self.species_counts[self.count_species as usize] as f32; b[115] = self.count_round as f32;
            for s in 0..SPECIES_COUNT { b[116 + s] = self.species_counts[s] as f32; b[120 + s] = self.species_fed[s] as f32; }
            for i in 0..FARM_NPC_COUNT { let fb = 124 + i * 5; b[fb] = self.farm_npcs[i].x; b[fb + 1] = self.farm_npcs[i].z; b[fb + 2] = self.farm_npcs[i].angle; b[fb + 3] = self.farm_npcs[i].speed; b[fb + 4] = self.farm_npcs[i].wave_timer; }
            b[139] = self.nearest_farm_npc as f32;
            for idx in 0..TOTAL_ANIMALS {
                let ab = 140 + idx * 5; let a = &self.animals[idx];
                let flags = (if a.active { 1 } else { 0 }) + (if a.is_baby { 2 } else { 0 }) + (if a.fed { 4 } else { 0 });
                b[ab] = a.x; b[ab + 1] = a.z; b[ab + 2] = a.angle; b[ab + 3] = flags as f32; b[ab + 4] = a.hop_timer;
            }

            // Map 2: Jungle [240..283]
            for i in 0..JUNGLE_NPC_COUNT { let jb = 240 + i * 5; b[jb] = self.jungle_npcs[i].x; b[jb + 1] = self.jungle_npcs[i].z; b[jb + 2] = self.jungle_npcs[i].angle; b[jb + 3] = self.jungle_npcs[i].speed; b[jb + 4] = self.jungle_npcs[i].wave_timer; }
            b[260] = self.nearest_jungle_npc as f32;
            for i in 0..LOG_COUNT { let lb = 261 + i * 3; b[lb] = self.logs[i].x; b[lb + 1] = self.logs[i].z; b[lb + 2] = if self.logs[i].collected { 1.0 } else { 0.0 }; }
            b[276] = self.wood_round_count as f32; b[277] = self.nearest_log as f32;
            b[278] = self.bird_target as f32; b[279] = self.bird_round_count as f32;
            b[280] = self.tent_step as f32; b[281] = self.tent_complete_timer; b[282] = self.boat_target_map as f32;

            // Map 3: Dino Volcano Island [283..321]
            for i in 0..DINO_NPC_COUNT {
                let db = 283 + i * 5;
                b[db] = self.dino_npcs[i].x; b[db + 1] = self.dino_npcs[i].z;
                b[db + 2] = self.dino_npcs[i].angle; b[db + 3] = self.dino_npcs[i].speed; b[db + 4] = self.dino_npcs[i].wave_timer;
            }
            b[303] = self.nearest_dino as f32;
            for i in 0..SEA_DINO_COUNT {
                let sb = 304 + i * 5;
                b[sb] = self.sea_dinos[i].x; b[sb + 1] = self.sea_dinos[i].z;
                b[sb + 2] = self.sea_dinos[i].angle; b[sb + 3] = self.sea_dinos[i].orbit_angle; b[sb + 4] = self.sea_dinos[i].color_id as f32;
            }
            b[319] = self.volcano_step as f32;
            b[320] = self.volcano_calm_timer;
        }
    }

    fn flush_events_to_buf(&mut self) -> u32 {
        let count = self.event_count;
        unsafe {
            let eb = &mut *(&raw mut EVENT_BUF);
            for i in 0..count { eb[i * 3] = self.events[i].kind; eb[i * 3 + 1] = self.events[i].arg1; eb[i * 3 + 2] = self.events[i].arg2; }
        }
        self.event_count = 0;
        count as u32
    }
}

fn game_mut() -> &'static mut GameState {
    unsafe {
        let g_ptr = &raw mut GAME;
        if (*g_ptr).is_none() { *g_ptr = Some(GameState::new()); }
        (*g_ptr).as_mut().unwrap()
    }
}

// ============================================================================
// Exported C/WASM ABI
// ============================================================================

#[no_mangle] pub extern "C" fn init_game(saved_stars: u32) { let mut g = GameState::new(); g.stars = saved_stars; g.write_render_buf(); unsafe { *(&raw mut GAME) = Some(g); } }

#[no_mangle]
pub extern "C" fn tick(dt: f32) -> u32 {
    let clamped_dt = dt.clamp(0.0, 0.05);
    let g = game_mut();
    g.time += clamped_dt;
    g.update_boat(clamped_dt);
    g.update_player(clamped_dt);
    g.update_zones();
    g.update_farm(clamped_dt);
    g.update_fishing(clamped_dt);
    g.update_building(clamped_dt);
    g.update_paint(clamped_dt);
    g.update_jungle(clamped_dt);
    g.update_volcano(clamped_dt);
    g.update_npcs(clamped_dt);
    g.update_farm_animals(clamped_dt);
    g.write_render_buf();
    g.flush_events_to_buf()
}

#[no_mangle] pub extern "C" fn set_move_target(x: f32, z: f32) { let g = game_mut(); g.has_target = true; g.target_x = x; g.target_z = z; }
#[no_mangle] pub extern "C" fn set_joystick(x: f32, z: f32) { let g = game_mut(); g.joy_x = x; g.joy_z = z; }
#[no_mangle] pub extern "C" fn travel_by_boat(target_map: u32) { let g = game_mut(); g.start_boat_travel(target_map); g.write_render_buf(); }

#[no_mangle]
pub extern "C" fn walk_to_zone(zone_id: u32) {
    let g = game_mut();
    g.has_target = true;
    match zone_id {
        ZONE_FARM => { g.target_x = FARM_CENTER_X; g.target_z = FARM_CENTER_Z; }
        ZONE_FISH => { g.target_x = PIER_STAND_X; g.target_z = PIER_STAND_Z; }
        ZONE_BUILD => { g.target_x = BUILD_PAD_X - 3.0; g.target_z = BUILD_PAD_Z + 2.2; }
        ZONE_HOME => { g.target_x = HOME_CENTER_X + 1.8; g.target_z = HOME_CENTER_Z - 1.5; }
        ZONE_PAINT => { g.target_x = PAINT_CENTER_X; g.target_z = PAINT_CENTER_Z - 1.2; }
        ZONE_BOAT => { let (dx, dz, dir) = dock_info(g.current_map); g.target_x = dx - dir * 5.2; g.target_z = dz; }
        ZONE_PASTURE_COW => { g.target_x = PASTURE_STAND[0].0; g.target_z = PASTURE_STAND[0].1; }
        ZONE_PASTURE_SHEEP => { g.target_x = PASTURE_STAND[1].0; g.target_z = PASTURE_STAND[1].1; }
        ZONE_PASTURE_CHICKEN => { g.target_x = PASTURE_STAND[2].0; g.target_z = PASTURE_STAND[2].1; }
        ZONE_PASTURE_HORSE => { g.target_x = PASTURE_STAND[3].0; g.target_z = PASTURE_STAND[3].1; }
        ZONE_COUNTING => { g.target_x = COUNT_STAGE_X; g.target_z = COUNT_STAGE_Z; }
        ZONE_WOOD => { g.target_x = WOOD_CENTER_X; g.target_z = WOOD_CENTER_Z; }
        ZONE_BIRDS => { g.target_x = BIRDS_CENTER_X - 1.5; g.target_z = BIRDS_CENTER_Z + 1.8; }
        ZONE_TENT => { g.target_x = TENT_CENTER_X + 1.5; g.target_z = TENT_CENTER_Z - 1.2; }
        ZONE_VOLCANO => { g.target_x = VOLCANO_STAGE_X; g.target_z = VOLCANO_STAGE_Z; }
        _ => { g.target_x = 0.0; g.target_z = 2.0; }
    }
}

#[no_mangle] pub extern "C" fn farm_interact(plot_idx: i32) {
    let g = game_mut();
    let idx = if plot_idx >= 0 && (plot_idx as usize) < PLOT_COUNT { plot_idx as usize }
        else if g.nearest_plot >= 0 { g.nearest_plot as usize }
        else { let mut p = 0; for i in 0..PLOT_COUNT { if g.plots[i].state == PLOT_READY { p = i; break; } if g.plots[i].state == PLOT_SEEDED { p = i; } } p };
    g.interact_plot(idx); g.write_render_buf();
}
#[no_mangle] pub extern "C" fn fish_interact() { let g = game_mut(); g.fish_action(); g.write_render_buf(); }
#[no_mangle] pub extern "C" fn build_place(s: u32, c: u32) { let g = game_mut(); g.build_place(s, c); g.write_render_buf(); }
#[no_mangle] pub extern "C" fn paint_add(p: u32) { let g = game_mut(); g.paint_add_color(p); g.write_render_buf(); }
#[no_mangle] pub extern "C" fn animal_pet(s: u32) { let g = game_mut(); g.pet_animal_species(s as usize); g.write_render_buf(); }
#[no_mangle] pub extern "C" fn animal_feed(s: u32) { let g = game_mut(); g.feed_animal_species(s as usize); g.write_render_buf(); }
#[no_mangle] pub extern "C" fn animal_breed(s: u32) { let g = game_mut(); g.breed_animal_species(s as usize); g.write_render_buf(); }
#[no_mangle] pub extern "C" fn count_answer(n: u32) { let g = game_mut(); g.submit_count_answer(n); g.write_render_buf(); }
#[no_mangle] pub extern "C" fn jungle_pick_wood(i: i32) { let g = game_mut(); g.pick_firewood(i); g.write_render_buf(); }
#[no_mangle] pub extern "C" fn jungle_guess_bird(b: u32) { let g = game_mut(); g.guess_bird(b); g.write_render_buf(); }
#[no_mangle] pub extern "C" fn jungle_build_tent(p: u32) { let g = game_mut(); g.build_tent_part(p); g.write_render_buf(); }
#[no_mangle] pub extern "C" fn volcano_cool(h: u32) { let g = game_mut(); g.cool_volcano_action(h); g.write_render_buf(); }
#[no_mangle] pub extern "C" fn npc_interact(id: i32) { let g = game_mut(); g.interact_npc(id); g.write_render_buf(); }

#[no_mangle] pub extern "C" fn get_render_buf_ptr() -> *const f32 { (&raw const RENDER_BUF) as *const f32 }
#[no_mangle] pub extern "C" fn get_render_buf_len() -> usize { RENDER_BUF_LEN }
#[no_mangle] pub extern "C" fn get_event_buf_ptr() -> *const u32 { (&raw const EVENT_BUF) as *const u32 }
