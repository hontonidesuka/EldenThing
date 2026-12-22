// Run with: node --test web/tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, newItem } from '../js/game.js';
import { menuOptions } from '../js/menu.js';
import { MAPS, itemInfo } from '../js/data.js';

/** A repeatable random number generator. */
export function seeded(seed) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const always = () => 0; // every hit lands
const never = () => 0.999; // every hit misses

const place = (game, x, y) => Object.assign(game.player, { x, y });
const find = (game, kind) => game.map.actors.find(a => a.kind === kind);

test('maps are rectangular and everything stands on open ground', () => {
    for (const [id, map] of Object.entries(MAPS)) {
        for (const row of map.rows) assert.equal(row.length, map.rows[0].length, id);
        const open = (x, y, what) => assert.ok(map.rows[y]?.[x] && map.rows[y][x] !== '#', `${id} ${what} at ${x},${y}`);
        for (const [kind, x, y] of map.items) {
            assert.ok(itemInfo(kind), kind);
            open(x, y, kind);
        }
        for (const [kind, x, y] of map.actors) open(x, y, kind);
        for (const gate of map.gates) {
            open(gate.x, gate.y, 'gate');
            for (const to of gate.to) assert.notEqual(MAPS[to.map].rows[to.y][to.x], '#', to.label);
        }
    }
});

test('walls block, and moving into one costs no turn', () => {
    const game = new Game(never);
    assert.equal(game.move(0, -1), false);
    assert.equal(game.turn, 0);
});

test('enemies cannot step indoors', () => {
    const game = new Game();
    assert.equal(game.canEnter(game.map, 8, 4, find(game, 'golem')), false);
    assert.equal(game.canEnter(game.map, 8, 4, game.player), true);
});

test('the short sword needs 10 strength, which one fragment gives', () => {
    const game = new Game(never);
    place(game, 10, 7);
    game.pickUp();
    assert.equal(game.player.weapon, 'fist');
    game.give(newItem('fragment'));
    game.use(0);
    game.pickUp();
    assert.equal(game.player.weapon, 'sword');
});

test('killing the golem drops a remembrance that buys the Furnace Engine', () => {
    const game = new Game(always);
    const golem = find(game, 'golem');
    game.hurt(golem, golem.hp);
    place(game, golem.x, golem.y);
    game.pickUp();
    place(game, 7, 5);
    const trade = game.contextActions().find(a => a.type === 'trade');
    game.interact(trade);
    assert.ok(game.player.inventory.some(i => i.kind === 'furnaceEngine'));
    assert.ok(!game.player.inventory.some(i => i.kind === 'remembranceGolem'));
});

test('frost on water makes you drop everything, and you can pick it up again', () => {
    const game = new Game(never);
    game.travel({ map: 'stage', x: 13, y: 4 });
    game.give(newItem('sword'));
    game.player.weapon = 'sword';
    game.divinePower('frost', find(game, 'lion'), game.player);
    assert.equal(game.player.inventory.length, 0);
    assert.equal(game.player.weapon, 'fist');
    game.player.strength = 10;
    game.interact(game.contextActions().find(a => a.type === 'pickup'));
    assert.equal(game.player.weapon, 'sword');
});

test('the scarab boost wears off cleanly', () => {
    const game = new Game(never);
    game.addEffect(game.player, 'boosted', 2);
    assert.equal(game.player.maxHp, 530);
    game.tickEffects(game.player);
    game.tickEffects(game.player);
    assert.deepEqual([game.player.maxHp, game.player.hp, game.player.maxMana, game.player.mana], [500, 500, 100, 100]);
});

test('beating the lion wins and opens a way back', () => {
    const game = new Game(never);
    game.travel({ map: 'stage', x: 8, y: 4 });
    assert.equal(game.map.gates.length, 0);
    game.hurt(find(game, 'lion'), 9999);
    assert.equal(game.won, true);
    assert.equal(game.map.gates.length, 1);
});

test('dying lets you rise with your things and restores the boss', () => {
    const game = new Game(never);
    game.give(newItem('sword'));
    game.travel({ map: 'stage', x: 8, y: 4 });
    const lion = find(game, 'lion');
    game.hurt(lion, 100);
    game.hurt(game.player, 9999);
    assert.equal(game.dead, true);
    assert.equal(game.move(1, 0), false);
    game.rise();
    assert.equal(game.map.id, 'gravesite');
    assert.equal(game.player.hp, game.player.maxHp);
    assert.equal(game.player.inventory.length, 1);
    assert.equal(lion.hp, lion.maxHp);
});

test('a list of actions is offered only while an enemy is close', () => {
    const game = new Game(always);
    assert.equal(game.threats().length, 0, 'the trader is no threat');
    const golem = find(game, 'golem');
    place(game, golem.x - 1, golem.y);
    game.give(newItem('stunToken'));
    game.give(newItem('knifeLifesteal'));
    const labels = page => menuOptions(game, page).map(o => o.label);
    assert.deepEqual(labels('main'), ['Attack Furnace Golem', 'Use an item', 'Change weapon', 'Move', 'Wait']);
    assert.deepEqual(labels('items'), ['Stun Token', 'Back']);
    assert.ok(!labels('move').includes('Right'));
    menuOptions(game, 'main')[0].run();
    assert.equal(golem.hp, golem.maxHp - 25);
});

// A simple bot: gathers the yard, then fights each boss. It checks that the
// game can be finished, and roughly how hard it is.
function playThrough(seed) {
    const game = new Game(seeded(seed));
    const { player } = game;
    const slot = kind => player.inventory.findIndex(i => i.kind === kind && i.charges !== 0);

    const step = (x, y) => {
        const from = `${player.x},${player.y}`;
        const seen = new Map([[from, null]]);
        const queue = [[player.x, player.y]];
        while (queue.length) {
            const [cx, cy] = queue.shift();
            if (cx === x && cy === y) {
                let at = `${cx},${cy}`;
                while (seen.get(at) && seen.get(at) !== from) at = seen.get(at);
                const [nx, ny] = at.split(',').map(Number);
                return game.move(nx - player.x, ny - player.y);
            }
            for (const p of game.neighbours({ x: cx, y: cy })) {
                const id = `${p.x},${p.y}`;
                const goal = p.x === x && p.y === y;
                if (seen.has(id) || !(goal ? game.inside(game.map, p.x, p.y) : game.canEnter(game.map, p.x, p.y, player))) continue;
                seen.set(id, `${cx},${cy}`);
                queue.push([p.x, p.y]);
            }
        }
        return game.wait();
    };
    const survive = () => {
        if (player.hp > 200) return false;
        for (const kind of ['flaskHealing', 'fragment', 'crimsonTear']) if (slot(kind) >= 0) return game.use(slot(kind));
        return false;
    };
    const until = (done, act) => {
        for (let i = 0; i < 600 && !game.dead && !done(); i++) if (!survive()) act();
    };
    const goTo = (x, y) => until(() => player.x === x && player.y === y, () => step(x, y));
    const fight = kind => until(() => game.slain.has(kind), () => {
        const enemy = find(game, kind);
        if (enemy) step(enemy.x, enemy.y);
    });

    for (const [x, y] of [[8, 5], [7, 7], [8, 7], [9, 7], [8, 8], [10, 6], [10, 5]]) goTo(x, y);
    if (!game.dead) game.use(slot('fragment'));
    goTo(10, 7);
    if (slot('sword') >= 0 && player.weapon !== 'sword') game.use(slot('sword'));
    fight('golem');
    const golemTurns = game.turn;
    if (game.dead) return { game, golemTurns };
    const drop = [...game.map.items].find(([, pile]) => pile.some(i => i.kind === 'remembranceGolem'));
    if (drop) goTo(...drop[0].split(',').map(Number));
    goTo(7, 5);
    game.interact(game.contextActions().find(a => a.type === 'trade'));
    if (slot('furnaceEngine') >= 0) game.use(slot('furnaceEngine'));
    game.travel({ map: 'stage', x: 8, y: 4 });
    fight('lion');
    return { game, golemTurns };
}

test('a plain bot can finish the game, but not every time', () => {
    const runs = Array.from({ length: 200 }, (_, seed) => playThrough(seed));
    const golem = runs.filter(r => r.game.slain.has('golem')).length / 2;
    const wins = runs.filter(r => r.game.won).length / 2;
    console.log(`bot beats golem ${golem}%, lion ${wins}%`);
    assert.ok(golem > 85, `golem ${golem}%`);
    assert.ok(wins > 25 && wins < 95, `lion ${wins}%`);
});
