// Draws the game onto a small canvas that CSS scales up. Reads the game state
// and plays its events; it never changes the rules.

import { ENEMIES, WEAPONS } from './data.js';
import { SPRITES, silhouette, makeCanvas } from './sprites.js';
import { TILE, WATER_FRAMES, mapPictures, voidColour } from './tiles.js';

const HEIGHT = 208;
const TOP = 32; // room above the map for the health bars
const MOVE_MS = 130;
const ENEMY_DELAY = 110;

const BURST = { blastToken: '#ee8a30', stunToken: '#a0e4ee', arrowToken: '#b8e08a' };
const DIVINE_COLOUR = { wind: '#c8f0d0', frost: '#c8f2ff', lightning: '#fff3a0' };

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const ease = t => 1 - (1 - t) ** 2;

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.context = canvas.getContext('2d');
        this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.reset();
        this.resize(320);
    }

    reset() {
        this.views = new Map(); // how each actor currently looks
        this.effects = [];
        this.ghosts = []; // enemies fading out
        this.shake = 0;
        this.camera = null;
        this.fade = 1;
    }

    resize(width) {
        this.canvas.width = width;
        this.canvas.height = HEIGHT;
        this.context.imageSmoothingEnabled = false;
        this.shade = this.makeShade(width);
        this.camera = null;
    }

    /** A dithered vignette, so the edges darken in pixels, not in blur. */
    makeShade(width) {
        const canvas = makeCanvas(width, HEIGHT);
        const context = canvas.getContext('2d');
        const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
        context.fillStyle = '#0c0912';
        for (let y = 0; y < HEIGHT; y += 2) {
            for (let x = 0; x < width; x += 2) {
                const edge = Math.hypot((x / width - 0.5) * 1.75, (y / HEIGHT - 0.5) * 1.6);
                const strength = clamp((edge - 0.82) * 1.5, 0, 0.6) * 16;
                if (strength > bayer[(y / 2 % 4) * 4 + (x / 2 % 4)]) context.fillRect(x, y, 2, 2);
            }
        }
        return canvas;
    }

    view(actor) {
        if (!this.views.has(actor.id)) {
            this.views.set(actor.id, { x: actor.x, y: actor.y, kind: actor.kind, left: false, born: 0 });
        }
        return this.views.get(actor.id);
    }

    /** Turn a batch of game events into animations. Returns how long they block input. */
    play(events, game, now) {
        let delay = 0;
        let enemyActed = false;
        for (const event of events) {
            const start = now + delay;
            const view = this.views.get(event.id);
            switch (event.type) {
                case 'enemyPhase':
                    delay = ENEMY_DELAY;
                    break;
                case 'move':
                    if (!view) break;
                    (view.moves ??= []).push({ ...event, start });
                    if (event.to.x !== event.from.x) view.left = event.to.x < event.from.x;
                    break;
                case 'attack':
                    if (!view) break;
                    view.lunge = { start, dx: event.x - view.x, dy: event.y - view.y };
                    this.effects.push({ type: 'slash', x: event.x, y: event.y, start: start + 60, life: 160 });
                    if (delay) enemyActed = true;
                    break;
                case 'bump':
                    view.lunge = { start, dx: event.dx * 0.5, dy: event.dy * 0.5 };
                    break;
                case 'hurt':
                    if (view) view.flash = start + 60;
                    this.float(event, event.amount, event.player ? '#ff6a5e' : '#fff4cf', start + 60);
                    if (event.player) this.shake = Math.max(this.shake, event.amount >= 50 ? 5 : 2);
                    this.spray(event, event.player ? '#d43d3a' : '#f4cb52', 5, start + 60);
                    break;
                case 'heal':
                    this.float(event, `+${event.amount}`, '#8fe08a', start);
                    break;
                case 'miss':
                    this.float(event, 'miss', '#c4c6d0', start + 60);
                    break;
                case 'pickup':
                case 'sparkle':
                    this.spray(event, event.colour === 'mana' ? '#7db1f4' : '#f4cb52', 10, start);
                    break;
                case 'spawn':
                    this.spray(event, '#c4c6d0', 8, start);
                    break;
                case 'burst':
                    this.ring(event, BURST[event.kind], event.kind === 'arrowToken' ? 56 : 28, start);
                    this.shake = Math.max(this.shake, 3);
                    break;
                case 'shockwave':
                    this.ring(event, '#ee8a30', 30, start);
                    this.shake = 7;
                    break;
                case 'divine':
                    this.effects.push({ type: 'divine', power: event.power, x: event.x, y: event.y, start, life: 420 });
                    break;
                case 'die':
                    if (view) this.ghosts.push({ ...view, start: start + 120 });
                    this.views.delete(event.id);
                    break;
                case 'travel':
                    this.views.clear();
                    this.effects = [];
                    this.ghosts = [];
                    this.camera = null;
                    this.fade = 1;
                    break;
            }
        }
        for (const actor of game.map.actors) this.view(actor);
        return enemyActed ? 230 : 130;
    }

    float({ x, y }, text, colour, start) {
        const stacked = this.effects.filter(e => e.type === 'text' && e.x === x && e.y === y && Math.abs(e.start - start) < 250).length;
        this.effects.push({ type: 'text', x, y, text: String(text), colour, start, life: 750, lift: stacked * 9 });
    }

    ring({ x, y }, colour, size, start) {
        this.effects.push({ type: 'ring', x, y, colour, size, start, life: 360 });
    }

    spray({ x, y }, colour, count, start) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 10 + Math.random() * 22;
            this.effects.push({
                type: 'speck', x, y, colour, start, life: 300 + Math.random() * 250,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 14,
            });
        }
    }

    /** Which map tile is under a point on the canvas. */
    tileAt(canvasX, canvasY) {
        return { x: Math.floor((canvasX + this.camera.x) / TILE), y: Math.floor((canvasY + this.camera.y) / TILE) };
    }

    draw(game, now) {
        const { context, canvas } = this;
        const { map, player } = game;
        const width = canvas.width;

        for (const actor of map.actors) this.updateView(this.view(actor), actor, now);

        const focus = this.view(player);
        const mapWidth = map.width * TILE;
        const mapHeight = map.height * TILE;
        const target = {
            x: mapWidth <= width ? (mapWidth - width) / 2 : clamp(focus.x * TILE + 8 - width / 2, 0, mapWidth - width),
            y: mapHeight < 160 ? (mapHeight - HEIGHT) / 2 - 4 : -TOP,
        };
        if (!this.camera) this.camera = target;
        this.camera.x += (target.x - this.camera.x) * 0.18;
        this.camera.y = target.y;

        this.shake = this.calm ? 0 : this.shake * 0.88;
        const jolt = () => (this.shake > 0.4 ? Math.round((Math.random() - 0.5) * 2 * this.shake) : 0);

        context.setTransform(1, 0, 0, 1, 0, 0);
        context.globalAlpha = 1;
        context.fillStyle = voidColour(map.id);
        context.fillRect(0, 0, width, HEIGHT);
        context.translate(-Math.round(this.camera.x) + jolt(), -Math.round(this.camera.y) + jolt());

        // A ledge below the map gives the land some thickness.
        const picture = mapPictures(map)[Math.floor(now / 260) % WATER_FRAMES];
        context.fillStyle = '#00000070';
        context.fillRect(3, 6, mapWidth, mapHeight);
        context.drawImage(picture, 0, 0);
        for (let i = 0; i < 3; i++) {
            context.globalAlpha = 0.5 - i * 0.15;
            context.drawImage(picture, 0, mapHeight - 4, mapWidth, 4, 0, mapHeight + i * 4, mapWidth, 4);
        }
        context.globalAlpha = 1;

        this.drawThings(game, now);
        this.drawEffects(now);

        context.setTransform(1, 0, 0, 1, 0, 0);
        this.drawMotes(map.id, width, now);
        context.drawImage(this.shade, 0, 0);
        if (player.hp / player.maxHp < 0.25 && !game.dead) {
            context.globalAlpha = 0.16 + (this.calm ? 0 : Math.sin(now / 200) * 0.06);
            context.fillStyle = '#d43d3a';
            context.fillRect(0, 0, width, HEIGHT);
        }
        this.fade = Math.max(0, this.fade - 0.05);
        if (this.fade) {
            context.globalAlpha = this.fade;
            context.fillStyle = '#0c0912';
            context.fillRect(0, 0, width, HEIGHT);
        }
        context.globalAlpha = 1;
    }

    updateView(view, actor, now) {
        const move = view.moves?.[0];
        if (!move) {
            view.x = actor.x;
            view.y = actor.y;
            view.hop = 0;
            return;
        }
        const t = clamp((now - move.start) / MOVE_MS, 0, 1);
        view.x = move.from.x + (move.to.x - move.from.x) * ease(t);
        view.y = move.from.y + (move.to.y - move.from.y) * ease(t);
        view.hop = Math.sin(t * Math.PI) * 3;
        if (t === 1) view.moves.shift();
    }

    drawThings(game, now) {
        const { map, player } = game;
        const things = [];
        const add = (y, paint) => things.push({ y, paint });

        for (const { x, y } of map.graves) add(y - 0.2, () => this.sprite('grave', x, y));
        for (const { x, y } of map.gates) {
            add(y - 0.1, () => {
                this.glow(x, y, '#f4cb52', 13 + Math.sin(now / 400) * 2);
                this.sprite('gate', x, y);
            });
        }
        for (const [spot, pile] of map.items) {
            const [x, y] = spot.split(',').map(Number);
            const bob = Math.round(Math.sin(now / 300 + x) * 1);
            add(y - 0.3, () => {
                this.glow(x, y, '#ffe9a0', 7);
                this.sprite(pile.at(-1).kind, x, y, { lift: 3 + bob });
            });
        }
        for (const spot of map.fires.keys()) {
            const [x, y] = spot.split(',').map(Number);
            add(y + 0.1, () => this.sprite(`fire${Math.floor(now / 120 + x) % 2}`, x, y, { lift: 1 }));
        }
        for (const actor of map.actors) add(this.view(actor).y, () => this.drawActor(actor, actor === player && game.dead, now));
        for (const ghost of this.ghosts) {
            const t = (now - ghost.start) / 400;
            if (t < 1) add(ghost.y, () => this.sprite(ghost.kind, ghost.x, ghost.y, { alpha: 1 - Math.max(0, t), lift: Math.max(0, t) * 8, colour: t > 0 && '#fff4cf' }));
        }
        this.ghosts = this.ghosts.filter(g => now - g.start < 400);

        things.sort((a, b) => a.y - b.y).forEach(thing => thing.paint());
    }

    drawActor(actor, fallen, now) {
        const { context } = this;
        const view = this.view(actor);
        let { x, y } = view;
        if (view.lunge) {
            const t = (now - view.lunge.start) / 160;
            if (t >= 1) view.lunge = null;
            else if (t > 0) {
                x += Math.sign(view.lunge.dx) * Math.sin(t * Math.PI) * 0.45;
                y += Math.sign(view.lunge.dy) * Math.sin(t * Math.PI) * 0.45;
                if (view.lunge.dx) view.left = view.lunge.dx < 0;
            }
        }
        const boss = ENEMIES[actor.kind]?.boss;
        context.globalAlpha = 0.35;
        context.fillStyle = '#0c0912';
        const shadow = boss ? 22 : 10;
        context.fillRect(Math.round(x * TILE + 8 - shadow / 2), Math.round(y * TILE + 13), shadow, 3);
        context.globalAlpha = 1;
        if (fallen) return;

        const floats = actor.kind === 'spirit' || actor.kind === 'manfly';
        const breathe = floats ? 2 + Math.sin(now / 180 + actor.id) * 1.5 : 0;
        const stunned = actor.effects.some(e => e.type === 'stunned');
        const flashing = view.flash && now > view.flash && now < view.flash + 110;
        this.sprite(actor.kind, x, y, {
            lift: (view.hop ?? 0) + breathe + 1,
            flip: view.left,
            alpha: actor.kind === 'spirit' ? 0.85 : 1,
            colour: flashing && '#fff4cf',
        });
        if (actor.kind === 'player' && actor.weapon !== 'fist') this.drawHeldWeapon(actor, view, x, y);

        const px = Math.round(x * TILE);
        const top = Math.round((y + 1) * TILE) - SPRITES[actor.kind].height - 5;
        if (stunned) {
            for (let i = 0; i < 3; i++) {
                const angle = now / 200 + (i * Math.PI * 2) / 3;
                context.fillStyle = '#a0e4ee';
                context.fillRect(Math.round(px + 7 + Math.cos(angle) * 7), Math.round(top + Math.sin(angle) * 2), 2, 2);
            }
        }
        if (actor.hp < actor.maxHp && !boss && actor.kind !== 'player') {
            context.fillStyle = '#15101c';
            context.fillRect(px + 1, top - 1, 14, 3);
            context.fillStyle = '#d43d3a';
            context.fillRect(px + 2, top, Math.ceil((12 * actor.hp) / actor.maxHp), 1);
        }
    }

    drawHeldWeapon(actor, view, x, y) {
        const image = SPRITES[actor.weapon];
        const { context } = this;
        const big = !WEAPONS[actor.weapon].strength;
        const side = view.left ? -1 : 1;
        context.save();
        context.translate(Math.round(x * TILE + 8 + side * 9), Math.round(y * TILE + (big ? 7 : 6) - (view.hop ?? 0)));
        context.scale(side, 1);
        context.drawImage(image, -Math.floor(image.width / 2) + 1, -Math.floor(image.height / 2));
        context.restore();
    }

    sprite(name, x, y, { lift = 0, flip = false, alpha = 1, colour = null } = {}) {
        const image = colour ? silhouette(name, colour) : SPRITES[name];
        const { context } = this;
        const left = Math.round(x * TILE + 8 - image.width / 2);
        const top = Math.round((y + 1) * TILE - image.height - lift);
        context.globalAlpha = alpha;
        if (flip) {
            context.save();
            context.translate(left + image.width, top);
            context.scale(-1, 1);
            context.drawImage(image, 0, 0);
            context.restore();
        } else {
            context.drawImage(image, left, top);
        }
        context.globalAlpha = 1;
    }

    glow(x, y, colour, size) {
        const { context } = this;
        const cx = x * TILE + 8;
        const cy = y * TILE + 9;
        context.fillStyle = colour;
        for (const scale of [1, 0.65]) {
            context.globalAlpha = 0.16;
            const r = Math.round(size * scale);
            context.fillRect(cx - r, cy - Math.round(r * 0.6), r * 2, Math.round(r * 1.2));
            context.fillRect(cx - Math.round(r * 0.6), cy - r, Math.round(r * 1.2), r * 2);
        }
        context.globalAlpha = 1;
    }

    drawEffects(now) {
        const { context } = this;
        this.effects = this.effects.filter(e => now < e.start + e.life);
        for (const e of this.effects) {
            if (now < e.start) continue;
            const t = (now - e.start) / e.life;
            const cx = e.x * TILE + 8;
            const cy = e.y * TILE + 8;
            if (e.type === 'speck') {
                context.fillStyle = e.colour;
                context.fillRect(Math.round(cx + e.vx * t), Math.round(cy + e.vy * t + 22 * t * t), t < 0.6 ? 2 : 1, t < 0.6 ? 2 : 1);
            } else if (e.type === 'ring') {
                context.fillStyle = e.colour;
                context.globalAlpha = 1 - t;
                const radius = e.size * ease(t);
                for (let i = 0; i < 40; i++) {
                    const angle = (i / 40) * Math.PI * 2;
                    context.fillRect(Math.round(cx + Math.cos(angle) * radius), Math.round(cy + Math.sin(angle) * radius), 3, 3);
                }
            } else if (e.type === 'slash') {
                context.fillStyle = '#f6efd9';
                const reach = Math.round(t * 12);
                for (let i = 0; i < 6; i++) context.fillRect(cx - 7 + reach + i - 3, cy - 7 + reach - i + 3, 2, 1);
            } else if (e.type === 'divine') {
                context.fillStyle = DIVINE_COLOUR[e.power];
                context.globalAlpha = 1 - t;
                if (e.power === 'lightning') {
                    for (const ox of [-18, 0, 18]) {
                        let bx = cx + ox;
                        for (let by = cy - 70; by < cy + 14; by += 6) {
                            bx += ((by * 7 + ox + Math.floor(t * 6) * 5) % 3) * 3 - 3;
                            context.fillRect(Math.round(bx), Math.round(by), 2, 7);
                        }
                    }
                } else {
                    for (let i = 0; i < 26; i++) {
                        const angle = i * 2.4 + t * (e.power === 'wind' ? 7 : 1);
                        const radius = 6 + i * 1.1 + t * 14;
                        context.fillRect(Math.round(cx + Math.cos(angle) * radius), Math.round(cy + Math.sin(angle) * radius * 0.7), e.power === 'wind' ? 5 : 2, e.power === 'wind' ? 1 : 2);
                    }
                }
            } else if (e.type === 'text') {
                context.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : 1;
                context.font = '10px "Jersey 10", monospace';
                context.textAlign = 'center';
                const ty = Math.round(cy - 12 - e.lift - ease(t) * 12);
                context.fillStyle = '#15101c';
                for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) context.fillText(e.text, cx + ox, ty + oy);
                context.fillStyle = e.colour;
                context.fillText(e.text, cx, ty);
            }
            context.globalAlpha = 1;
        }
    }

    /** Dust and embers drifting across the screen. */
    drawMotes(id, width, now) {
        const { context } = this;
        const time = this.calm ? 0 : now;
        context.fillStyle = { gravesite: '#f4d98a', belurat: '#d8dbe0', sewers: '#c08ad0', stage: '#ee8a30' }[id];
        for (let i = 0; i < 22; i++) {
            const x = (i * 97 + time * (0.004 + (i % 5) * 0.002) + Math.sin(time / 900 + i) * 6) % width;
            const y = HEIGHT - ((i * 53 + time * (0.005 + (i % 3) * 0.003)) % HEIGHT);
            context.globalAlpha = 0.25 + (i % 4) * 0.12;
            context.fillRect(Math.floor(x), Math.floor(y), 1, 1);
        }
        context.globalAlpha = 1;
    }
}

/** The golden tree behind the title. Painted once; only its leaves move. */
export class TitleScene {
    constructor(canvas) {
        this.canvas = canvas;
        this.context = canvas.getContext('2d');
    }

    paint(width) {
        const height = HEIGHT;
        const scene = makeCanvas(width, height);
        const context = scene.getContext('2d');
        const bands = ['#120d1d', '#1b1229', '#2a1931', '#432338', '#66343a', '#935036', '#bf7a3a'];
        const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const level = (y / 172) * (bands.length - 1) + bayer[(y % 4) * 4 + (x % 4)] / 16 - 0.5;
                context.fillStyle = bands[clamp(Math.round(level), 0, bands.length - 1)];
                context.fillRect(x, y, 1, 1);
            }
        }
        let seed = 7;
        const random = () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 3266489917 | 0) >>> 0) / 4294967296;
        for (let i = 0; i < width / 4; i++) {
            context.fillStyle = random() < 0.3 ? '#f6efd9' : '#8c7a9a';
            context.fillRect(Math.floor(random() * width), Math.floor(random() * 80), 1, 1);
        }

        const middle = Math.round(width / 2);
        const branch = (x, y, angle, length, thickness, wobble = 0.16) => {
            for (let i = 0; i < length; i++) {
                x += Math.cos(angle);
                y += Math.sin(angle);
                angle += (random() - 0.5) * wobble;
                const w = Math.max(1, Math.round(thickness * (1 - (i / length) * 0.35)));
                context.fillStyle = '#c98a34';
                context.fillRect(Math.round(x - w / 2), Math.round(y), w, 1);
                context.fillStyle = '#ffe48a';
                context.fillRect(Math.round(x - w / 4), Math.round(y), Math.max(1, Math.floor(w / 2)), 1);
            }
            if (thickness < 1.4) {
                for (let i = 0; i < 44; i++) {
                    const a = random() * Math.PI * 2;
                    const r = Math.sqrt(random()) * 17;
                    context.fillStyle = ['#fff3bf', '#f4cb52', '#f4cb52', '#dd9a3a', '#a9762c'][Math.floor(random() * 5)];
                    context.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.6), 2, 1);
                }
                return;
            }
            const forks = thickness > 6 ? 5 : 3;
            for (let i = 0; i < forks; i++) {
                const spread = (i / (forks - 1) - 0.5) * (thickness > 6 ? 2.5 : 1.6);
                branch(x, y, angle + spread, length * (0.52 + random() * 0.14), thickness * 0.44);
            }
        };
        branch(middle, 178, -Math.PI / 2, 72, 11, 0.02);

        const ridge = (base, rough, colour) => {
            context.fillStyle = colour;
            let y = base;
            for (let x = 0; x < width; x++) {
                y = clamp(y + Math.round((random() - 0.5) * rough), base - 9, base + 6);
                context.fillRect(x, y, 1, height - y);
            }
        };
        ridge(166, 3, '#4a2733');
        context.fillStyle = '#4a2733';
        for (const [offset, w, h] of [[-104, 12, 38], [-90, 8, 24], [-116, 7, 20], [96, 10, 30], [110, 14, 44], [124, 7, 22]]) {
            context.fillRect(middle + offset, 166 - h, w, h + 10);
            for (let i = 0; i < w; i += 4) context.fillRect(middle + offset + i, 164 - h, 2, 2);
        }
        ridge(180, 2, '#241526');
        ridge(194, 2, '#120d1d');
        context.drawImage(SPRITES.player, middle - 8, 162);
        for (const offset of [-64, -40, 34, 58]) context.drawImage(SPRITES.grave, middle + offset, 166);
        this.scene = scene;
    }

    draw(now, calm) {
        const { context, canvas } = this;
        if (this.scene?.width !== canvas.width) this.paint(canvas.width);
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.globalAlpha = 1;
        context.drawImage(this.scene, 0, 0);
        const time = calm ? 0 : now;
        for (let i = 0; i < 46; i++) {
            const y = 40 + ((i * 37 + time * (0.006 + (i % 4) * 0.002)) % 150);
            const x = canvas.width / 2 + Math.sin(i * 12.9) * 110 + Math.sin(time / 800 + i) * 7;
            context.fillStyle = i % 3 ? '#f4cb52' : '#fff3bf';
            context.fillRect(Math.round(x), Math.round(y), i % 5 ? 1 : 2, 1);
        }
    }
}
