export type SpecialAbilityType =
  | 'requirement_change'
  | 'wrong_turn_boost'
  | 'wfh_mode'
  | 'calm_the_chaos'
  | 'smart_bakchodi'
  | 'vibe_check'
  | 'late_night_fix'
  | 'cxo_shield'
  | 'silent_observation'
  | 'leave_approved'
  | 'codex_prompt_attack'
  | 'iit_logic_burst'
  | 'hidden_listener'
  | 'my_rule_my_kingdom'
  | 'cursed_reel_drop'
  | 'i_dont_care_mode'
  | 'default_special';

export interface CharacterStats {
  health: number;
  speed: number;
  damage: number;
  fireRate: number;
  bulletSpeed: number;
  specialCooldown: number;
}

export interface CharacterDefinition {
  id: string;
  name: string;
  teamId: string;
  roleTitle: string;
  description: string;
  tankStyle: string;
  mainWeapon: string;
  mainWeaponEffect: string;
  specialAbility: string;
  specialAbilityType: SpecialAbilityType;
  specialEffect: string;
  weakness: string;
  announcement: string;
  failAnnouncement?: string;
  stats: CharacterStats;
  colorAccent: string;
}

export const CHARACTERS: CharacterDefinition[] = [
  // ─── PRODUCT TEAM ──────────────────────────────────────────────
  {
    id: 'rohit',
    name: 'Rohit',
    teamId: 'product',
    roleTitle: 'Chaos Product Head',
    description: 'Drops random ideas and changes direction mid-battle.',
    tankStyle: 'Chaotic PRD tank with sticky notes and warning lights',
    mainWeapon: 'Random PRD Missile',
    mainWeaponEffect: 'Normal bullet with slightly random direction spread.',
    specialAbility: 'Requirement Change',
    specialAbilityType: 'requirement_change',
    specialEffect: 'Nearby enemy controls get reversed for 3 seconds.',
    weakness: "Bullet direction has a small random spread — can't always predict exact path.",
    announcement: 'New requirement dropped. Nobody knows why.',
    stats: { health: 100, speed: 180, damage: 25, fireRate: 1.0, bulletSpeed: 490, specialCooldown: 18 },
    colorAccent: '#fbbf24',
  },
  {
    id: 'mahima',
    name: 'Mahima',
    teamId: 'product',
    roleTitle: 'Rookie Biker Scout',
    description: 'Fast, energetic, sometimes confused, but somehow finds shortcuts.',
    tankStyle: 'Bike-style mini tank',
    mainWeapon: 'Confusion Smoke Shot',
    mainWeaponEffect: 'Creates small smoke/fog visual for 2 seconds.',
    specialAbility: 'Wrong Turn Boost',
    specialAbilityType: 'wrong_turn_boost',
    specialEffect: 'Gets sudden speed boost and dodge frames for 2 seconds.',
    weakness: 'Low armor — takes 20% more damage.',
    announcement: 'Wrong turn taken. Somehow it worked.',
    stats: { health: 75, speed: 255, damage: 20, fireRate: 1.2, bulletSpeed: 500, specialCooldown: 14 },
    colorAccent: '#fb923c',
  },
  {
    id: 'vanshika',
    name: 'Vanshika',
    teamId: 'product',
    roleTitle: 'WFH Remote Drone',
    description: 'Remote player energy. Hard to catch.',
    tankStyle: 'Small floating drone tank',
    mainWeapon: 'Remote Ping Shot',
    mainWeaponEffect: 'Long-range fast bullet.',
    specialAbility: 'Work From Home Mode',
    specialAbilityType: 'wfh_mode',
    specialEffect: 'Becomes semi-transparent and untargetable for 2.5 seconds.',
    weakness: 'Low close-range damage bonus.',
    announcement: 'WFH mode activated. Not available physically.',
    stats: { health: 80, speed: 215, damage: 22, fireRate: 1.0, bulletSpeed: 560, specialCooldown: 20 },
    colorAccent: '#f97316',
  },
  {
    id: 'violina',
    name: 'Violina',
    teamId: 'product',
    roleTitle: 'Cheerful Dynamic Operator',
    description: 'Balanced support character with calming energy.',
    tankStyle: 'Bright cheerful support tank',
    mainWeapon: 'Positive Beam',
    mainWeaponEffect: 'Normal shot.',
    specialAbility: 'Calm The Chaos',
    specialAbilityType: 'calm_the_chaos',
    specialEffect: 'Removes negative effects from nearby allies and gives small heal.',
    weakness: 'Average damage — not a solo carry.',
    announcement: 'Chaos reduced. Team morale restored.',
    stats: { health: 95, speed: 180, damage: 25, fireRate: 1.0, bulletSpeed: 500, specialCooldown: 22 },
    colorAccent: '#f472b6',
  },

  // ─── DATA SCIENCE TEAM ─────────────────────────────────────────
  {
    id: 'adit',
    name: 'Adit',
    teamId: 'data_science',
    roleTitle: 'Friendly Genius Lead',
    description: 'Smart, funny, and actually reliable.',
    tankStyle: 'Command tank with radar and analytics screen',
    mainWeapon: 'Logic Cannon',
    mainWeaponEffect: 'Accurate fast bullet.',
    specialAbility: 'Smart Bakchodi',
    specialAbilityType: 'smart_bakchodi',
    specialEffect: "For 5 seconds, Adit's team gets small speed and damage boost.",
    weakness: 'Special has longer cooldown.',
    announcement: 'Smart bakchodi converted into strategy.',
    stats: { health: 105, speed: 180, damage: 30, fireRate: 1.1, bulletSpeed: 530, specialCooldown: 24 },
    colorAccent: '#a78bfa',
  },
  {
    id: 'parul',
    name: 'Parul',
    teamId: 'data_science',
    roleTitle: 'Vibe Radar Specialist',
    description: 'Friendly, happy-go-lucky, but still searching for the right target.',
    tankStyle: 'Radar tank with heart/vibe scanner theme',
    mainWeapon: 'Vibe Pulse',
    mainWeaponEffect: 'Medium range pulse shot.',
    specialAbility: 'Vibe Check',
    specialAbilityType: 'vibe_check',
    specialEffect: 'Reveals nearby hidden enemies and marks them for 5 seconds.',
    weakness: 'Bullet sometimes tracks nearest enemy instead of aimed direction.',
    announcement: 'Vibe check complete. Suspicious energy detected.',
    stats: { health: 90, speed: 180, damage: 25, fireRate: 1.0, bulletSpeed: 500, specialCooldown: 18 },
    colorAccent: '#ec4899',
  },
  {
    id: 'adjay',
    name: 'Adjay',
    teamId: 'data_science',
    roleTitle: 'Frustrated Late Night Fixer',
    description: 'Smart problem solver who gets stronger when chaos increases.',
    tankStyle: 'Heavy repair-combat tank',
    mainWeapon: 'Frustration Laser',
    mainWeaponEffect: 'High damage straight shot.',
    specialAbility: 'Late Night Fix',
    specialAbilityType: 'late_night_fix',
    specialEffect: 'Restores own health or nearby ally health by 30%.',
    weakness: "Gets visually agitated when stunned — can't use special while stressed.",
    announcement: 'Adjay has lost patience.',
    stats: { health: 115, speed: 155, damage: 35, fireRate: 0.8, bulletSpeed: 510, specialCooldown: 25 },
    colorAccent: '#7c3aed',
  },
  {
    id: 'sajal',
    name: 'Sajal',
    teamId: 'data_science',
    roleTitle: 'Gym Bro Disciple',
    description: 'Strong armor, protein energy, mysterious CXO connection.',
    tankStyle: 'Muscular armored tank',
    mainWeapon: 'Protein Grenade',
    mainWeaponEffect: 'Small area explosion on impact.',
    specialAbility: 'CXO Shield',
    specialAbilityType: 'cxo_shield',
    specialEffect: 'Blocks all incoming damage for 3 seconds.',
    weakness: 'Slower movement than average.',
    announcement: 'CXO reference activated. Damage ignored.',
    stats: { health: 130, speed: 130, damage: 30, fireRate: 0.9, bulletSpeed: 500, specialCooldown: 26 },
    colorAccent: '#6d28d9',
  },
  {
    id: 'srijan',
    name: 'Srijan',
    teamId: 'data_science',
    roleTitle: 'Silent Guitar Observer',
    description: 'Quiet, new, observant, and surprisingly useful.',
    tankStyle: 'Stealth tank with guitar sticker',
    mainWeapon: 'Soundwave Shot',
    mainWeaponEffect: 'Wave projectile — visually distinctive bullet.',
    specialAbility: 'Silent Observation',
    specialAbilityType: 'silent_observation',
    specialEffect: 'Turns invisible for 4 seconds and marks enemies on map.',
    weakness: 'Lowest health in the game.',
    announcement: 'Silent observer has noticed everything.',
    stats: { health: 70, speed: 215, damage: 25, fireRate: 1.0, bulletSpeed: 500, specialCooldown: 22 },
    colorAccent: '#5b21b6',
  },

  // ─── ENGINEERING TEAM ──────────────────────────────────────────
  {
    id: 'ajit',
    name: 'Ajit',
    teamId: 'engineering',
    roleTitle: 'Appreciation Commander',
    description: 'Says good work to everyone, knows things, and can approve leaves.',
    tankStyle: 'Commander tank with approval stamp icon',
    mainWeapon: 'Good Work Beam',
    mainWeaponEffect: 'Normal shot.',
    specialAbility: 'Leave Approved',
    specialAbilityType: 'leave_approved',
    specialEffect: 'Shields one nearby ally from next hit — revival shield.',
    weakness: 'Sometimes confuses ally and enemy positions.',
    announcement: 'Good work team… maybe.',
    stats: { health: 110, speed: 180, damage: 25, fireRate: 1.0, bulletSpeed: 500, specialCooldown: 28 },
    colorAccent: '#34d399',
  },
  {
    id: 'ashish',
    name: 'Ashish',
    teamId: 'engineering',
    roleTitle: 'Frontend Rage Designer',
    description: 'Pixel-perfect frontend tank. Destroys ugly UI and broken layouts.',
    tankStyle: 'Neon UI tank with gradient glow',
    mainWeapon: 'Pixel Perfect Blaster',
    mainWeaponEffect: 'Fast clean bullets.',
    specialAbility: 'Codex Prompt Attack',
    specialAbilityType: 'codex_prompt_attack',
    specialEffect: 'Fires a massive laser beam straight ahead for 1 second.',
    weakness: 'Near ugly zones (server room), movement slows from rage.',
    announcement: 'Ugly UI detected. Immediate redesign required.',
    stats: { health: 95, speed: 215, damage: 35, fireRate: 1.3, bulletSpeed: 560, specialCooldown: 24 },
    colorAccent: '#06b6d4',
  },
  {
    id: 'satyendra',
    name: 'Satyendra',
    teamId: 'engineering',
    roleTitle: 'Confused IITian',
    description: 'Smart but occasionally overthinks simple problems.',
    tankStyle: 'Tech tank with question mark antenna',
    mainWeapon: 'Overthinking Missile',
    mainWeaponEffect: 'Projectile starts curved then straightens — unpredictable.',
    specialAbility: 'IIT Logic Burst',
    specialAbilityType: 'iit_logic_burst',
    specialEffect: 'Clears all bullets in a radius — freezes incoming projectiles.',
    weakness: 'Small random pause after using special (thinking animation).',
    announcement: 'IIT logic deployed. Everyone is confused but it worked.',
    stats: { health: 90, speed: 180, damage: 28, fireRate: 1.0, bulletSpeed: 500, specialCooldown: 20 },
    colorAccent: '#38bdf8',
  },
  {
    id: 'sparsh',
    name: 'Sparsh',
    teamId: 'engineering',
    roleTitle: 'Silent Backend Listener',
    description: 'Quiet, barely speaks, but listens to every conversation.',
    tankStyle: 'Dark stealth backend tank',
    mainWeapon: 'Silent API Shot',
    mainWeaponEffect: 'Fast silent bullet with minimal visual.',
    specialAbility: 'Hidden Listener',
    specialAbilityType: 'hidden_listener',
    specialEffect: 'Can see all enemy positions through walls for 5 seconds.',
    weakness: 'No team communication bonus — lowest team synergy.',
    announcement: 'Silent listener has logged everything.',
    stats: { health: 85, speed: 215, damage: 28, fireRate: 1.1, bulletSpeed: 600, specialCooldown: 21 },
    colorAccent: '#0ea5e9',
  },
  {
    id: 'uddeshya',
    name: 'Uddeshya',
    teamId: 'engineering',
    roleTitle: 'Backend Rulemaker',
    description: 'Knows things, wants to establish rules, gets challenged by everyone.',
    tankStyle: 'Fortress-style backend tank',
    mainWeapon: 'Rule Cannon',
    mainWeaponEffect: 'Heavy slow bullet with high damage.',
    specialAbility: 'My Rule My Kingdom',
    specialAbilityType: 'my_rule_my_kingdom',
    specialEffect: 'Slows all enemies in a large radius for 5 seconds.',
    weakness: 'If hit by 3 enemies rapidly, ego shield breaks — stunned 1 second.',
    announcement: 'New backend rule created. Everyone is annoyed.',
    stats: { health: 125, speed: 150, damage: 32, fireRate: 0.9, bulletSpeed: 420, specialCooldown: 27 },
    colorAccent: '#22c55e',
  },
  {
    id: 'priyanshu',
    name: 'Priyanshu',
    teamId: 'engineering',
    roleTitle: 'AI Reel Tank',
    description: 'Uses AI, sends cursed reels, works well but sometimes gets blocked.',
    tankStyle: 'AI-powered tank with reel icon and glowing AI core',
    mainWeapon: 'AI Generated Missile',
    mainWeaponEffect: 'High damage projectile with slight random aim error.',
    specialAbility: 'Cursed Reel Drop',
    specialAbilityType: 'cursed_reel_drop',
    specialEffect:
      'Stuns nearby enemies for 2.5 seconds. 20% chance of CORS Error: tank freezes 1.5s instead.',
    weakness: 'CORS Error: 20% chance special fails spectacularly.',
    announcement: 'Cursed reel deployed. Productivity reduced.',
    failAnnouncement: "CORS blocked Priyanshu's AI attack.",
    stats: { health: 90, speed: 180, damage: 38, fireRate: 1.0, bulletSpeed: 510, specialCooldown: 20 },
    colorAccent: '#4ade80',
  },
  {
    id: 'nitish',
    name: 'Nitish',
    teamId: 'engineering',
    roleTitle: 'Notice Period Legend',
    description: 'Silent, intelligent, helpful, but now in notice-period no-pressure mode.',
    tankStyle: 'Calm legendary backend tank',
    mainWeapon: 'Silent Carry Shot',
    mainWeaponEffect: 'Slow but powerful bullet.',
    specialAbility: "I Don't Care Mode",
    specialAbilityType: 'i_dont_care_mode',
    specialEffect:
      'Immune to stuns, confusion, slow, and pressure effects for 5 seconds. Also gains minor speed boost.',
    weakness: 'Starts slightly slow — ramps up when team is losing.',
    announcement: 'Notice period mode activated. Pressure ignored.',
    stats: { health: 105, speed: 155, damage: 35, fireRate: 0.9, bulletSpeed: 380, specialCooldown: 26 },
    colorAccent: '#86efac',
  },
];

export const getCharacter = (id: string): CharacterDefinition | undefined =>
  CHARACTERS.find((c) => c.id === id);

export const getCharactersByTeam = (teamId: string): CharacterDefinition[] =>
  CHARACTERS.filter((c) => c.teamId === teamId);
