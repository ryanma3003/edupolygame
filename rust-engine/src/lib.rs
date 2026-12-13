// Sunny Isle + Animal Farm Island + Jungle Island - Rust WebAssembly Game Engine
// Three full open-world islands connected by live 3D sailboat travel:
//   Map 0: Sunny Isle (Home, Crop Farm, Fishing, Building, Color Mixing + 8 NPCs)
//   Map 1: Animal Farm Island (Cow, Sheep, Chicken, Horse + Feeding, Breeding, Counting + 3 Farm NPCs)
//   Map 2: Jungle Island (Waterfall & River, 4 Masked Primordial Wanderers + Firewood, Birds, Tent)

use std::f32::consts::TAU;

// ============================================================================
// Constants & Enums
// ============================================================================

pub const MAP_SUNNY: u32 = 0;
pub const MAP_FARM_ISLE: u32 = 1;
pub const MAP_JUNGLE: u32 = 2;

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

pub const PLOT_COUNT: usize = 4;
pub const FISH_COUNT: usize = 5;
pub const BUILD_STEPS: usize = 4;
pub const BLUEPRINT_COUNT: usize = 3;
pub const NPC_COUNT: usize = 8;
pub const FARM_NPC_COUNT: usize = 3;
pub const JUNGLE_NPC_COUNT: usize = 4;
pub const LOG_COUNT: usize = 5;
pub const TENT_STEPS: u32 = 4;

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
pub const EVT_NPC_HELLO: u32 = 12;       // 0..7 Sunny, 100..102 Farm, 200..203 Jungle
pub const EVT_PAINT_POUR: u32 = 13;
pub const EVT_PAINT_MIX_OK: u32 = 14;
pub const EVT_PAINT_MIX_TRY: u32 = 15;
pub const EVT_BOAT_SAIL: u32 = 16;
pub const EVT_ANIMAL_PET: u32 = 17;
pub const EVT_ANIMAL_FEED: u32 = 18;
pub const EVT_ANIMAL_BREED: u32 = 19;
pub const EVT_COUNT_OK: u32 = 20;
pub const EVT_COUNT_TRY: u32 = 21;
pub const EVT_WOOD_PICK: u32 = 22;       // arg1 = log_idx, arg2 = round_count (1..3)
pub const EVT_BIRD_OK: u32 = 23;         // arg1 = bird_id (0..3), arg2 = round_count (1..3)
pub const EVT_BIRD_TRY: u32 = 24;        // arg1 = expected_bird_id, arg2 = guessed_id
pub const EVT_TENT_STEP: u32 = 25;       // arg1 = step_completed (0..3), arg2 = new_step (1..4)
pub const EVT_TENT_TRY: u32 = 26;        // arg1 = expected_step (0..3), arg2 = 0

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

// Jungle Island geometry (radius 27.5)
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

const LOG_INIT_POS: [(f32, f32); LOG_COUNT] = [
    (-15.5, -10.0),
    (-10.2, -10.8),
    (-15.2, -4.8),
    (-9.5, -5.2),
    (-12.5, -8.2),
];

const JUNGLE_NPC_INIT_POS: [(f32, f32); JUNGLE_NPC_COUNT] = [
    (-6.5, 8.5),   // 0: Chief Tiki (near tent)
    (-8.0, -5.0),  // 1: Koko (near firewood)
    (8.5, -4.5),   // 2: Maya (near birds)
    (6.0, 9.5),    // 3: Bongo (near river bridge)
];

const PASTURE_CENTERS: [(f32, f32); SPECIES_COUNT] = [
    (-13.5, -10.0),
    (13.5, -10.0),
    (-13.5, 10.5),
    (13.5, 10.5),
];

const PASTURE_STAND: [(f32, f32); SPECIES_COUNT] = [
    (-9.2, -6.5),
    (9.2, -6.5),
    (-9.2, 7.2),
    (9.2, 7.2),
];

const PLOT_POS: [(f32, f32); PLOT_COUNT] = [
    (-16.4, -12.2),
    (-12.6, -12.2),
    (-16.4, -8.8),
    (-12.6, -8.8),
];

const NPC_INIT_POS: [(f32, f32, bool); NPC_COUNT] = [
    (-13.2, 12.6, false),
    (-18.2, -7.2, false),
    (20.6, 10.2, false),
    (10.6, -13.0, false),
    (5.2, 19.6, false),
    (3.5, 3.5, true),
    (-6.0, 5.5, true),
    (7.5, -2.5, true),
];

const FARM_NPC_INIT_POS: [(f32, f32); FARM_NPC_COUNT] = [
    (-2.8, -5.5),
    (4.5, 3.5),
    (-4.5, 5.5),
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
struct Plot {
    state: u32,
    crop_type: u32,
    growth: f32,
}

#[derive(Clone, Copy)]
struct Fish {
    x: f32,
    z: f32,
    angle: f32,
    orbit_angle: f32,
    orbit_radius: f32,
    speed: f32,
    color_id: u32,
    state: u32,
    respawn_timer: f32,
}

#[derive(Clone, Copy)]
struct Npc {
    x: f32,
    z: f32,
    angle: f32,
    speed: f32,
    wanders: bool,
    target_x: f32,
    target_z: f32,
    pause_timer: f32,
    wave_timer: f32,
    talk_count: u32,
}

#[derive(Clone, Copy)]
struct FarmAnimal {
    species: u32,
    active: bool,
    is_baby: bool,
    fed: bool,
    x: f32,
    z: f32,
    angle: f32,
    target_x: f32,
    target_z: f32,
    pause_timer: f32,
    hop_timer: f32,
}

#[derive(Clone, Copy)]
struct FirewoodLog {
    x: f32,
    z: f32,
    collected: bool,
    respawn_timer: f32,
}

#[derive(Clone, Copy)]
struct EventItem {
    kind: u32,
    arg1: u32,
    arg2: u32,
}

struct GameState {
    time: f32,
    rng_state: u32,

    // Active map & 3D boat travel
    current_map: u32,
    boat_timer: f32,
    pending_map: i32,
    boat_target_map: u32,

    // Player physics
    px: f32,
    pz: f32,
    p_angle: f32,
    p_speed: f32,
    walk_phase: f32,
    celebrate_timer: f32,

    // Movement input
    has_target: bool,
    target_x: f32,
    target_z: f32,
    joy_x: f32,
    joy_z: f32,

    // Active zone & nearest interactables
    active_zone: u32,
    nearest_plot: i32,
    nearest_npc: i32,
    nearest_farm_npc: i32,
    nearest_jungle_npc: i32,
    active_pasture: i32,
    nearest_log: i32,

    // Map 0: Sunny Isle
    plots: [Plot; PLOT_COUNT],
    farm_round_count: u32,
    farm_total: u32,

    fish_state: u32,
    fish_timer: f32,
    fish_cast_timer: f32,
    fish_reel_timer: f32,
    active_fish_idx: i32,
    last_caught_color: u32,
    fish_round_count: u32,
    fish_total: u32,
    fishes: [Fish; FISH_COUNT],

    blueprint_idx: u32,
    build_step: u32,
    build_complete_timer: f32,
    build_total: u32,

    paint_target: u32,
    paint_slot1: i32,
    paint_slot2: i32,
    paint_result: i32,
    paint_round_count: u32,
    paint_result_timer: f32,
    paint_match_ok: bool,

    npcs: [Npc; NPC_COUNT],

    // Map 1: Animal Farm Island
    farm_npcs: [Npc; FARM_NPC_COUNT],
    animals: [FarmAnimal; TOTAL_ANIMALS],
    species_counts: [u32; SPECIES_COUNT],
    species_fed: [u32; SPECIES_COUNT],
    count_species: u32,
    count_round: u32,

    // Map 2: Jungle Island
    jungle_npcs: [Npc; JUNGLE_NPC_COUNT],
    logs: [FirewoodLog; LOG_COUNT],
    wood_round_count: u32,
    bird_target: u32,       // 0=Parrot, 1=Toucan, 2=Owl, 3=Flamingo
    bird_round_count: u32,
    tent_step: u32,         // 0..4
    tent_complete_timer: f32,

    // Global rewards
    stars: u32,

    // Event queue
    events: [EventItem; MAX_EVENTS],
    event_count: usize,
}

const RENDER_BUF_LEN: usize = 320;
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
    match (lo, hi) {
        (0, 1) => 3,
        (1, 2) => 4,
        (0, 2) => 5,
        _ => 3,
    }
}

fn dock_info(map_id: u32) -> (f32, f32, f32) {
    // Returns (dock_boat_x, dock_z, out_dir_sign: -1=West, +1=East)
    match map_id {
        MAP_SUNNY => (-28.9, -1.0, -1.0),
        MAP_FARM_ISLE => (28.1, 1.0, 1.0),
        _ => (-28.4, 2.0, -1.0), // MAP_JUNGLE: West dock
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
                x: POND_CENTER_X + oa.cos() * rad,
                z: POND_CENTER_Z + oa.sin() * rad,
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
            npcs[i] = Npc {
                x, z, angle: 0.0, speed: 0.0, wanders, target_x: x, target_z: z,
                pause_timer: 1.0 + (i as f32) * 0.6, wave_timer: 0.0, talk_count: 0,
            };
        }

        let mut farm_npcs = [Npc {
            x: 0.0, z: 0.0, angle: 0.0, speed: 0.0, wanders: true,
            target_x: 0.0, target_z: 0.0, pause_timer: 1.2, wave_timer: 0.0, talk_count: 0,
        }; FARM_NPC_COUNT];
        for i in 0..FARM_NPC_COUNT {
            let (x, z) = FARM_NPC_INIT_POS[i];
            farm_npcs[i] = Npc {
                x, z, angle: 0.0, speed: 0.0, wanders: true, target_x: x, target_z: z,
                pause_timer: 1.0 + (i as f32) * 0.8, wave_timer: 0.0, talk_count: 0,
            };
        }

        let mut jungle_npcs = [Npc {
            x: 0.0, z: 0.0, angle: 0.0, speed: 0.0, wanders: true,
            target_x: 0.0, target_z: 0.0, pause_timer: 1.0, wave_timer: 0.0, talk_count: 0,
        }; JUNGLE_NPC_COUNT];
        for i in 0..JUNGLE_NPC_COUNT {
            let (x, z) = JUNGLE_NPC_INIT_POS[i];
            jungle_npcs[i] = Npc {
                x, z, angle: 0.0, speed: 0.0, wanders: true, target_x: x, target_z: z,
                pause_timer: 0.8 + (i as f32) * 0.7, wave_timer: 0.0, talk_count: 0,
            };
        }

        let mut logs = [FirewoodLog { x: 0.0, z: 0.0, collected: false, respawn_timer: 0.0 }; LOG_COUNT];
        for i in 0..LOG_COUNT {
            logs[i].x = LOG_INIT_POS[i].0;
            logs[i].z = LOG_INIT_POS[i].1;
        }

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
            time: 0.0,
            rng_state: 0x51A9_2026,
            current_map: MAP_SUNNY,
            boat_timer: 0.0,
            pending_map: -1,
            boat_target_map: MAP_SUNNY,
            px: 0.0,
            pz: 2.0,
            p_angle: 0.0,
            p_speed: 0.0,
            walk_phase: 0.0,
            celebrate_timer: 0.0,
            has_target: false,
            target_x: 0.0,
            target_z: 2.0,
            joy_x: 0.0,
            joy_z: 0.0,
            active_zone: ZONE_NONE,
            nearest_plot: -1,
            nearest_npc: -1,
            nearest_farm_npc: -1,
            nearest_jungle_npc: -1,
            active_pasture: -1,
            nearest_log: -1,
            plots,
            farm_round_count: 0,
            farm_total: 0,
            fish_state: FISH_IDLE,
            fish_timer: 0.0,
            fish_cast_timer: 0.0,
            fish_reel_timer: 0.0,
            active_fish_idx: -1,
            last_caught_color: 0,
            fish_round_count: 0,
            fish_total: 0,
            fishes,
            blueprint_idx: 0,
            build_step: 0,
            build_complete_timer: 0.0,
            build_total: 0,
            paint_target: 0,
            paint_slot1: -1,
            paint_slot2: -1,
            paint_result: -1,
            paint_round_count: 0,
            paint_result_timer: 0.0,
            paint_match_ok: false,
            npcs,
            farm_npcs,
            animals,
            species_counts: [2, 3, 3, 2],
            species_fed: [0, 0, 0, 0],
            count_species: 0,
            count_round: 0,
            jungle_npcs,
            logs,
            wood_round_count: 0,
            bird_target: 0,
            bird_round_count: 0,
            tent_step: 0,
            tent_complete_timer: 0.0,
            stars: 0,
            events: [EventItem { kind: EVT_NONE, arg1: 0, arg2: 0 }; MAX_EVENTS],
            event_count: 0,
        }
    }

    fn next_rand(&mut self) -> u32 {
        let mut x = self.rng_state;
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        self.rng_state = x;
        x
    }

    fn rand_f32(&mut self) -> f32 {
        (self.next_rand() % 10000) as f32 / 10000.0
    }

    fn push_event(&mut self, kind: u32, arg1: u32, arg2: u32) {
        if self.event_count < MAX_EVENTS {
            self.events[self.event_count] = EventItem { kind, arg1, arg2 };
            self.event_count += 1;
        }
    }

    fn start_boat_travel(&mut self, target_map: u32) {
        if self.boat_timer > 0.0 || target_map == self.current_map || target_map > MAP_JUNGLE {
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
                    // Sailing OUT from departure dock
                    let t = (2.4 - self.boat_timer) / 1.2;
                    let ease = t * t * (3.0 - 2.0 * t);
                    self.px = dx + dir * (ease * 18.0);
                    self.pz = dz;
                    self.p_angle = if dir < 0.0 { -1.57 } else { 1.57 };
                } else {
                    // Sailing IN to arrival dock
                    let t = (1.2 - self.boat_timer) / 1.2;
                    let ease = 1.0 - (1.0 - t) * (1.0 - t);
                    self.px = dx + dir * ((1.0 - ease) * 18.0);
                    self.pz = dz;
                    self.p_angle = if dir < 0.0 { 1.57 } else { -1.57 };
                }
            } else {
                // Hop ashore cleanly onto the dock!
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
                if dist > ISLAND_RADIUS {
                    let scale = ISLAND_RADIUS / dist;
                    self.px *= scale;
                    self.pz *= scale;
                }
            }

            for &(ox, oz, rad) in &[
                (BUILD_PAD_X, BUILD_PAD_Z, 2.4f32),
                (HOUSE_BODY_X, HOUSE_BODY_Z, 3.1f32),
                (PAINT_BOWL_X, PAINT_BOWL_Z, 2.2f32),
            ] {
                let dx = self.px - ox;
                let dz = self.pz - oz;
                let d = (dx * dx + dz * dz).sqrt();
                if d < rad && d > 0.001 {
                    self.px = ox + dx * (rad / d);
                    self.pz = oz + dz * (rad / d);
                }
            }
        } else if self.current_map == MAP_FARM_ISLE {
            let on_boat_dock = self.px > 20.5 && self.px < 27.0 && self.pz.abs() < 3.2;
            if !on_boat_dock {
                let dist = (self.px * self.px + self.pz * self.pz).sqrt();
                if dist > FARM_ISLE_RADIUS {
                    let scale = FARM_ISLE_RADIUS / dist;
                    self.px *= scale;
                    self.pz *= scale;
                }
            }
            let bdx = self.px - BARN_X;
            let bdz = self.pz - BARN_Z;
            let bdist = (bdx * bdx + bdz * bdz).sqrt();
            if bdist < 4.5 && bdist > 0.001 {
                self.px = BARN_X + bdx * (4.5 / bdist);
                self.pz = BARN_Z + bdz * (4.5 / bdist);
            }
        } else {
            // Map 2: Jungle Island
            let on_boat_dock = self.px < -20.5 && self.px > -27.2 && (self.pz - 2.0).abs() < 3.2;
            if !on_boat_dock {
                let dist = (self.px * self.px + self.pz * self.pz).sqrt();
                if dist > JUNGLE_RADIUS {
                    let scale = JUNGLE_RADIUS / dist;
                    self.px *= scale;
                    self.pz *= scale;
                }
            }
            // Keepout around Waterfall cliff (0, -20.0) and Tent pad center
            for &(ox, oz, rad) in &[
                (0.0f32, -20.0f32, 5.2f32),
                (TENT_PAD_X, TENT_PAD_Z, 2.3f32),
            ] {
                let dx = self.px - ox;
                let dz = self.pz - oz;
                let d = (dx * dx + dz * dz).sqrt();
                if d < rad && d > 0.001 {
                    self.px = ox + dx * (rad / d);
                    self.pz = oz + dz * (rad / d);
                }
            }
        }
    }

    fn update_player(&mut self, dt: f32) {
        if self.boat_timer > 0.0 {
            self.p_speed = 0.0;
            return;
        }
        let max_speed = 8.0;
        let mut vx = 0.0f32;
        let mut vz = 0.0f32;

        let joy_mag = (self.joy_x * self.joy_x + self.joy_z * self.joy_z).sqrt();
        if joy_mag > 0.08 {
            self.has_target = false;
            let clamped = joy_mag.min(1.0);
            vx = (self.joy_x / joy_mag) * max_speed * clamped;
            vz = (self.joy_z / joy_mag) * max_speed * clamped;
        } else if self.has_target {
            let dx = self.target_x - self.px;
            let dz = self.target_z - self.pz;
            let dist = (dx * dx + dz * dz).sqrt();
            if dist < 0.3 {
                self.has_target = false;
            } else {
                let speed = if dist < 1.5 { max_speed * (dist / 1.5).max(0.35) } else { max_speed };
                vx = (dx / dist) * speed;
                vz = (dz / dist) * speed;
            }
        }

        self.px += vx * dt;
        self.pz += vz * dt;
        self.clamp_to_island();

        let speed = (vx * vx + vz * vz).sqrt();
        self.p_speed = speed;

        if speed > 0.15 {
            let desired_angle = vx.atan2(vz);
            let mut diff = desired_angle - self.p_angle;
            while diff > std::f32::consts::PI { diff -= TAU; }
            while diff < -std::f32::consts::PI { diff += TAU; }
            self.p_angle += diff * (dt * 12.0).min(1.0);
            self.walk_phase += dt * speed * 1.95;
        } else if self.current_map == MAP_SUNNY && self.active_zone == ZONE_FISH && self.fish_state != FISH_IDLE {
            let desired_angle = (BOBBER_X - self.px).atan2(BOBBER_Z - self.pz);
            let mut diff = desired_angle - self.p_angle;
            while diff > std::f32::consts::PI { diff -= TAU; }
            while diff < -std::f32::consts::PI { diff += TAU; }
            self.p_angle += diff * (dt * 10.0).min(1.0);
        }

        if self.celebrate_timer > 0.0 {
            self.celebrate_timer = (self.celebrate_timer - dt).max(0.0);
        }
    }

    fn update_zones(&mut self) {
        let prev_zone = self.active_zone;
        let mut new_zone = ZONE_NONE;

        self.nearest_plot = -1;
        self.nearest_npc = -1;
        self.nearest_farm_npc = -1;
        self.nearest_jungle_npc = -1;
        self.active_pasture = -1;
        self.nearest_log = -1;

        if self.current_map == MAP_SUNNY {
            let dist_farm = ((self.px - FARM_CENTER_X).powi(2) + (self.pz - FARM_CENTER_Z).powi(2)).sqrt();
            let dist_fish = ((self.px - PIER_STAND_X).powi(2) + (self.pz - PIER_STAND_Z).powi(2)).sqrt();
            let dist_build = ((self.px - BUILD_PAD_X).powi(2) + (self.pz - BUILD_PAD_Z).powi(2)).sqrt();
            let dist_home = ((self.px - HOME_CENTER_X).powi(2) + (self.pz - HOME_CENTER_Z).powi(2)).sqrt();
            let dist_paint = ((self.px - PAINT_CENTER_X).powi(2) + (self.pz - PAINT_CENTER_Z).powi(2)).sqrt();
            let dist_boat = ((self.px - SUNNY_BOAT_X).powi(2) + (self.pz - SUNNY_BOAT_Z).powi(2)).sqrt();

            if dist_farm < 5.5 { new_zone = ZONE_FARM; }
            else if dist_fish < 5.0 { new_zone = ZONE_FISH; }
            else if dist_build < 5.2 { new_zone = ZONE_BUILD; }
            else if dist_home < 5.0 { new_zone = ZONE_HOME; }
            else if dist_paint < 5.2 { new_zone = ZONE_PAINT; }
            else if dist_boat < 4.8 { new_zone = ZONE_BOAT; }

            if prev_zone == ZONE_FISH && new_zone != ZONE_FISH && self.fish_state != FISH_IDLE {
                self.cancel_fishing();
            }

            let mut best_d2 = 3.6 * 3.6;
            for i in 0..PLOT_COUNT {
                let d2 = (self.px - PLOT_POS[i].0).powi(2) + (self.pz - PLOT_POS[i].1).powi(2);
                if d2 < best_d2 { best_d2 = d2; self.nearest_plot = i as i32; }
            }
            let mut best_nd2 = 4.6 * 4.6;
            for i in 0..NPC_COUNT {
                let d2 = (self.px - self.npcs[i].x).powi(2) + (self.pz - self.npcs[i].z).powi(2);
                if d2 < best_nd2 { best_nd2 = d2; self.nearest_npc = i as i32; }
            }
        } else if self.current_map == MAP_FARM_ISLE {
            let dist_boat = ((self.px - FARM_BOAT_X).powi(2) + (self.pz - FARM_BOAT_Z).powi(2)).sqrt();
            let dist_count = ((self.px - COUNT_STAGE_X).powi(2) + (self.pz - COUNT_STAGE_Z).powi(2)).sqrt();

            for s in 0..SPECIES_COUNT {
                let (cx, cz) = PASTURE_CENTERS[s];
                let d = ((self.px - cx).powi(2) + (self.pz - cz).powi(2)).sqrt();
                if d < 7.2 {
                    self.active_pasture = s as i32;
                    break;
                }
            }
            if self.active_pasture >= 0 { new_zone = ZONE_PASTURE_COW + (self.active_pasture as u32); }
            else if dist_count < 4.8 { new_zone = ZONE_COUNTING; }
            else if dist_boat < 4.8 { new_zone = ZONE_BOAT; }

            let mut best_fd2 = 4.6 * 4.6;
            for i in 0..FARM_NPC_COUNT {
                let d2 = (self.px - self.farm_npcs[i].x).powi(2) + (self.pz - self.farm_npcs[i].z).powi(2);
                if d2 < best_fd2 { best_fd2 = d2; self.nearest_farm_npc = i as i32; }
            }
        } else {
            // Map 2: Jungle Island Zones
            let dist_wood = ((self.px - WOOD_CENTER_X).powi(2) + (self.pz - WOOD_CENTER_Z).powi(2)).sqrt();
            let dist_birds = ((self.px - BIRDS_CENTER_X).powi(2) + (self.pz - BIRDS_CENTER_Z).powi(2)).sqrt();
            let dist_tent = ((self.px - TENT_CENTER_X).powi(2) + (self.pz - TENT_CENTER_Z).powi(2)).sqrt();
            let dist_boat = ((self.px - JUNGLE_BOAT_X).powi(2) + (self.pz - JUNGLE_BOAT_Z).powi(2)).sqrt();

            if dist_wood < 6.4 { new_zone = ZONE_WOOD; }
            else if dist_birds < 5.6 { new_zone = ZONE_BIRDS; }
            else if dist_tent < 5.6 { new_zone = ZONE_TENT; }
            else if dist_boat < 4.8 { new_zone = ZONE_BOAT; }

            let mut best_ld2 = 4.2 * 4.2;
            for i in 0..LOG_COUNT {
                if self.logs[i].collected { continue; }
                let d2 = (self.px - self.logs[i].x).powi(2) + (self.pz - self.logs[i].z).powi(2);
                if d2 < best_ld2 { best_ld2 = d2; self.nearest_log = i as i32; }
            }

            let mut best_jd2 = 4.6 * 4.6;
            for i in 0..JUNGLE_NPC_COUNT {
                let d2 = (self.px - self.jungle_npcs[i].x).powi(2) + (self.pz - self.jungle_npcs[i].z).powi(2);
                if d2 < best_jd2 { best_jd2 = d2; self.nearest_jungle_npc = i as i32; }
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
                    self.plots[i].growth = 1.0;
                    self.plots[i].state = PLOT_READY;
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
                    let wobble = (time * 1.4 + i as f32).sin() * 0.35;
                    let r = f.orbit_radius + wobble;
                    let nx = POND_CENTER_X + f.orbit_angle.cos() * r;
                    let nz = POND_CENTER_Z + f.orbit_angle.sin() * r;
                    let dx = nx - f.x;
                    let dz = nz - f.z;
                    if dx * dx + dz * dz > 0.00001 { f.angle = dx.atan2(dz); }
                    f.x = nx;
                    f.z = nz;
                }
                1 => {
                    let dx = BOBBER_X - f.x;
                    let dz = BOBBER_Z - f.z;
                    let dist = (dx * dx + dz * dz).sqrt();
                    if dist < 0.35 {
                        f.state = 2;
                        bite_evt = Some((f.color_id, i as u32));
                    } else {
                        let step = (2.3 * dt).min(dist);
                        f.x += (dx / dist) * step;
                        f.z += (dz / dist) * step;
                        f.angle = dx.atan2(dz);
                    }
                }
                2 => {
                    f.x = BOBBER_X + (time * 14.0).sin() * 0.12;
                    f.z = BOBBER_Z + (time * 14.0).cos() * 0.12;
                    f.angle = (time * 8.0).sin() * 0.6;
                }
                3 => {
                    f.respawn_timer -= dt;
                    if f.respawn_timer <= 0.0 { f.state = 0; }
                }
                _ => {}
            }
        }
        if let Some((color_id, fish_idx)) = bite_evt {
            self.fish_state = FISH_BITE;
            self.fish_timer = 6.5;
            self.push_event(EVT_FISH_BITE, color_id, fish_idx);
        }

        match self.fish_state {
            FISH_WAITING => {
                if self.fish_cast_timer <= 0.0 {
                    self.fish_timer -= dt;
                    if self.fish_timer <= 0.0 && self.active_fish_idx < 0 {
                        let start = (self.next_rand() as usize) % FISH_COUNT;
                        for offset in 0..FISH_COUNT {
                            let idx = (start + offset) % FISH_COUNT;
                            if self.fishes[idx].state == 0 {
                                self.fishes[idx].state = 1;
                                self.active_fish_idx = idx as i32;
                                break;
                            }
                        }
                    }
                }
            }
            FISH_BITE => {
                self.fish_timer -= dt;
                if self.fish_timer <= 0.0 {
                    if self.active_fish_idx >= 0 {
                        self.fishes[self.active_fish_idx as usize].state = 0;
                        self.active_fish_idx = -1;
                    }
                    self.fish_state = FISH_WAITING;
                    self.fish_timer = 1.0;
                }
            }
            FISH_CAUGHT => {
                self.fish_timer -= dt;
                if self.fish_timer <= 0.0 { self.fish_state = FISH_IDLE; }
            }
            _ => {}
        }
    }

    fn update_building(&mut self, dt: f32) {
        if self.build_complete_timer > 0.0 {
            self.build_complete_timer -= dt;
            if self.build_complete_timer <= 0.0 {
                self.blueprint_idx = (self.blueprint_idx + 1) % (BLUEPRINT_COUNT as u32);
                self.build_step = 0;
            }
        }
    }

    fn update_paint(&mut self, dt: f32) {
        if self.paint_result_timer > 0.0 {
            self.paint_result_timer -= dt;
            if self.paint_result_timer <= 0.0 {
                let was_ok = self.paint_match_ok;
                self.paint_slot1 = -1;
                self.paint_slot2 = -1;
                self.paint_result = -1;
                self.paint_match_ok = false;
                if was_ok { self.paint_target = (self.paint_target + 1) % 3; }
            }
        }
    }

    fn update_jungle(&mut self, dt: f32) {
        for i in 0..LOG_COUNT {
            if self.logs[i].collected {
                self.logs[i].respawn_timer -= dt;
                if self.logs[i].respawn_timer <= 0.0 {
                    self.logs[i].collected = false;
                }
            }
        }
        if self.tent_complete_timer > 0.0 {
            self.tent_complete_timer -= dt;
            if self.tent_complete_timer <= 0.0 {
                self.tent_step = 0;
            }
        }
    }

    fn update_npcs(&mut self, dt: f32) {
        let px = self.px;
        let pz = self.pz;

        if self.current_map == MAP_SUNNY {
            for i in 0..NPC_COUNT {
                if self.npcs[i].wave_timer > 0.0 {
                    self.npcs[i].wave_timer = (self.npcs[i].wave_timer - dt).max(0.0);
                }
                if !self.npcs[i].wanders {
                    let desired = (px - self.npcs[i].x).atan2(pz - self.npcs[i].z);
                    let mut diff = desired - self.npcs[i].angle;
                    while diff > std::f32::consts::PI { diff -= TAU; }
                    while diff < -std::f32::consts::PI { diff += TAU; }
                    self.npcs[i].angle += diff * (dt * 4.5).min(1.0);
                    self.npcs[i].speed = 0.0;
                    continue;
                }
                let dist_player = ((px - self.npcs[i].x).powi(2) + (pz - self.npcs[i].z).powi(2)).sqrt();
                if self.npcs[i].wave_timer > 0.0 || dist_player < 3.4 {
                    self.npcs[i].speed = 0.0;
                    let desired = (px - self.npcs[i].x).atan2(pz - self.npcs[i].z);
                    let mut diff = desired - self.npcs[i].angle;
                    while diff > std::f32::consts::PI { diff -= TAU; }
                    while diff < -std::f32::consts::PI { diff += TAU; }
                    self.npcs[i].angle += diff * (dt * 6.0).min(1.0);
                    continue;
                }
                if self.npcs[i].pause_timer > 0.0 {
                    self.npcs[i].pause_timer -= dt;
                    self.npcs[i].speed = 0.0;
                    if self.npcs[i].pause_timer <= 0.0 {
                        let ang = self.rand_f32() * TAU;
                        let rad = 3.5 + self.rand_f32() * 9.5;
                        self.npcs[i].target_x = ang.cos() * rad;
                        self.npcs[i].target_z = ang.sin() * rad;
                    }
                } else {
                    let dx = self.npcs[i].target_x - self.npcs[i].x;
                    let dz = self.npcs[i].target_z - self.npcs[i].z;
                    let dist = (dx * dx + dz * dz).sqrt();
                    if dist < 0.4 {
                        self.npcs[i].speed = 0.0;
                        self.npcs[i].pause_timer = 1.8 + self.rand_f32() * 2.4;
                    } else {
                        let spd = 2.15;
                        self.npcs[i].x += (dx / dist) * spd * dt;
                        self.npcs[i].z += (dz / dist) * spd * dt;
                        self.npcs[i].speed = spd;
                        let desired = dx.atan2(dz);
                        let mut diff = desired - self.npcs[i].angle;
                        while diff > std::f32::consts::PI { diff -= TAU; }
                        while diff < -std::f32::consts::PI { diff += TAU; }
                        self.npcs[i].angle += diff * (dt * 7.0).min(1.0);
                    }
                }
            }
        } else if self.current_map == MAP_FARM_ISLE {
            for i in 0..FARM_NPC_COUNT {
                if self.farm_npcs[i].wave_timer > 0.0 {
                    self.farm_npcs[i].wave_timer = (self.farm_npcs[i].wave_timer - dt).max(0.0);
                }
                let dist_player = ((px - self.farm_npcs[i].x).powi(2) + (pz - self.farm_npcs[i].z).powi(2)).sqrt();
                if self.farm_npcs[i].wave_timer > 0.0 || dist_player < 3.4 {
                    self.farm_npcs[i].speed = 0.0;
                    let desired = (px - self.farm_npcs[i].x).atan2(pz - self.farm_npcs[i].z);
                    let mut diff = desired - self.farm_npcs[i].angle;
                    while diff > std::f32::consts::PI { diff -= TAU; }
                    while diff < -std::f32::consts::PI { diff += TAU; }
                    self.farm_npcs[i].angle += diff * (dt * 6.0).min(1.0);
                    continue;
                }
                if self.farm_npcs[i].pause_timer > 0.0 {
                    self.farm_npcs[i].pause_timer -= dt;
                    self.farm_npcs[i].speed = 0.0;
                    if self.farm_npcs[i].pause_timer <= 0.0 {
                        self.farm_npcs[i].target_x = (self.rand_f32() - 0.5) * 14.0;
                        self.farm_npcs[i].target_z = (self.rand_f32() - 0.5) * 14.0;
                    }
                } else {
                    let dx = self.farm_npcs[i].target_x - self.farm_npcs[i].x;
                    let dz = self.farm_npcs[i].target_z - self.farm_npcs[i].z;
                    let dist = (dx * dx + dz * dz).sqrt();
                    if dist < 0.4 {
                        self.farm_npcs[i].speed = 0.0;
                        self.farm_npcs[i].pause_timer = 1.6 + self.rand_f32() * 2.2;
                    } else {
                        let spd = 2.05;
                        self.farm_npcs[i].x += (dx / dist) * spd * dt;
                        self.farm_npcs[i].z += (dz / dist) * spd * dt;
                        self.farm_npcs[i].speed = spd;
                        let desired = dx.atan2(dz);
                        let mut diff = desired - self.farm_npcs[i].angle;
                        while diff > std::f32::consts::PI { diff -= TAU; }
                        while diff < -std::f32::consts::PI { diff += TAU; }
                        self.farm_npcs[i].angle += diff * (dt * 7.0).min(1.0);
                    }
                }
            }
        } else {
            // Map 2: 4 Wandering Masked Jungle Villagers!
            for i in 0..JUNGLE_NPC_COUNT {
                if self.jungle_npcs[i].wave_timer > 0.0 {
                    self.jungle_npcs[i].wave_timer = (self.jungle_npcs[i].wave_timer - dt).max(0.0);
                }
                let dist_player = ((px - self.jungle_npcs[i].x).powi(2) + (pz - self.jungle_npcs[i].z).powi(2)).sqrt();
                if self.jungle_npcs[i].wave_timer > 0.0 || dist_player < 3.4 {
                    self.jungle_npcs[i].speed = 0.0;
                    let desired = (px - self.jungle_npcs[i].x).atan2(pz - self.jungle_npcs[i].z);
                    let mut diff = desired - self.jungle_npcs[i].angle;
                    while diff > std::f32::consts::PI { diff -= TAU; }
                    while diff < -std::f32::consts::PI { diff += TAU; }
                    self.jungle_npcs[i].angle += diff * (dt * 6.0).min(1.0);
                    continue;
                }
                if self.jungle_npcs[i].pause_timer > 0.0 {
                    self.jungle_npcs[i].pause_timer -= dt;
                    self.jungle_npcs[i].speed = 0.0;
                    if self.jungle_npcs[i].pause_timer <= 0.0 {
                        // Each masked villager wanders around their cozy jungle neighborhood
                        let (hx, hz) = JUNGLE_NPC_INIT_POS[i];
                        let ang = self.rand_f32() * TAU;
                        let rad = 1.5 + self.rand_f32() * 4.5;
                        self.jungle_npcs[i].target_x = hx + ang.cos() * rad;
                        self.jungle_npcs[i].target_z = hz + ang.sin() * rad;
                    }
                } else {
                    let dx = self.jungle_npcs[i].target_x - self.jungle_npcs[i].x;
                    let dz = self.jungle_npcs[i].target_z - self.jungle_npcs[i].z;
                    let dist = (dx * dx + dz * dz).sqrt();
                    if dist < 0.4 {
                        self.jungle_npcs[i].speed = 0.0;
                        self.jungle_npcs[i].pause_timer = 1.5 + self.rand_f32() * 2.2;
                    } else {
                        let spd = 2.0;
                        self.jungle_npcs[i].x += (dx / dist) * spd * dt;
                        self.jungle_npcs[i].z += (dz / dist) * spd * dt;
                        self.jungle_npcs[i].speed = spd;
                        let desired = dx.atan2(dz);
                        let mut diff = desired - self.jungle_npcs[i].angle;
                        while diff > std::f32::consts::PI { diff -= TAU; }
                        while diff < -std::f32::consts::PI { diff += TAU; }
                        self.jungle_npcs[i].angle += diff * (dt * 7.0).min(1.0);
                    }
                }
            }
        }
    }

    fn update_farm_animals(&mut self, dt: f32) {
        if self.current_map != MAP_FARM_ISLE { return; }
        for idx in 0..TOTAL_ANIMALS {
            if !self.animals[idx].active { continue; }
            if self.animals[idx].hop_timer > 0.0 {
                self.animals[idx].hop_timer = (self.animals[idx].hop_timer - dt).max(0.0);
            }
            let s = self.animals[idx].species as usize;
            let (cx, cz) = PASTURE_CENTERS[s];
            if self.animals[idx].pause_timer > 0.0 {
                self.animals[idx].pause_timer -= dt;
                if self.animals[idx].pause_timer <= 0.0 {
                    let ang = self.rand_f32() * TAU;
                    let rad = 0.6 + self.rand_f32() * 2.8;
                    self.animals[idx].target_x = cx + ang.cos() * rad;
                    self.animals[idx].target_z = cz + ang.sin() * rad;
                }
            } else {
                let dx = self.animals[idx].target_x - self.animals[idx].x;
                let dz = self.animals[idx].target_z - self.animals[idx].z;
                let dist = (dx * dx + dz * dz).sqrt();
                if dist < 0.25 {
                    self.animals[idx].pause_timer = 1.5 + self.rand_f32() * 2.5;
                } else {
                    let spd = if self.animals[idx].species == 2 { 1.65 } else { 1.25 };
                    self.animals[idx].x += (dx / dist) * spd * dt;
                    self.animals[idx].z += (dz / dist) * spd * dt;
                    let desired = dx.atan2(dz);
                    let mut diff = desired - self.animals[idx].angle;
                    while diff > std::f32::consts::PI { diff -= TAU; }
                    while diff < -std::f32::consts::PI { diff += TAU; }
                    self.animals[idx].angle += diff * (dt * 6.0).min(1.0);
                }
            }
        }
    }

    fn cancel_fishing(&mut self) {
        if self.active_fish_idx >= 0 {
            let idx = self.active_fish_idx as usize;
            if self.fishes[idx].state == 1 || self.fishes[idx].state == 2 {
                self.fishes[idx].state = 0;
            }
            self.active_fish_idx = -1;
        }
        self.fish_state = FISH_IDLE;
        self.fish_timer = 0.0;
        self.fish_cast_timer = 0.0;
        self.fish_reel_timer = 0.0;
    }

    // ---- Jungle Mini-Games ----
    fn pick_firewood(&mut self, log_idx: i32) {
        let idx = if log_idx >= 0 && (log_idx as usize) < LOG_COUNT && !self.logs[log_idx as usize].collected {
            log_idx as usize
        } else if self.nearest_log >= 0 && !self.logs[self.nearest_log as usize].collected {
            self.nearest_log as usize
        } else {
            let mut found = None;
            for i in 0..LOG_COUNT {
                if !self.logs[i].collected { found = Some(i); break; }
            }
            match found { Some(i) => i, None => return }
        };

        self.logs[idx].collected = true;
        self.logs[idx].respawn_timer = 7.0;
        self.wood_round_count += 1;
        self.celebrate_timer = 0.8;
        self.jungle_npcs[1].wave_timer = 1.4;
        let count = self.wood_round_count;
        self.push_event(EVT_WOOD_PICK, idx as u32, count);

        if self.wood_round_count >= 3 {
            self.stars += 1;
            self.celebrate_timer = 2.0;
            self.jungle_npcs[1].wave_timer = 2.2;
            let stars = self.stars;
            self.push_event(EVT_QUEST_DONE, ZONE_WOOD, stars);
            self.wood_round_count = 0;
        }
    }

    fn guess_bird(&mut self, bird_id: u32) {
        if bird_id == self.bird_target {
            self.bird_round_count += 1;
            self.celebrate_timer = 1.2;
            self.jungle_npcs[2].wave_timer = 1.6;
            let count = self.bird_round_count;
            let cur = self.bird_target;
            self.push_event(EVT_BIRD_OK, cur, count);
            self.bird_target = (self.bird_target + 1) % 4;

            if self.bird_round_count >= 3 {
                self.stars += 1;
                self.celebrate_timer = 2.2;
                self.jungle_npcs[2].wave_timer = 2.4;
                let stars = self.stars;
                self.push_event(EVT_QUEST_DONE, ZONE_BIRDS, stars);
                self.bird_round_count = 0;
            }
        } else {
            self.push_event(EVT_BIRD_TRY, self.bird_target, bird_id);
        }
    }

    fn build_tent_part(&mut self, part_id: u32) {
        if self.tent_complete_timer > 0.0 || self.tent_step >= TENT_STEPS {
            return;
        }
        if part_id == self.tent_step {
            let done_step = self.tent_step;
            self.tent_step += 1;
            self.celebrate_timer = 0.9;
            self.jungle_npcs[0].wave_timer = 1.5;
            let new_step = self.tent_step;
            self.push_event(EVT_TENT_STEP, done_step, new_step);

            if self.tent_step >= TENT_STEPS {
                self.stars += 1;
                self.celebrate_timer = 2.4;
                self.jungle_npcs[0].wave_timer = 2.6;
                self.tent_complete_timer = 3.5;
                let stars = self.stars;
                self.push_event(EVT_QUEST_DONE, ZONE_TENT, stars);
            }
        } else {
            self.push_event(EVT_TENT_TRY, self.tent_step, part_id);
        }
    }

    // ---- Sunny & Farm interactions ----
    fn interact_plot(&mut self, idx: usize) {
        if idx >= PLOT_COUNT { return; }
        let plot = &mut self.plots[idx];
        match plot.state {
            PLOT_EMPTY => { plot.state = PLOT_SEEDED; plot.growth = 0.15; let c = plot.crop_type; self.push_event(EVT_PLANT, idx as u32, c); }
            PLOT_SEEDED => { plot.state = PLOT_WATERED; self.push_event(EVT_WATER, idx as u32, 0); }
            PLOT_READY => {
                let c = plot.crop_type;
                plot.state = PLOT_EMPTY; plot.growth = 0.0; plot.crop_type = (plot.crop_type + 1) % 3;
                self.farm_round_count += 1; self.farm_total += 1;
                self.celebrate_timer = 0.9; self.npcs[1].wave_timer = 1.4;
                let count = self.farm_round_count;
                self.push_event(EVT_HARVEST, c, count);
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
                    let idx = self.active_fish_idx as usize;
                    color = self.fishes[idx].color_id;
                    self.fishes[idx].state = 3; self.fishes[idx].respawn_timer = 2.5; self.active_fish_idx = -1;
                }
                self.last_caught_color = color; self.fish_state = FISH_CAUGHT; self.fish_reel_timer = 0.65; self.fish_timer = 1.6;
                self.fish_round_count += 1; self.fish_total += 1; self.celebrate_timer = 1.2; self.npcs[2].wave_timer = 1.5;
                let count = self.fish_round_count;
                self.push_event(EVT_FISH_CATCH, color, count);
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
        let (req_shape, req_color) = BLUEPRINTS[self.blueprint_idx as usize][self.build_step as usize];
        if shape_id == req_shape && color_id == req_color {
            self.build_step += 1; self.celebrate_timer = 0.8; self.npcs[3].wave_timer = 1.2;
            self.push_event(EVT_BUILD_PLACE, shape_id, color_id);
            if self.build_step >= BUILD_STEPS as u32 {
                self.stars += 1; self.build_total += 1; self.celebrate_timer = 2.4; self.npcs[3].wave_timer = 2.4;
                self.build_complete_timer = 3.2; let stars = self.stars;
                self.push_event(EVT_QUEST_DONE, ZONE_BUILD, stars);
            }
        } else {
            self.push_event(EVT_BUILD_WRONG, req_shape, req_color);
        }
    }

    fn paint_add_color(&mut self, primary_id: u32) {
        if primary_id > 2 || self.paint_result_timer > 0.0 { return; }
        if self.paint_slot1 < 0 {
            self.paint_slot1 = primary_id as i32; self.paint_result = primary_id as i32;
            self.push_event(EVT_PAINT_POUR, primary_id, 0);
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
        self.celebrate_timer = 0.6;
        self.push_event(EVT_ANIMAL_PET, species_id as u32, 0);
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
        self.celebrate_timer = 0.7;
        let fed_now = self.species_fed[species_id];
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
                x: cx, z: cz, angle: 0.0, target_x: cx + 1.0, target_z: cz + 1.0,
                pause_timer: 0.6, hop_timer: 2.2,
            };
            self.species_counts[species_id] += 1;
        }
        self.species_fed[species_id] = 0;
        for k in 0..MAX_PER_SPECIES {
            if self.animals[base + k].active {
                self.animals[base + k].fed = false; self.animals[base + k].hop_timer = 1.8;
            }
        }
        self.stars += 1; self.celebrate_timer = 2.0;
        let new_count = self.species_counts[species_id]; let stars = self.stars;
        self.push_event(EVT_ANIMAL_BREED, species_id as u32, new_count);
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
        } else {
            self.push_event(EVT_COUNT_TRY, self.count_species, guess);
        }
    }

    fn interact_npc(&mut self, npc_id: i32) {
        if self.current_map == MAP_SUNNY {
            let id = if npc_id >= 0 && (npc_id as usize) < NPC_COUNT { npc_id as usize }
                else if self.nearest_npc >= 0 { self.nearest_npc as usize } else { return };
            self.npcs[id].wave_timer = 2.2; self.celebrate_timer = 0.7;
            let phrase = self.npcs[id].talk_count % 3; self.npcs[id].talk_count += 1;
            self.push_event(EVT_NPC_HELLO, id as u32, phrase);
        } else if self.current_map == MAP_FARM_ISLE {
            let id = if npc_id >= 100 && ((npc_id - 100) as usize) < FARM_NPC_COUNT { (npc_id - 100) as usize }
                else if npc_id >= 0 && (npc_id as usize) < FARM_NPC_COUNT { npc_id as usize }
                else if self.nearest_farm_npc >= 0 { self.nearest_farm_npc as usize } else { return };
            self.farm_npcs[id].wave_timer = 2.2; self.celebrate_timer = 0.7;
            let phrase = self.farm_npcs[id].talk_count % 3; self.farm_npcs[id].talk_count += 1;
            self.push_event(EVT_NPC_HELLO, 100 + (id as u32), phrase);
        } else {
            let id = if npc_id >= 200 && ((npc_id - 200) as usize) < JUNGLE_NPC_COUNT { (npc_id - 200) as usize }
                else if npc_id >= 0 && (npc_id as usize) < JUNGLE_NPC_COUNT { npc_id as usize }
                else if self.nearest_jungle_npc >= 0 { self.nearest_jungle_npc as usize } else { return };
            self.jungle_npcs[id].wave_timer = 2.2; self.celebrate_timer = 0.7;
            let phrase = self.jungle_npcs[id].talk_count % 3; self.jungle_npcs[id].talk_count += 1;
            self.push_event(EVT_NPC_HELLO, 200 + (id as u32), phrase);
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

            for i in 0..PLOT_COUNT {
                let base = 20 + i * 3;
                b[base] = self.plots[i].state as f32; b[base + 1] = self.plots[i].crop_type as f32; b[base + 2] = self.plots[i].growth;
            }
            for i in 0..FISH_COUNT {
                let base = 32 + i * 5;
                b[base] = self.fishes[i].x; b[base + 1] = self.fishes[i].z; b[base + 2] = self.fishes[i].angle;
                b[base + 3] = self.fishes[i].color_id as f32; b[base + 4] = self.fishes[i].state as f32;
            }

            let step_clamped = (self.build_step as usize).min(BUILD_STEPS - 1);
            let (ns, nc) = BLUEPRINTS[self.blueprint_idx as usize][step_clamped];
            b[57] = ns as f32; b[58] = nc as f32; b[59] = self.time;

            b[60] = self.fish_cast_timer; b[61] = self.fish_reel_timer; b[62] = self.nearest_npc as f32;
            for i in 0..NPC_COUNT {
                b[63 + i] = self.npcs[i].wave_timer;
                let pbase = 71 + i * 3;
                b[pbase] = self.npcs[i].x; b[pbase + 1] = self.npcs[i].z; b[pbase + 2] = self.npcs[i].angle;
                b[95 + i] = self.npcs[i].speed;
            }

            b[103] = self.paint_target as f32; b[104] = self.paint_slot1 as f32; b[105] = self.paint_slot2 as f32;
            b[106] = self.paint_result as f32; b[107] = self.paint_round_count as f32;
            b[108] = self.paint_result_timer; b[109] = if self.paint_match_ok { 1.0 } else { 0.0 };

            // Map 1: Animal Farm Island [110..240]
            b[110] = self.current_map as f32; b[111] = self.boat_timer; b[112] = self.active_pasture as f32;
            b[113] = self.count_species as f32; b[114] = self.species_counts[self.count_species as usize] as f32;
            b[115] = self.count_round as f32;
            for s in 0..SPECIES_COUNT {
                b[116 + s] = self.species_counts[s] as f32; b[120 + s] = self.species_fed[s] as f32;
            }
            for i in 0..FARM_NPC_COUNT {
                let fbase = 124 + i * 5;
                b[fbase] = self.farm_npcs[i].x; b[fbase + 1] = self.farm_npcs[i].z; b[fbase + 2] = self.farm_npcs[i].angle;
                b[fbase + 3] = self.farm_npcs[i].speed; b[fbase + 4] = self.farm_npcs[i].wave_timer;
            }
            b[139] = self.nearest_farm_npc as f32;
            for idx in 0..TOTAL_ANIMALS {
                let abase = 140 + idx * 5;
                let a = &self.animals[idx];
                let flags = (if a.active { 1 } else { 0 }) + (if a.is_baby { 2 } else { 0 }) + (if a.fed { 4 } else { 0 });
                b[abase] = a.x; b[abase + 1] = a.z; b[abase + 2] = a.angle; b[abase + 3] = flags as f32; b[abase + 4] = a.hop_timer;
            }

            // Map 2: Jungle Island [240..283]
            for i in 0..JUNGLE_NPC_COUNT {
                let jbase = 240 + i * 5;
                b[jbase] = self.jungle_npcs[i].x; b[jbase + 1] = self.jungle_npcs[i].z; b[jbase + 2] = self.jungle_npcs[i].angle;
                b[jbase + 3] = self.jungle_npcs[i].speed; b[jbase + 4] = self.jungle_npcs[i].wave_timer;
            }
            b[260] = self.nearest_jungle_npc as f32;
            for i in 0..LOG_COUNT {
                let lbase = 261 + i * 3;
                b[lbase] = self.logs[i].x; b[lbase + 1] = self.logs[i].z; b[lbase + 2] = if self.logs[i].collected { 1.0 } else { 0.0 };
            }
            b[276] = self.wood_round_count as f32;
            b[277] = self.nearest_log as f32;
            b[278] = self.bird_target as f32;
            b[279] = self.bird_round_count as f32;
            b[280] = self.tent_step as f32;
            b[281] = self.tent_complete_timer;
            b[282] = self.boat_target_map as f32;
        }
    }

    fn flush_events_to_buf(&mut self) -> u32 {
        let count = self.event_count;
        unsafe {
            let eb = &mut *(&raw mut EVENT_BUF);
            for i in 0..count {
                eb[i * 3] = self.events[i].kind;
                eb[i * 3 + 1] = self.events[i].arg1;
                eb[i * 3 + 2] = self.events[i].arg2;
            }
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

#[no_mangle]
pub extern "C" fn init_game(saved_stars: u32) {
    let mut g = GameState::new();
    g.stars = saved_stars;
    g.write_render_buf();
    unsafe { *(&raw mut GAME) = Some(g); }
}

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
    g.update_npcs(clamped_dt);
    g.update_farm_animals(clamped_dt);
    g.write_render_buf();
    g.flush_events_to_buf()
}

#[no_mangle]
pub extern "C" fn set_move_target(x: f32, z: f32) {
    let g = game_mut();
    g.has_target = true;
    g.target_x = x;
    g.target_z = z;
}

#[no_mangle]
pub extern "C" fn set_joystick(x: f32, z: f32) {
    let g = game_mut();
    g.joy_x = x;
    g.joy_z = z;
}

#[no_mangle]
pub extern "C" fn travel_by_boat(target_map: u32) {
    let g = game_mut();
    g.start_boat_travel(target_map);
    g.write_render_buf();
}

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
        ZONE_BOAT => {
            let (dx, dz, dir) = dock_info(g.current_map);
            g.target_x = dx - dir * 5.2;
            g.target_z = dz;
        }
        ZONE_PASTURE_COW => { g.target_x = PASTURE_STAND[0].0; g.target_z = PASTURE_STAND[0].1; }
        ZONE_PASTURE_SHEEP => { g.target_x = PASTURE_STAND[1].0; g.target_z = PASTURE_STAND[1].1; }
        ZONE_PASTURE_CHICKEN => { g.target_x = PASTURE_STAND[2].0; g.target_z = PASTURE_STAND[2].1; }
        ZONE_PASTURE_HORSE => { g.target_x = PASTURE_STAND[3].0; g.target_z = PASTURE_STAND[3].1; }
        ZONE_COUNTING => { g.target_x = COUNT_STAGE_X; g.target_z = COUNT_STAGE_Z; }
        ZONE_WOOD => { g.target_x = WOOD_CENTER_X; g.target_z = WOOD_CENTER_Z; }
        ZONE_BIRDS => { g.target_x = BIRDS_CENTER_X - 1.5; g.target_z = BIRDS_CENTER_Z + 1.8; }
        ZONE_TENT => { g.target_x = TENT_CENTER_X + 1.5; g.target_z = TENT_CENTER_Z - 1.2; }
        _ => { g.target_x = 0.0; g.target_z = 2.0; }
    }
}

#[no_mangle]
pub extern "C" fn farm_interact(plot_idx: i32) {
    let g = game_mut();
    let idx = if plot_idx >= 0 && (plot_idx as usize) < PLOT_COUNT { plot_idx as usize }
        else if g.nearest_plot >= 0 { g.nearest_plot as usize }
        else {
            let mut pick = 0usize;
            for i in 0..PLOT_COUNT {
                if g.plots[i].state == PLOT_READY { pick = i; break; }
                if g.plots[i].state == PLOT_SEEDED { pick = i; }
            }
            pick
        };
    g.interact_plot(idx);
    g.write_render_buf();
}

#[no_mangle]
pub extern "C" fn fish_interact() { let g = game_mut(); g.fish_action(); g.write_render_buf(); }
#[no_mangle]
pub extern "C" fn build_place(shape_id: u32, color_id: u32) { let g = game_mut(); g.build_place(shape_id, color_id); g.write_render_buf(); }
#[no_mangle]
pub extern "C" fn paint_add(primary_id: u32) { let g = game_mut(); g.paint_add_color(primary_id); g.write_render_buf(); }
#[no_mangle]
pub extern "C" fn animal_pet(species_id: u32) { let g = game_mut(); g.pet_animal_species(species_id as usize); g.write_render_buf(); }
#[no_mangle]
pub extern "C" fn animal_feed(species_id: u32) { let g = game_mut(); g.feed_animal_species(species_id as usize); g.write_render_buf(); }
#[no_mangle]
pub extern "C" fn animal_breed(species_id: u32) { let g = game_mut(); g.breed_animal_species(species_id as usize); g.write_render_buf(); }
#[no_mangle]
pub extern "C" fn count_answer(guess: u32) { let g = game_mut(); g.submit_count_answer(guess); g.write_render_buf(); }
#[no_mangle]
pub extern "C" fn jungle_pick_wood(log_idx: i32) { let g = game_mut(); g.pick_firewood(log_idx); g.write_render_buf(); }
#[no_mangle]
pub extern "C" fn jungle_guess_bird(bird_id: u32) { let g = game_mut(); g.guess_bird(bird_id); g.write_render_buf(); }
#[no_mangle]
pub extern "C" fn jungle_build_tent(part_id: u32) { let g = game_mut(); g.build_tent_part(part_id); g.write_render_buf(); }
#[no_mangle]
pub extern "C" fn npc_interact(npc_id: i32) { let g = game_mut(); g.interact_npc(npc_id); g.write_render_buf(); }

#[no_mangle]
pub extern "C" fn get_render_buf_ptr() -> *const f32 { (&raw const RENDER_BUF) as *const f32 }
#[no_mangle]
pub extern "C" fn get_render_buf_len() -> usize { RENDER_BUF_LEN }
#[no_mangle]
pub extern "C" fn get_event_buf_ptr() -> *const u32 { (&raw const EVENT_BUF) as *const u32 }
