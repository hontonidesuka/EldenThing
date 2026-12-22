// Paints each map's ground once per water frame, so the renderer only has to
// copy a finished picture.

import { makeCanvas } from './sprites.js';

export const TILE = 16;
export const WATER_FRAMES = 4;

const THEMES = {
    gravesite: {
        ground: ['#8f8143', '#85783e', '#9b8c49'], detail: ['#b7a452', '#6d6234', '#cdb85c'], tufts: 0.5,
        water: ['#2f5f73', '#28536a', '#6fa6ab'], bank: '#5b5230', wall: ['#8c8577', '#6a6459', '#474240'], floor: ['#7b5a3c', '#6c4e35'],
        void: '#1c1a26',
    },
    belurat: {
        ground: ['#7c7a78', '#747270', '#858380'], detail: ['#6b6a6a', '#8a8784', '#6a8060'], cobbles: true, tufts: 0.12,
        water: ['#35566f', '#2d4b64', '#7ba4b8'], bank: '#4a4a52', wall: ['#c2ab7c', '#947c54', '#4a3d30'], floor: ['#6a5667', '#5d4b5c'],
        void: '#17161f',
    },
    sewers: {
        ground: ['#4a4d46', '#434740', '#52564d'], detail: ['#353a35', '#5f6a55', '#6b7a52'], cobbles: true, tufts: 0.1,
        water: ['#2b4a45', '#25413e', '#4f7a6c'], bank: '#22302e', wall: ['#5f6a63', '#48524d', '#2c3433'], floor: ['#4a4d46', '#434740'],
        poison: ['#5a3566', '#4d2d5b', '#b07ac0'], void: '#0f1216',
    },
    stage: {
        ground: ['#7d4b38', '#734433', '#86523d'], detail: ['#5c3428', '#97614a', '#5c3428'], planks: true, tufts: 0,
        water: ['#3b4a7d', '#33406f', '#8492c8'], bank: '#4a2a26', wall: ['#8a2f3b', '#6d222f', '#3f1522'], floor: ['#7d4b38', '#734433'],
        void: '#140d14',
    },
};

export const voidColour = id => THEMES[id].void;

const hash = (x, y, salt = 0) => {
    let h = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ Math.imul(salt + 1, 2147483647);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

function paintTile(put, map, x, y, frame) {
    const theme = THEMES[map.id];
    const at = (tx, ty) => map.rows[ty]?.[tx] ?? map.rows[y][x];
    const tile = at(x, y);
    const random = salt => hash(x, y, salt);
    const spot = salt => Math.floor(random(salt) * 14) + 1;

    if (tile === '#') {
        const [top, face, dark] = theme.wall;
        const facing = at(x, y + 1) !== '#';
        put(top, 0, 0, 16, 16);
        put(face, spot(1), spot(2), 2, 1);
        put(face, spot(3), spot(4), 1, 2);
        if (at(x, y - 1) !== '#') put('#ffffff30', 0, 0, 16, 1);
        if (at(x - 1, y) !== '#') put(dark, 0, 0, 1, 16);
        if (at(x + 1, y) !== '#') put(dark, 15, 0, 1, 16);
        if (facing) {
            put(face, 0, 6, 16, 10);
            put(dark, 0, 6, 16, 1);
            put(dark, 0, 11, 16, 1);
            put(dark, 0, 15, 16, 1);
            put(dark, 4 + (x % 2) * 6, 7, 1, 4);
            put(dark, 12 - (x % 2) * 8, 12, 1, 3);
        }
        return;
    }

    if (tile === '_') {
        const [light, dark] = theme.floor;
        put(light, 0, 0, 16, 16);
        put(dark, 0, 3, 16, 1);
        put(dark, 0, 7, 16, 1);
        put(dark, 0, 11, 16, 1);
        put(dark, 0, 15, 16, 1);
        put(dark, 3 + (y % 2) * 7, 0, 1, 3);
        put(dark, 11 - (y % 2) * 7, 8, 1, 3);
        if (at(x, y - 1) === '#') put('#00000040', 0, 0, 16, 3);
        return;
    }

    const liquid = tile === '~' ? theme.water : tile === '+' ? theme.poison : null;
    if (liquid) {
        const [base, deep, shine] = liquid;
        put(base, 0, 0, 16, 16);
        put(deep, spot(5), spot(6), 4, 1);
        const drift = Math.floor(random(7) * WATER_FRAMES);
        const phase = (frame + drift) % WATER_FRAMES;
        if (tile === '~') {
            if (random(8) < 0.65) put(shine, (spot(9) + phase) % 12, spot(10), 4 - (phase % 2), 1);
            if (random(11) < 0.3) put(shine, (spot(12) + 15 - phase) % 13, spot(13), 2, 1);
        } else if (random(8) < 0.5) {
            const size = phase === 3 ? 0 : phase + 1;
            const bx = 2 + Math.floor(random(9) * 10);
            const by = 3 + Math.floor(random(10) * 9);
            if (size) {
                put(shine, bx, by, size, size);
                if (size > 1) put(base, bx + 1, by + 1, size - 2, size - 2);
            }
        }
        const dry = (dx, dy) => at(x + dx, y + dy) !== tile;
        if (dry(0, -1)) {
            put(theme.bank, 0, 0, 16, 3);
            put(deep, 0, 3, 16, 1);
        }
        if (dry(0, 1)) put(shine + '80', 0, 15, 16, 1);
        if (dry(-1, 0)) put(theme.bank, 0, 0, 1, 16);
        if (dry(1, 0)) put(theme.bank, 15, 0, 1, 16);
        return;
    }

    const [base, dark, light] = theme.ground;
    put([base, base, dark, light][Math.floor(random(1) * 4)], 0, 0, 16, 16);
    if (theme.planks) {
        put(theme.detail[0], 0, 5, 16, 1);
        put(theme.detail[0], 0, 10, 16, 1);
        put(theme.detail[0], 0, 15, 16, 1);
        put(theme.detail[0], spot(2), 0, 1, 5);
        put(theme.detail[0], spot(3), 11, 1, 4);
        put(theme.detail[1], 0, 0, 16, 1);
    }
    if (theme.cobbles) {
        put(theme.detail[0], 0, 7, 16, 1);
        put(theme.detail[0], 0, 15, 16, 1);
        put(theme.detail[0], 4 + Math.floor(random(2) * 3), 0, 1, 7);
        put(theme.detail[0], 10 + Math.floor(random(3) * 3), 8, 1, 7);
        put(theme.detail[1], 1, 0, 3, 1);
        put(theme.detail[1], 5, 8, 4, 1);
    }
    for (let i = 0; i < 3; i++) put(i % 2 ? light : dark, spot(20 + i), spot(30 + i), 2, 1);
    if (random(4) < theme.tufts) {
        const gx = 1 + Math.floor(random(5) * 11);
        const gy = 4 + Math.floor(random(6) * 8);
        put(theme.detail[1], gx, gy + 3, 4, 1);
        put(theme.detail[0], gx, gy + 1, 1, 2);
        put(theme.detail[2], gx + 1, gy - 1, 1, 4);
        put(theme.detail[0], gx + 3, gy, 1, 3);
    }
    if (at(x, y - 1) === '#') put('#00000038', 0, 0, 16, 3);
}

const painted = new Map();

/** One picture of the whole map for each water frame. */
export function mapPictures(map) {
    if (!painted.has(map.id)) {
        painted.set(map.id, Array.from({ length: WATER_FRAMES }, (_, frame) => {
            const canvas = makeCanvas(map.width * TILE, map.height * TILE);
            const context = canvas.getContext('2d');
            for (let y = 0; y < map.height; y++) {
                for (let x = 0; x < map.width; x++) {
                    const put = (colour, px, py, w, h) => {
                        context.fillStyle = colour;
                        context.fillRect(x * TILE + px, y * TILE + py, w, h);
                    };
                    paintTile(put, map, x, y, frame);
                }
            }
            return canvas;
        }));
    }
    return painted.get(map.id);
}
