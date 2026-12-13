// Sunny Isle - Rust WebAssembly Game Engine
// Expanded World + 8 NPCs (5 Keepers/Home + 3 Wandering Friends) + Color Mixing Mini-Game

use std::f32::consts::TAU;

// ============================================================================
// Constants & Enums
// ============================================================================

pub const ZONE_NONE: u32 = 0;
pub const ZONE_FARM: u32 = 1;
pub const ZONE_FISH: u32 = 2;
pub const ZONE_BUILD: u32 = 3;
pub const ZONE_HOME: u32 = 4;
pub const ZONE_PAINT: u32 = 5;

pub const PLOT_COUNT: usize = 4;
pub const FISH_COUNT: usize = 5;
pub const BUILD_STEPS: usize = 4;
pub const BLUEPRINT_COUNT: usize = 3;
// NPCs:
// 0=Home Bunny, 1=Farm Duck, 2=Fish Penguin, 3=Build Bear, 4=Paint Cat
// 5=Wander Puppy, 6=Wander Sheep, 7=Wander Frog
pub const NPC_COUNT: usize = 8;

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

// Paint colors: 0=Red, 1=Yellow, 2=Blue, 3=Orange, 4=Green, 5=Purple
// Paint targets: 0=Orange(R+Y), 1=Green(Y+B), 2=Purple(R+B)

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
pub const EVT_NPC_HELLO: u32 = 12;      // arg1 = npc_id (0..7), arg2 = phrase_idx
pub const EVT_PAINT_POUR: u32 = 13;     // arg1 = primary_color (0=R,1=Y,2=B), arg2 = 0
pub const EVT_PAINT_MIX_OK: u32 = 14;   // arg1 = result_color (3=O,4=G,5=P), arg2 = round_count (1..3)
pub const EVT_PAINT_MIX_TRY: u32 = 15;  // arg1 = result_color (0..5), arg2 = target_idx (0..2)

const MAX_EVENTS: usize = 32;

// Expanded Sunny Isle geometry constants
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

// Plot positions (2x2 raised garden beds)
const PLOT_POS: [(f32, f32); PLOT_COUNT] = [
    (-16.4, -12.2),
    (-12.6, -12.2),
    (-16.4, -8.8),
    (-12.6, -8.8),
];

// Initial NPC positions
const NPC_INIT_POS: [(f32, f32, bool); NPC_COUNT] = [
    (-13.2, 12.6, false), // 0: Home Bunny
    (-18.2, -7.2, false), // 1: Farm Duck
    (20.6, 10.2, false),  // 2: Fish Penguin
    (10.6, -13.0, false), // 3: Build Bear
    (5.2, 19.6, false),   // 4: Paint Cat
    (3.5, 3.5, true),     // 5: Wandering Puppy
    (-6.0, 5.5, true),    // 6: Wandering Sheep
    (7.5, -2.5, true),    // 7: Wandering Frog
];

// Plot crop types
const PLOT_CROPS: [u32; PLOT_COUNT] = [0, 1, 2, 0];

// Blueprints: [blueprint][step] = (shape_id, color_id)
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
struct EventItem {
    kind: u32,
    arg1: u32,
    arg2: u32,
}

struct GameState {
    time: f32,
    rng_state: u32,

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

    // Farming
    plots: [Plot; PLOT_COUNT],
    farm_round_count: u32,
    farm_total: u32,

    // Fishing
    fish_state: u32,
    fish_timer: f32,
    fish_cast_timer: f32,
    fish_reel_timer: f32,
    active_fish_idx: i32,
    last_caught_color: u32,
    fish_round_count: u32,
    fish_total: u32,
    fishes: [Fish; FISH_COUNT],

    // Building
    blueprint_idx: u32,
    build_step: u32,
    build_complete_timer: f32,
    build_total: u32,

    // Color Mixing Paint Studio
    paint_target: u32,       // 0=Orange, 1=Green, 2=Purple
    paint_slot1: i32,        // -1 or 0=Red, 1=Yellow, 2=Blue
    paint_slot2: i32,        // -1 or 0=Red, 1=Yellow, 2=Blue
    paint_result: i32,       // -1 or 0..5
    paint_round_count: u32,
    paint_result_timer: f32,
    paint_match_ok: bool,

    // NPCs (8 total: 5 keepers/home + 3 wandering friends)
    npcs: [Npc; NPC_COUNT],

    // Global rewards
    stars: u32,

    // Event queue
    events: [EventItem; MAX_EVENTS],
    event_count: usize,
}

const RENDER_BUF_LEN: usize = 128;
static mut RENDER_BUF: [f32; RENDER_BUF_LEN] = [0.0; RENDER_BUF_LEN];
static mut EVENT_BUF: [u32; MAX_EVENTS * 3] = [0; MAX_EVENTS * 3];
static mut GAME: Option<GameState> = None;

// ============================================================================
// Internal Helpers
// ============================================================================

fn mix_primaries(c1: u32, c2: u32) -> u32 {
    if c1 == c2 {
        return c1;
    }
    let lo = c1.min(c2);
    let hi = c1.max(c2);
    match (lo, hi) {
        (0, 1) => 3, // Red + Yellow = Orange
        (1, 2) => 4, // Yellow + Blue = Green
        (0, 2) => 5, // Red + Blue = Purple
        _ => 3,
    }
}

impl GameState {
    fn new() -> Self {
        let mut plots = [Plot {
            state: PLOT_EMPTY,
            crop_type: 0,
            growth: 0.0,
        }; PLOT_COUNT];
        for i in 0..PLOT_COUNT {
            plots[i].crop_type = PLOT_CROPS[i];
        }

        let mut fishes = [Fish {
            x: POND_CENTER_X,
            z: POND_CENTER_Z,
            angle: 0.0,
            orbit_angle: 0.0,
            orbit_radius: 2.2,
            speed: 0.65,
            color_id: 0,
            state: 0,
            respawn_timer: 0.0,
        }; FISH_COUNT];

        for i in 0..FISH_COUNT {
            let fi = i as f32;
            let oa = fi * (TAU / FISH_COUNT as f32);
            let rad = 1.7 + (i % 3) as f32 * 0.78;
            fishes[i] = Fish {
                x: POND_CENTER_X + oa.cos() * rad,
                z: POND_CENTER_Z + oa.sin() * rad,
                angle: oa + 1.57,
                orbit_angle: oa,
                orbit_radius: rad,
                speed: 0.52 + (i % 3) as f32 * 0.16,
                color_id: i as u32,
                state: 0,
                respawn_timer: 0.0,
            };
        }

        let mut npcs = [Npc {
            x: 0.0,
            z: 0.0,
            angle: 0.0,
            speed: 0.0,
            wanders: false,
            target_x: 0.0,
            target_z: 0.0,
            pause_timer: 1.0,
            wave_timer: 0.0,
            talk_count: 0,
        }; NPC_COUNT];

        for i in 0..NPC_COUNT {
            let (x, z, wanders) = NPC_INIT_POS[i];
            npcs[i] = Npc {
                x,
                z,
                angle: 0.0,
                speed: 0.0,
                wanders,
                target_x: x,
                target_z: z,
                pause_timer: 1.0 + (i as f32) * 0.6,
                wave_timer: 0.0,
                talk_count: 0,
            };
        }

        GameState {
            time: 0.0,
            rng_state: 0x51A9_2026,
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
            paint_target: 0, // Start with Orange (Red + Yellow)!
            paint_slot1: -1,
            paint_slot2: -1,
            paint_result: -1,
            paint_round_count: 0,
            paint_result_timer: 0.0,
            paint_match_ok: false,
            npcs,
            stars: 0,
            events: [EventItem {
                kind: EVT_NONE,
                arg1: 0,
                arg2: 0,
            }; MAX_EVENTS],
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

    fn clamp_to_island(&mut self) {
        // Allow walking out onto the extended wooden pier over the SE bay!
        let dx_pier = self.px - 23.6;
        let dz_pier = self.pz - 13.0;
        let on_pier = dx_pier * dx_pier + dz_pier * dz_pier < 5.2 * 5.2
            && self.px > 19.5
            && self.px < 26.8
            && self.pz > 10.0
            && self.pz < 15.6;

        if !on_pier {
            let dist = (self.px * self.px + self.pz * self.pz).sqrt();
            if dist > ISLAND_RADIUS {
                let scale = ISLAND_RADIUS / dist;
                self.px *= scale;
                self.pz *= scale;
            }
        }

        // Keepout around building pad center
        let bdx = self.px - BUILD_PAD_X;
        let bdz = self.pz - BUILD_PAD_Z;
        let bdist = (bdx * bdx + bdz * bdz).sqrt();
        if bdist < 2.4 && bdist > 0.001 {
            let push = 2.4 / bdist;
            self.px = BUILD_PAD_X + bdx * push;
            self.pz = BUILD_PAD_Z + bdz * push;
        }

        // Keepout around cozy house body
        let hdx = self.px - HOUSE_BODY_X;
        let hdz = self.pz - HOUSE_BODY_Z;
        let hdist = (hdx * hdx + hdz * hdz).sqrt();
        if hdist < 3.1 && hdist > 0.001 {
            let push = 3.1 / hdist;
            self.px = HOUSE_BODY_X + hdx * push;
            self.pz = HOUSE_BODY_Z + hdz * push;
        }

        // Keepout around giant paint mixing bowl
        let pdx = self.px - PAINT_BOWL_X;
        let pdz = self.pz - PAINT_BOWL_Z;
        let pdist = (pdx * pdx + pdz * pdz).sqrt();
        if pdist < 2.2 && pdist > 0.001 {
            let push = 2.2 / pdist;
            self.px = PAINT_BOWL_X + pdx * push;
            self.pz = PAINT_BOWL_Z + pdz * push;
        }
    }

    fn update_player(&mut self, dt: f32) {
        let max_speed = 7.8; // Brisk & joyful for the larger open world!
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
                let speed = if dist < 1.5 {
                    max_speed * (dist / 1.5).max(0.35)
                } else {
                    max_speed
                };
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
            while diff > std::f32::consts::PI {
                diff -= TAU;
            }
            while diff < -std::f32::consts::PI {
                diff += TAU;
            }
            self.p_angle += diff * (dt * 12.0).min(1.0);
            self.walk_phase += dt * speed * 1.95;
        } else if self.active_zone == ZONE_FISH && self.fish_state != FISH_IDLE {
            let desired_angle = (BOBBER_X - self.px).atan2(BOBBER_Z - self.pz);
            let mut diff = desired_angle - self.p_angle;
            while diff > std::f32::consts::PI {
                diff -= TAU;
            }
            while diff < -std::f32::consts::PI {
                diff += TAU;
            }
            self.p_angle += diff * (dt * 10.0).min(1.0);
        }

        if self.celebrate_timer > 0.0 {
            self.celebrate_timer = (self.celebrate_timer - dt).max(0.0);
        }
    }

    fn update_zones(&mut self) {
        let prev_zone = self.active_zone;

        let dist_farm = ((self.px - FARM_CENTER_X).powi(2) + (self.pz - FARM_CENTER_Z).powi(2)).sqrt();
        let dist_fish = ((self.px - PIER_STAND_X).powi(2) + (self.pz - PIER_STAND_Z).powi(2)).sqrt();
        let dist_build = ((self.px - BUILD_PAD_X).powi(2) + (self.pz - BUILD_PAD_Z).powi(2)).sqrt();
        let dist_home = ((self.px - HOME_CENTER_X).powi(2) + (self.pz - HOME_CENTER_Z).powi(2)).sqrt();
        let dist_paint = ((self.px - PAINT_CENTER_X).powi(2) + (self.pz - PAINT_CENTER_Z).powi(2)).sqrt();

        let mut new_zone = ZONE_NONE;
        if dist_farm < 5.5 {
            new_zone = ZONE_FARM;
        } else if dist_fish < 5.0 {
            new_zone = ZONE_FISH;
        } else if dist_build < 5.2 {
            new_zone = ZONE_BUILD;
        } else if dist_home < 5.0 {
            new_zone = ZONE_HOME;
        } else if dist_paint < 5.2 {
            new_zone = ZONE_PAINT;
        }

        if prev_zone == ZONE_FISH && new_zone != ZONE_FISH && self.fish_state != FISH_IDLE {
            self.cancel_fishing();
        }

        self.active_zone = new_zone;
        if new_zone != ZONE_NONE && new_zone != prev_zone {
            self.push_event(EVT_ZONE_ENTER, new_zone, 0);
        }

        // Nearest farm plot
        let mut best_plot: i32 = -1;
        let mut best_d2 = 3.6 * 3.6;
        for i in 0..PLOT_COUNT {
            let dx = self.px - PLOT_POS[i].0;
            let dz = self.pz - PLOT_POS[i].1;
            let d2 = dx * dx + dz * dz;
            if d2 < best_d2 {
                best_d2 = d2;
                best_plot = i as i32;
            }
        }
        self.nearest_plot = best_plot;

        // Nearest NPC (includes all 8 NPCs — both keepers and wandering friends!)
        let mut best_npc: i32 = -1;
        let mut best_nd2 = 4.6 * 4.6;
        for i in 0..NPC_COUNT {
            let dx = self.px - self.npcs[i].x;
            let dz = self.pz - self.npcs[i].z;
            let d2 = dx * dx + dz * dz;
            if d2 < best_nd2 {
                best_nd2 = d2;
                best_npc = i as i32;
            }
        }
        self.nearest_npc = best_npc;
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
        if self.fish_cast_timer > 0.0 {
            self.fish_cast_timer = (self.fish_cast_timer - dt).max(0.0);
        }
        if self.fish_reel_timer > 0.0 {
            self.fish_reel_timer = (self.fish_reel_timer - dt).max(0.0);
        }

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
                    if dx * dx + dz * dz > 0.00001 {
                        f.angle = dx.atan2(dz);
                    }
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
                    if f.respawn_timer <= 0.0 {
                        f.state = 0;
                    }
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
                if self.fish_timer <= 0.0 {
                    self.fish_state = FISH_IDLE;
                }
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
                if was_ok {
                    // Advance to next target secondary color (Orange -> Green -> Purple)
                    self.paint_target = (self.paint_target + 1) % 3;
                }
            }
        }
    }

    fn update_npcs(&mut self, dt: f32) {
        let px = self.px;
        let pz = self.pz;

        for i in 0..NPC_COUNT {
            if self.npcs[i].wave_timer > 0.0 {
                self.npcs[i].wave_timer = (self.npcs[i].wave_timer - dt).max(0.0);
            }

            if !self.npcs[i].wanders {
                // Static keepers gently face the player
                let dx = px - self.npcs[i].x;
                let dz = pz - self.npcs[i].z;
                let desired = dx.atan2(dz);
                let mut diff = desired - self.npcs[i].angle;
                while diff > std::f32::consts::PI { diff -= TAU; }
                while diff < -std::f32::consts::PI { diff += TAU; }
                self.npcs[i].angle += diff * (dt * 4.5).min(1.0);
                self.npcs[i].speed = 0.0;
                continue;
            }

            // Wandering NPCs pause to greet if waving or if player is right next to them!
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
                    // Pick a friendly new wandering spot inside the central meadow (radius 4..13)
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

    fn interact_plot(&mut self, idx: usize) {
        if idx >= PLOT_COUNT {
            return;
        }
        let plot = &mut self.plots[idx];
        match plot.state {
            PLOT_EMPTY => {
                plot.state = PLOT_SEEDED;
                plot.growth = 0.15;
                let crop = plot.crop_type;
                self.push_event(EVT_PLANT, idx as u32, crop);
            }
            PLOT_SEEDED => {
                plot.state = PLOT_WATERED;
                self.push_event(EVT_WATER, idx as u32, 0);
            }
            PLOT_READY => {
                let crop = plot.crop_type;
                plot.state = PLOT_EMPTY;
                plot.growth = 0.0;
                plot.crop_type = (plot.crop_type + 1) % 3;
                self.farm_round_count += 1;
                self.farm_total += 1;
                self.celebrate_timer = 0.9;
                self.npcs[1].wave_timer = 1.4;
                let count = self.farm_round_count;
                self.push_event(EVT_HARVEST, crop, count);

                if self.farm_round_count >= 3 {
                    self.stars += 1;
                    self.celebrate_timer = 2.0;
                    self.npcs[1].wave_timer = 2.2;
                    let stars = self.stars;
                    self.push_event(EVT_QUEST_DONE, ZONE_FARM, stars);
                    self.farm_round_count = 0;
                }
            }
            _ => {}
        }
    }

    fn fish_action(&mut self) {
        match self.fish_state {
            FISH_IDLE => {
                self.fish_state = FISH_WAITING;
                self.fish_cast_timer = 0.65;
                self.fish_timer = 0.5;
                self.active_fish_idx = -1;
                self.p_angle = (BOBBER_X - self.px).atan2(BOBBER_Z - self.pz);
                self.push_event(EVT_FISH_CAST, 0, 0);
            }
            FISH_BITE => {
                let mut color = 0u32;
                if self.active_fish_idx >= 0 {
                    let idx = self.active_fish_idx as usize;
                    color = self.fishes[idx].color_id;
                    self.fishes[idx].state = 3;
                    self.fishes[idx].respawn_timer = 2.5;
                    self.active_fish_idx = -1;
                }
                self.last_caught_color = color;
                self.fish_state = FISH_CAUGHT;
                self.fish_reel_timer = 0.65;
                self.fish_timer = 1.6;
                self.fish_round_count += 1;
                self.fish_total += 1;
                self.celebrate_timer = 1.2;
                self.npcs[2].wave_timer = 1.5;
                let count = self.fish_round_count;
                self.push_event(EVT_FISH_CATCH, color, count);

                if self.fish_round_count >= 3 {
                    self.stars += 1;
                    self.celebrate_timer = 2.2;
                    self.npcs[2].wave_timer = 2.2;
                    let stars = self.stars;
                    self.push_event(EVT_QUEST_DONE, ZONE_FISH, stars);
                    self.fish_round_count = 0;
                }
            }
            FISH_WAITING => {
                if self.fish_cast_timer <= 0.0 {
                    self.fish_timer = 0.0;
                }
            }
            _ => {}
        }
    }

    fn build_place(&mut self, shape_id: u32, color_id: u32) {
        if self.build_complete_timer > 0.0 || self.build_step >= BUILD_STEPS as u32 {
            return;
        }
        let bp = self.blueprint_idx as usize;
        let step = self.build_step as usize;
        let (req_shape, req_color) = BLUEPRINTS[bp][step];

        if shape_id == req_shape && color_id == req_color {
            self.build_step += 1;
            self.celebrate_timer = 0.8;
            self.npcs[3].wave_timer = 1.2;
            self.push_event(EVT_BUILD_PLACE, shape_id, color_id);

            if self.build_step >= BUILD_STEPS as u32 {
                self.stars += 1;
                self.build_total += 1;
                self.celebrate_timer = 2.4;
                self.npcs[3].wave_timer = 2.4;
                self.build_complete_timer = 3.2;
                let stars = self.stars;
                self.push_event(EVT_QUEST_DONE, ZONE_BUILD, stars);
            }
        } else {
            self.push_event(EVT_BUILD_WRONG, req_shape, req_color);
        }
    }

    fn paint_add_color(&mut self, primary_id: u32) {
        if primary_id > 2 || self.paint_result_timer > 0.0 {
            return;
        }
        if self.paint_slot1 < 0 {
            self.paint_slot1 = primary_id as i32;
            self.paint_result = primary_id as i32;
            self.push_event(EVT_PAINT_POUR, primary_id, 0);
        } else if self.paint_slot2 < 0 {
            let c1 = self.paint_slot1 as u32;
            self.paint_slot2 = primary_id as i32;
            let mixed = mix_primaries(c1, primary_id);
            self.paint_result = mixed as i32;

            // Target: 0->Orange(3), 1->Green(4), 2->Purple(5)
            let desired_color = self.paint_target + 3;
            if mixed == desired_color {
                self.paint_match_ok = true;
                self.paint_result_timer = 2.1;
                self.paint_round_count += 1;
                self.celebrate_timer = 1.3;
                self.npcs[4].wave_timer = 1.8; // Artist Cat cheers!
                let count = self.paint_round_count;
                self.push_event(EVT_PAINT_MIX_OK, mixed, count);

                if self.paint_round_count >= 3 {
                    self.stars += 1;
                    self.celebrate_timer = 2.3;
                    self.npcs[4].wave_timer = 2.4;
                    let stars = self.stars;
                    self.push_event(EVT_QUEST_DONE, ZONE_PAINT, stars);
                    self.paint_round_count = 0;
                }
            } else {
                self.paint_match_ok = false;
                self.paint_result_timer = 1.9;
                let target = self.paint_target;
                self.push_event(EVT_PAINT_MIX_TRY, mixed, target);
            }
        }
    }

    fn interact_npc(&mut self, npc_id: usize) {
        if npc_id >= NPC_COUNT {
            return;
        }
        self.npcs[npc_id].wave_timer = 2.2;
        self.celebrate_timer = 0.7;
        let phrase = self.npcs[npc_id].talk_count % 3;
        self.npcs[npc_id].talk_count += 1;
        self.push_event(EVT_NPC_HELLO, npc_id as u32, phrase);
    }

    fn write_render_buf(&self) {
        unsafe {
            let b = &mut *(&raw mut RENDER_BUF);
            b[0] = self.px;
            b[1] = self.pz;
            b[2] = self.p_angle;
            b[3] = self.p_speed;
            b[4] = self.walk_phase;
            b[5] = self.celebrate_timer;
            b[6] = if self.has_target { 1.0 } else { 0.0 };
            b[7] = self.target_x;
            b[8] = self.target_z;
            b[9] = self.active_zone as f32;

            b[10] = self.stars as f32;
            b[11] = self.farm_round_count as f32;
            b[12] = self.fish_round_count as f32;
            b[13] = self.build_step as f32;
            b[14] = self.blueprint_idx as f32;

            b[15] = self.fish_state as f32;
            b[16] = self.fish_timer;
            b[17] = self.last_caught_color as f32;
            b[18] = self.nearest_plot as f32;
            b[19] = self.build_complete_timer;

            for i in 0..PLOT_COUNT {
                let base = 20 + i * 3;
                b[base] = self.plots[i].state as f32;
                b[base + 1] = self.plots[i].crop_type as f32;
                b[base + 2] = self.plots[i].growth;
            }

            for i in 0..FISH_COUNT {
                let base = 32 + i * 5;
                b[base] = self.fishes[i].x;
                b[base + 1] = self.fishes[i].z;
                b[base + 2] = self.fishes[i].angle;
                b[base + 3] = self.fishes[i].color_id as f32;
                b[base + 4] = self.fishes[i].state as f32;
            }

            let step_clamped = (self.build_step as usize).min(BUILD_STEPS - 1);
            let (ns, nc) = BLUEPRINTS[self.blueprint_idx as usize][step_clamped];
            b[57] = ns as f32;
            b[58] = nc as f32;
            b[59] = self.time;

            b[60] = self.fish_cast_timer;
            b[61] = self.fish_reel_timer;
            b[62] = self.nearest_npc as f32;

            for i in 0..NPC_COUNT {
                b[63 + i] = self.npcs[i].wave_timer;
                let pbase = 71 + i * 3;
                b[pbase] = self.npcs[i].x;
                b[pbase + 1] = self.npcs[i].z;
                b[pbase + 2] = self.npcs[i].angle;
                b[95 + i] = self.npcs[i].speed;
            }

            b[103] = self.paint_target as f32;
            b[104] = self.paint_slot1 as f32;
            b[105] = self.paint_slot2 as f32;
            b[106] = self.paint_result as f32;
            b[107] = self.paint_round_count as f32;
            b[108] = self.paint_result_timer;
            b[109] = if self.paint_match_ok { 1.0 } else { 0.0 };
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
        if (*g_ptr).is_none() {
            *g_ptr = Some(GameState::new());
        }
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
    unsafe {
        *(&raw mut GAME) = Some(g);
    }
}

#[no_mangle]
pub extern "C" fn tick(dt: f32) -> u32 {
    let clamped_dt = dt.clamp(0.0, 0.05);
    let g = game_mut();
    g.time += clamped_dt;
    g.update_player(clamped_dt);
    g.update_zones();
    g.update_farm(clamped_dt);
    g.update_fishing(clamped_dt);
    g.update_building(clamped_dt);
    g.update_paint(clamped_dt);
    g.update_npcs(clamped_dt);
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
pub extern "C" fn walk_to_zone(zone_id: u32) {
    let g = game_mut();
    g.has_target = true;
    match zone_id {
        ZONE_FARM => {
            g.target_x = FARM_CENTER_X;
            g.target_z = FARM_CENTER_Z;
        }
        ZONE_FISH => {
            g.target_x = PIER_STAND_X;
            g.target_z = PIER_STAND_Z;
        }
        ZONE_BUILD => {
            g.target_x = BUILD_PAD_X - 3.0;
            g.target_z = BUILD_PAD_Z + 2.2;
        }
        ZONE_HOME => {
            g.target_x = HOME_CENTER_X + 1.8;
            g.target_z = HOME_CENTER_Z - 1.5;
        }
        ZONE_PAINT => {
            g.target_x = PAINT_CENTER_X;
            g.target_z = PAINT_CENTER_Z - 1.2;
        }
        _ => {
            g.target_x = 0.0;
            g.target_z = 2.0;
        }
    }
}

#[no_mangle]
pub extern "C" fn farm_interact(plot_idx: i32) {
    let g = game_mut();
    let idx = if plot_idx >= 0 && (plot_idx as usize) < PLOT_COUNT {
        plot_idx as usize
    } else if g.nearest_plot >= 0 {
        g.nearest_plot as usize
    } else {
        let mut pick = 0usize;
        for i in 0..PLOT_COUNT {
            if g.plots[i].state == PLOT_READY {
                pick = i;
                break;
            }
            if g.plots[i].state == PLOT_SEEDED {
                pick = i;
            }
        }
        pick
    };
    g.interact_plot(idx);
    g.write_render_buf();
}

#[no_mangle]
pub extern "C" fn fish_interact() {
    let g = game_mut();
    g.fish_action();
    g.write_render_buf();
}

#[no_mangle]
pub extern "C" fn build_place(shape_id: u32, color_id: u32) {
    let g = game_mut();
    g.build_place(shape_id, color_id);
    g.write_render_buf();
}

#[no_mangle]
pub extern "C" fn paint_add(primary_id: u32) {
    let g = game_mut();
    g.paint_add_color(primary_id);
    g.write_render_buf();
}

#[no_mangle]
pub extern "C" fn npc_interact(npc_id: i32) {
    let g = game_mut();
    let id = if npc_id >= 0 && (npc_id as usize) < NPC_COUNT {
        npc_id as usize
    } else if g.nearest_npc >= 0 {
        g.nearest_npc as usize
    } else {
        return;
    };
    g.interact_npc(id);
    g.write_render_buf();
}

#[no_mangle]
pub extern "C" fn get_render_buf_ptr() -> *const f32 {
    (&raw const RENDER_BUF) as *const f32
}

#[no_mangle]
pub extern "C" fn get_render_buf_len() -> usize {
    RENDER_BUF_LEN
}

#[no_mangle]
pub extern "C" fn get_event_buf_ptr() -> *const u32 {
    (&raw const EVENT_BUF) as *const u32
}
