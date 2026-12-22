// Maps, items and enemies, carried over from the Java game in src/game.
// Health, hit chances and spawn rates are retuned here so that a full run
// takes minutes. Change the numbers in this file to rebalance the game.

export const PLAYER = { hp: 500, mana: 100, strength: 5, start: { map: 'gravesite', x: 7, y: 4 } };

export const MAPS = {
    gravesite: {
        name: 'Gravesite Plain',
        rows: [
            '..........~~~~~~~...~~~~~~~......~...........',
            '~..........~~~~~....~~~~~~...................',
            '~~.........~~~~.....~~~~~~...................',
            '~~~..#####..~~.....~~~~~~~...................',
            '~~~..#___#........~~~~~~~~~..................',
            '~~~..#___#.......~~~~~~.~~~..................',
            '~~~..##_##......~~~~~~.......................',
            '~~~~...........~~~~~~~...........~~..........',
            '~~~~~.........~~~~~~~~.......~~~~~~~.........',
            '~~~~~~.......~~~~~~~~~~.....~~~~~~~~.........',
        ],
        actors: [['golem', 15, 4], ['trader', 6, 4]],
        items: [
            ['sword', 10, 7], ['knifeLifesteal', 9, 7], ['knifeQuickstep', 10, 9],
            ['flaskHealing', 8, 8], ['flaskRejuvenation', 8, 7],
            ['blastToken', 17, 7], ['stunToken', 7, 7], ['arrowToken', 10, 1],
            ['fragment', 8, 5], ['fragment', 5, 7], ['fragment', 10, 6], ['fragment', 10, 5], ['fragment', 8, 2],
        ],
        gates: [{
            x: 44, y: 4,
            to: [
                { map: 'belurat', x: 16, y: 5, label: 'Travel to Belurat' },
                { map: 'sewers', x: 1, y: 4, label: 'Travel to the Sewers' },
            ],
        }],
        graves: [],
    },
    belurat: {
        name: 'Belurat, Tower Settlement',
        rows: [
            '###########........................##########',
            '#____#____#......................._____#____#',
            '#____#_.._#.#...~~~.......~~~....#____#____##',
            '###_~~____###...~~~..~~~..~~~...####______###',
            '###...____###..~~~~..~~~~..~~~...######_____#',
            '##~~###..####..~~~...~~~.....~~~..####..#####',
            '##__.....####..~~~.~~~~~..~~~....#####____###',
            '###..##..##.#..~~..~~~~~..~~~~....####~..####',
            '#....__..__.#..~~..~~~~~~..~~....__~~~~######',
            '###########....................##############',
        ],
        actors: [],
        items: [],
        gates: [
            { x: 22, y: 6, to: [{ map: 'gravesite', x: 43, y: 4, label: 'Return to Gravesite Plain' }] },
            { x: 20, y: 1, to: [{ map: 'stage', x: 8, y: 4, label: 'Enter Stage Front (boss)' }] },
        ],
        graves: [[9, 6], [15, 9], [20, 3]].map(([x, y]) => ({ x, y, spawns: 'spirit', chance: 6, limit: 4 })),
    },
    sewers: {
        name: 'Belurat Sewers',
        rows: [
            '##++++++#####++++++++~~~~~++++',
            '##+++++++###+++++++++~~~~~++++',
            '##++++++++++++++++++~~~~~~~++~',
            '###+++++++++++++++.~~~~~~~~.~~',
            '~~~~~.+++++~~~++++~~~~~~~~~..~',
            '~~~~~~~~~~~~~~~++++~~~~+++~...',
            '~~~~+~~~~~~~~~~+++++~~~~~~~###',
            '+~~~~++####~~~~~++++##.~++~###',
            '++~~+++#####~~~~~++###++~~~###',
            '+~~++++######~~~~++###++~~~###',
        ],
        actors: [],
        // Not in the Java game: a reason to brave the poison.
        items: [['fragment', 29, 5], ['fragment', 12, 2], ['crimsonTear', 22, 7]],
        gates: [{ x: 1, y: 5, to: [{ map: 'gravesite', x: 43, y: 4, label: 'Return to Gravesite Plain' }] }],
        graves: [[20, 8], [17, 6], [10, 9]].map(([x, y]) => ({ x, y, spawns: 'manfly', chance: 5, limit: 4 })),
    },
    stage: {
        name: 'Stage Front',
        rows: [
            '#################',
            '#~~~..........~~#',
            '#~~~...........~#',
            '#~~.............#',
            '#............~~~#',
            '#..........~~~~~#',
            '#######...#######',
        ],
        actors: [['lion', 5, 2]],
        items: [],
        gates: [], // One opens when the Dancing Lion falls.
        graves: [],
    },
};

// `hit` is the chance to land a blow, in percent.
export const WEAPONS = {
    fist: { name: 'Bare fists', verb: 'punch', damage: 25, hit: 50 },
    sword: { name: 'Short Sword', verb: 'stab', damage: 100, hit: 75, strength: 10, art: 'memento', info: 'Memento: costs 5 health a hit. May save your stats, and may later restore them.' },
    knifeLifesteal: { name: 'Great Knife (Lifesteal)', verb: 'slice', damage: 60, hit: 75, strength: 5, art: 'lifesteal', info: 'Lifesteal: each hit spends 10 mana to heal 20.' },
    knifeQuickstep: { name: 'Great Knife (Quickstep)', verb: 'slice', damage: 60, hit: 75, strength: 5, art: 'quickstep', info: 'Quickstep: each hit spends 10 mana to step out of reach.' },
    furnaceEngine: { name: 'Furnace Engine', verb: 'scorch', damage: 100, hit: 90, art: 'stomp', info: 'Stomp: may send out a shockwave that burns everything around you.' },
    beastHead: { name: 'Divine Beast Head', verb: 'maul', damage: 150, hit: 90, art: 'divine', info: 'Divine power: calls wind, frost or lightning.' },
};

export const ITEMS = {
    flaskHealing: { name: 'Flask of Healing', charges: 5, heal: 150, short: '+150 health', info: 'Restores 150 health.' },
    flaskRejuvenation: { name: 'Flask of Rejuvenation', charges: 3, mana: 100, short: '+100 mana', info: 'Restores 100 mana.' },
    fragment: { name: 'Shadow Fragment', short: 'full health, +5 strength', info: 'Refills health and mana, and raises their maximum. Adds 5 strength.' },
    crimsonTear: { name: 'Crimson Tear', short: '+30 health for 5 turns', info: 'Heals 30 health a turn for 5 turns.' },
    blastToken: { name: 'Blast Token', token: true, short: 'knock back 3 tiles', info: 'Hurls enemies next to you 3 tiles back. One use.' },
    stunToken: { name: 'Stun Token', token: true, short: 'stun for 3 turns', info: 'Stuns enemies next to you for 3 turns. One use.' },
    arrowToken: { name: 'Arrow Token', token: true, short: 'hit all within 3 tiles', info: 'Hits every enemy within 3 tiles. One use.' },
    remembranceGolem: { name: 'Remembrance of the Furnace Golem', keepsake: true, info: 'The Suspicious Trader wants this.' },
    remembranceLion: { name: 'Remembrance of the Dancing Lion', keepsake: true, info: 'The Suspicious Trader wants this.' },
};

export const itemInfo = kind => WEAPONS[kind] ?? ITEMS[kind];

export const ENEMIES = {
    golem: { name: 'Furnace Golem', hp: 700, damage: 100, hit: 25, verb: 'stomps', boss: true, chases: true, drops: 'remembranceGolem', fireproof: true },
    lion: { name: 'Dancing Lion', hp: 1800, damage: 120, hit: 50, verb: 'bites', boss: true, chases: true, alert: true, drops: 'remembranceLion' },
    spirit: { name: 'Spirit', hp: 100, damage: 25, hit: 50, verb: 'punches' },
    manfly: { name: 'Man Fly', hp: 50, damage: 25, hit: 25, verb: 'stings', chases: true },
    scarab: { name: 'Scarab', hp: 25, peaceful: true, drops: 'crimsonTear' },
    trader: { name: 'Suspicious Trader', hp: 9999, peaceful: true, still: true },
};

export const TRADES = [
    { give: 'remembranceGolem', get: 'furnaceEngine', effect: 'healing' },
    { give: 'remembranceLion', get: 'beastHead', effect: 'mana' },
];

// Odds of the lion's next power, given its current one.
export const DIVINE = {
    wind: { frost: 30, lightning: 70 },
    frost: { wind: 100 },
    lightning: { frost: 40, wind: 40, lightning: 20 },
};
