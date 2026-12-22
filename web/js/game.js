// The rules of the game. No drawing and no DOM here: every action appends
// plain events to `game.events`, which the renderer plays back.

import { PLAYER, MAPS, WEAPONS, ITEMS, ENEMIES, TRADES, DIVINE, itemInfo } from './data.js';

export const DIRECTIONS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];

const key = (x, y) => `${x},${y}`;
const distance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const isPlayer = actor => actor.kind === 'player';

export class Game {
    constructor(random = Math.random) {
        this.random = random;
        this.nextId = 1;
        this.turn = 0;
        this.deaths = 0;
        this.events = [];
        this.log = [];
        this.won = false;
        this.dead = false;
        this.slain = new Set();

        this.maps = {};
        for (const [id, source] of Object.entries(MAPS)) {
            this.maps[id] = {
                id,
                name: source.name,
                width: source.rows[0].length,
                height: source.rows.length,
                rows: source.rows,
                gates: [...source.gates],
                graves: source.graves,
                items: new Map(),
                fires: new Map(),
                actors: [],
            };
            for (const [kind, x, y] of source.items) this.putItem(this.maps[id], newItem(kind), x, y);
            for (const [kind, x, y] of source.actors) this.addEnemy(this.maps[id], kind, x, y);
        }

        const { hp, mana, strength, start } = PLAYER;
        this.player = {
            id: this.nextId++, kind: 'player', name: 'Tarnished', x: start.x, y: start.y,
            hp, maxHp: hp, mana, maxMana: mana, strength,
            weapon: 'fist', inventory: [], effects: [],
        };
        this.map = this.maps[start.map];
        this.map.actors.push(this.player);
        this.say('You wake in the Gravesite Plain, unarmed.');
    }

    // ---- Helpers ----

    chance(percent) { return this.random() * 100 < percent; }
    pick(list) { return list[Math.floor(this.random() * list.length)]; }
    say(text, tone = '') { this.log.push({ text, tone, turn: this.turn }); }
    emit(type, data = {}) { this.events.push({ type, ...data }); }

    inside(map, x, y) { return x >= 0 && y >= 0 && x < map.width && y < map.height; }
    tile(map, x, y) { return this.inside(map, x, y) ? map.rows[y][x] : ' '; }
    isWater(map, x, y) { return this.tile(map, x, y) === '~'; }
    actorAt(map, x, y) { return map.actors.find(a => a.x === x && a.y === y); }

    canEnter(map, x, y, actor) {
        const tile = this.tile(map, x, y);
        if (tile === ' ' || tile === '#') return false;
        // Only the player may step indoors, so houses are safe.
        if (tile === '_' && !isPlayer(actor)) return false;
        return !this.actorAt(map, x, y);
    }

    neighbours(actor) {
        return DIRECTIONS.map(([dx, dy]) => ({ x: actor.x + dx, y: actor.y + dy }));
    }

    adjacentActors(actor) {
        return this.map.actors.filter(a => a !== actor && distance(a, actor) === 1);
    }

    /** Creatures next to the player. While there are any, you choose from a list. */
    threats() {
        return this.dead ? [] : this.adjacentActors(this.player).filter(a => a.kind !== 'trader');
    }

    freeTilesAround(centre, actor) {
        return this.neighbours(centre).filter(p => this.canEnter(this.map, p.x, p.y, actor));
    }

    addEnemy(map, kind, x, y) {
        const { name, hp, alert } = ENEMIES[kind];
        const enemy = { id: this.nextId++, kind, name, x, y, hp, maxHp: hp, effects: [], hunting: !!alert, home: { x, y } };
        if (kind === 'lion') enemy.power = 'wind';
        map.actors.push(enemy);
        return enemy;
    }

    putItem(map, item, x, y) {
        const pile = map.items.get(key(x, y)) ?? [];
        pile.push(item);
        map.items.set(key(x, y), pile);
    }

    itemsAt(x, y) { return this.map.items.get(key(x, y)) ?? []; }

    give(item) {
        const held = this.player.inventory.find(i => i.kind === item.kind);
        if (held && !item.charges) held.count += item.count;
        else if (held) held.charges += item.charges;
        else this.player.inventory.push(item);
    }

    take(kind) {
        const { inventory } = this.player;
        const index = inventory.findIndex(i => i.kind === kind);
        if (index >= 0 && --inventory[index].count <= 0) inventory.splice(index, 1);
    }

    // ---- Player actions. Each returns true if it used up a turn. ----

    move(dx, dy) {
        if (this.dead) return false;
        const { player, map } = this;
        const x = player.x + dx;
        const y = player.y + dy;
        const other = this.actorAt(map, x, y);
        if (other?.kind === 'trader') {
            this.say('"Bring me the remembrance of something mighty."', 'npc');
            this.emit('talk', { id: other.id });
            return false;
        }
        if (other) return this.attack(other);
        if (!this.canEnter(map, x, y, player)) {
            this.emit('bump', { id: player.id, dx, dy });
            return false;
        }
        this.moveActor(player, x, y);
        this.pickUp();
        return this.endTurn();
    }

    wait() {
        if (this.dead) return false;
        return this.endTurn();
    }

    attack(target) {
        const { player } = this;
        const weapon = WEAPONS[player.weapon];
        this.emit('attack', { id: player.id, x: target.x, y: target.y });
        target.hunting = true;
        if (!this.chance(weapon.hit)) {
            this.emit('miss', { x: target.x, y: target.y });
            this.say(`You miss the ${target.name}.`);
        } else {
            this.say(`You ${weapon.verb} the ${target.name} for ${weapon.damage}.`);
            this.hurt(target, weapon.damage);
            this.weaponArt(weapon.art, target);
        }
        return this.endTurn();
    }

    weaponArt(art, target) {
        const { player } = this;
        if (art === 'lifesteal' && player.mana >= 10) {
            player.mana -= 10;
            this.heal(player, 20);
        } else if (art === 'quickstep' && player.mana >= 10) {
            const escapes = this.freeTilesAround(player, player).filter(p => distance(p, target) > 1);
            if (escapes.length) {
                player.mana -= 10;
                const { x, y } = this.pick(escapes);
                this.moveActor(player, x, y);
                this.pickUp();
            }
        } else if (art === 'memento' && player.hp > 5) {
            this.hurt(player, 5);
            if (this.chance(50)) {
                player.snapshot = { hp: player.hp, mana: player.mana };
                this.say('Memento remembers how you are now.', 'magic');
            } else if (player.snapshot && player.snapshot.hp > player.hp && this.chance(50)) {
                const { hp, mana } = player.snapshot;
                this.heal(player, hp - player.hp);
                player.mana = Math.min(player.maxMana, Math.max(player.mana, mana));
                this.say('Memento restores your past self!', 'magic');
            }
        } else if (art === 'stomp' && this.chance(20)) {
            this.shockwave(player);
        } else if (art === 'divine') {
            this.divinePower(this.pick(Object.keys(DIVINE)), player, target);
        }
    }

    /** Use the item in an inventory slot. Swapping weapons is free. */
    use(slot) {
        const { player } = this;
        const item = player.inventory[slot];
        if (this.dead || !item) return false;
        const { kind } = item;
        const info = itemInfo(kind);

        if (WEAPONS[kind]) {
            player.weapon = player.weapon === kind ? 'fist' : kind;
            this.say(player.weapon === 'fist' ? `You put away the ${info.name}.` : `You wield the ${info.name}.`);
            this.emit('equip');
            return false;
        }
        if (info.keepsake) {
            this.say('The Suspicious Trader in the house would want this.', 'npc');
            return false;
        }
        if (info.token) return this.useToken(kind);
        if (item.charges === 0) {
            this.say(`The ${info.name} is empty.`);
            return false;
        }

        if (kind === 'flaskHealing') {
            if (player.hp >= player.maxHp) {
                this.say('You are already at full health.');
                return false;
            }
            item.charges--;
            this.heal(player, info.heal);
        } else if (kind === 'flaskRejuvenation') {
            if (player.mana >= player.maxMana) {
                this.say('Your mana is already full.');
                return false;
            }
            item.charges--;
            player.mana = Math.min(player.maxMana, player.mana + info.mana);
            this.emit('sparkle', { x: player.x, y: player.y, colour: 'mana' });
        } else if (kind === 'fragment') {
            player.maxHp += 50;
            player.maxMana += 25;
            player.strength += 5;
            this.heal(player, player.maxHp);
            player.mana = player.maxMana;
            this.take(kind);
            this.emit('sparkle', { x: player.x, y: player.y, colour: 'gold' });
        } else if (kind === 'crimsonTear') {
            this.addEffect(player, 'healing', 5);
            this.take(kind);
        }
        this.say(kind === 'fragment' ? `You absorb a Shadow Fragment. Strength is now ${player.strength}.` : `You use the ${info.name}.`, 'good');
        return this.endTurn();
    }

    useToken(kind) {
        const { player, map } = this;
        const reach = kind === 'arrowToken' ? 3 : 1;
        const targets = map.actors.filter(a => a !== player && a.kind !== 'trader' && distance(a, player) <= reach);
        if (!targets.length) {
            this.say(`No enemy is ${reach === 1 ? 'next to you' : 'within 3 tiles'}. You keep the token.`);
            return false;
        }
        this.take(kind);
        this.say(`The ${ITEMS[kind].name} shatters!`, 'magic');
        this.emit('burst', { x: player.x, y: player.y, kind });
        for (const target of targets) {
            target.hunting = true;
            if (kind === 'arrowToken') this.hurt(target, 50);
            if (kind === 'stunToken') this.addEffect(target, 'stunned', 3);
            if (kind === 'blastToken') this.blast(target);
        }
        return this.endTurn();
    }

    blast(target) {
        const dx = target.x - this.player.x;
        const dy = target.y - this.player.y;
        for (const steps of [3, 2, 1]) {
            const x = target.x + dx * steps;
            const y = target.y + dy * steps;
            if (this.canEnter(this.map, x, y, target)) {
                this.moveActor(target, x, y);
                break;
            }
        }
        // A blow that knocks the wind out of them, so there is time to act.
        this.addEffect(target, 'stunned', 1);
    }

    /** What the player can do from this spot, best first. */
    contextActions() {
        const { player, map } = this;
        if (this.dead) return [];
        const actions = [];
        const pile = this.itemsAt(player.x, player.y).filter(i => !this.tooWeakFor(i));
        if (pile.length) actions.push({ type: 'pickup', label: 'Pick up items' });

        const gate = map.gates.find(g => distance(g, player) <= 1);
        for (const to of gate?.to ?? []) actions.push({ type: 'travel', to, label: to.label });

        const near = this.adjacentActors(player);
        if (near.some(a => a.kind === 'trader')) {
            for (const trade of TRADES) {
                if (player.inventory.some(i => i.kind === trade.give)) {
                    actions.push({ type: 'trade', trade, label: `Trade for the ${WEAPONS[trade.get].name}` });
                }
            }
        }
        const scarab = near.find(a => a.kind === 'scarab');
        if (scarab) actions.push({ type: 'consume', target: scarab, label: 'Eat the Scarab' });
        if (this.isWater(map, player.x, player.y)) actions.push({ type: 'drink', label: 'Drink water' });
        return actions;
    }

    interact(action) {
        if (this.dead || !action) return false;
        const { player } = this;
        if (action.type === 'pickup') this.pickUp();
        if (action.type === 'travel') return this.travel(action.to);
        if (action.type === 'trade') {
            const { give, get, effect } = action.trade;
            this.take(give);
            this.give(newItem(get));
            this.say(`"A fine bargain." You receive the ${WEAPONS[get].name}.`, 'npc');
            this.emit('sparkle', { x: player.x, y: player.y, colour: 'gold' });
            if (effect === 'healing') this.addEffect(player, 'healing', 5);
            if (effect === 'mana') {
                player.maxMana += 100;
                player.mana = player.maxMana;
                this.heal(player, 50);
            }
        }
        if (action.type === 'consume') {
            this.remove(action.target);
            this.addEffect(player, 'boosted', 10);
            this.say('You eat the Scarab. Crunchy. You feel boosted!', 'good');
        }
        if (action.type === 'drink') {
            this.heal(player, 5);
            this.say('You drink some water.');
            if (this.chance(10)) {
                const spots = this.freeTilesAround(player, { kind: 'scarab' });
                if (spots.length) {
                    const { x, y } = this.pick(spots);
                    this.addEnemy(this.map, 'scarab', x, y);
                    this.say('A Scarab crawls out of the water!');
                }
            }
        }
        return this.endTurn();
    }

    travel({ map: id, x, y }) {
        const { player } = this;
        this.map.actors = this.map.actors.filter(a => a !== player);
        this.map = this.maps[id];
        const spot = [{ x, y }, ...this.neighbours({ x, y })].find(p => this.canEnter(this.map, p.x, p.y, player));
        // Every neighbour taken is close to impossible, but never strand the player.
        if (!spot) this.map.actors = this.map.actors.filter(a => a.x !== x || a.y !== y);
        Object.assign(player, spot ?? { x, y });
        this.map.actors.push(player);
        this.say(`You arrive at ${this.map.name}.`);
        this.emit('travel');
        return true;
    }

    /** After dying: back to the start with everything you own. */
    rise() {
        const { player } = this;
        this.dead = false;
        this.deaths++;
        player.effects = player.effects.filter(e => e.type === 'boosted');
        for (const e of [...player.effects]) this.endEffect(player, e);
        player.hp = player.maxHp;
        player.mana = player.maxMana;
        player.snapshot = null;
        for (const item of player.inventory) if (item.charges !== undefined) item.charges = ITEMS[item.kind].charges;
        for (const map of Object.values(this.maps)) {
            for (const actor of map.actors) {
                if (!ENEMIES[actor.kind]?.boss) continue;
                Object.assign(actor, { hp: actor.maxHp, effects: [], hunting: !!ENEMIES[actor.kind].alert });
                const home = this.actorAt(map, actor.home.x, actor.home.y);
                if (!home) Object.assign(actor, actor.home);
            }
        }
        this.travel(PLAYER.start);
        this.log.pop();
        this.say('You rise again. Your flasks are full.', 'good');
    }

    // ---- Shared rules ----

    moveActor(actor, x, y) {
        this.emit('move', { id: actor.id, from: { x: actor.x, y: actor.y }, to: { x, y } });
        actor.x = x;
        actor.y = y;
    }

    tooWeakFor(item) { return (WEAPONS[item.kind]?.strength ?? 0) > this.player.strength; }

    pickUp() {
        const { player, map } = this;
        const left = [];
        for (const item of this.itemsAt(player.x, player.y)) {
            const { name, strength } = itemInfo(item.kind);
            if (this.tooWeakFor(item)) {
                left.push(item);
                this.say(`The ${name} needs ${strength} strength. You have ${player.strength}.`, 'bad');
                continue;
            }
            this.give(item);
            this.say(`You pick up the ${name}.`, 'good');
            this.emit('pickup', { x: player.x, y: player.y, kind: item.kind });
            if (WEAPONS[item.kind] && player.weapon === 'fist') player.weapon = item.kind;
        }
        if (left.length) map.items.set(key(player.x, player.y), left);
        else map.items.delete(key(player.x, player.y));
    }

    heal(actor, amount) {
        const before = actor.hp;
        actor.hp = Math.min(actor.maxHp, actor.hp + amount);
        if (actor.hp > before) this.emit('heal', { id: actor.id, x: actor.x, y: actor.y, amount: actor.hp - before });
    }

    hurt(actor, amount) {
        if (actor.hp <= 0 || actor.kind === 'trader') return;
        actor.hp = Math.max(0, actor.hp - amount);
        this.emit('hurt', { id: actor.id, x: actor.x, y: actor.y, amount, player: isPlayer(actor) });
        if (actor.hp === 0) this.die(actor);
    }

    remove(actor) {
        this.map.actors = this.map.actors.filter(a => a !== actor);
        this.emit('die', { id: actor.id });
    }

    die(actor) {
        if (isPlayer(actor)) {
            this.dead = true;
            this.emit('playerDied');
            return;
        }
        const { drops, boss, name } = ENEMIES[actor.kind];
        this.remove(actor);
        this.slain.add(actor.kind);
        this.say(boss ? `The ${name} falls!` : `The ${name} is slain.`, 'good');
        if (drops) this.putItem(this.map, newItem(drops), actor.x, actor.y);
        if (actor.kind === 'scarab') {
            this.emit('burst', { x: actor.x, y: actor.y, kind: 'blastToken' });
            this.say('The Scarab explodes!', 'bad');
            for (const other of this.adjacentActors(actor)) this.hurt(other, 25);
        }
        if (actor.kind === 'lion') {
            this.map.gates.push({ x: 8, y: 1, to: [{ map: 'belurat', x: 16, y: 5, label: 'Return to Belurat' }] });
            this.won = true;
            this.emit('won');
        } else if (boss) {
            this.emit('bossDied', { name });
        }
    }

    addEffect(actor, type, turns) {
        const current = actor.effects.find(e => e.type === type);
        if (current) {
            current.turns = Math.max(current.turns, turns);
            return;
        }
        actor.effects.push({ type, turns });
        if (type === 'boosted') {
            actor.maxHp += 30;
            actor.maxMana += 50;
            this.heal(actor, 30);
            actor.mana += 50;
        }
    }

    endEffect(actor, effect) {
        actor.effects = actor.effects.filter(e => e !== effect);
        if (effect.type === 'boosted') {
            actor.maxHp -= 30;
            actor.maxMana -= 50;
            actor.hp = Math.min(actor.hp, actor.maxHp);
            actor.mana = Math.min(actor.mana, actor.maxMana);
        }
    }

    hasEffect(actor, type) { return actor.effects.some(e => e.type === type); }

    // ---- The rest of the world's turn ----

    endTurn() {
        this.turn++;
        this.emit('enemyPhase');
        for (const enemy of this.map.actors.filter(a => !isPlayer(a))) {
            if (this.dead) break;
            if (enemy.hp > 0) this.enemyTurn(enemy);
        }
        for (const actor of [...this.map.actors]) this.tickEffects(actor);
        this.tickGround();
        return true;
    }

    enemyTurn(enemy) {
        const { player } = this;
        const info = ENEMIES[enemy.kind];
        if (info.still || this.hasEffect(enemy, 'stunned')) return;
        if (!info.peaceful && distance(enemy, player) === 1) {
            enemy.hunting = true;
            this.enemyAttack(enemy, info);
            return;
        }
        const options = this.freeTilesAround(enemy, enemy);
        if (!options.length) return;
        let goal;
        if (info.chases && enemy.hunting) {
            const steps = p => Math.abs(p.x - player.x) + Math.abs(p.y - player.y);
            const best = options.reduce((a, b) => (steps(b) < steps(a) ? b : a));
            if (steps(best) < steps(enemy)) goal = best;
        } else if (this.chance(60)) {
            goal = this.pick(options);
        }
        if (goal) this.moveActor(enemy, goal.x, goal.y);
    }

    enemyAttack(enemy, info) {
        const { player } = this;
        this.emit('attack', { id: enemy.id, x: player.x, y: player.y });
        if (enemy.kind === 'golem' && this.chance(10)) this.shockwave(enemy);
        if (enemy.kind === 'lion' && this.chance(25)) this.changePower(enemy);
        if (this.dead) return;
        if (!this.chance(info.hit)) {
            this.emit('miss', { x: player.x, y: player.y });
            this.say(`The ${enemy.name} misses you.`);
            return;
        }
        this.say(`The ${enemy.name} ${info.verb} you for ${info.damage}.`, 'bad');
        this.hurt(player, info.damage);
        if (this.dead) return;
        if (enemy.kind === 'manfly' && this.chance(30)) this.addEffect(player, 'stung', 2);
        if (enemy.kind === 'lion') this.divinePower(enemy.power, enemy, player);
    }

    changePower(lion) {
        let roll = this.random() * 100;
        for (const [power, odds] of Object.entries(DIVINE[lion.power])) {
            roll -= odds;
            if (roll > 0) continue;
            if (power !== lion.power) this.say(`The Dancing Lion calls upon ${power}!`, 'magic');
            lion.power = power;
            return;
        }
    }

    shockwave(source) {
        this.say(isPlayer(source) ? 'You send out a shockwave!' : `The ${source.name}'s stomp sends out a shockwave!`, 'magic');
        this.emit('shockwave', { x: source.x, y: source.y });
        for (const { x, y } of this.neighbours(source)) {
            if (this.canEnter(this.map, x, y, { kind: 'fire' }) || this.actorAt(this.map, x, y)) {
                if (!this.isWater(this.map, x, y)) this.map.fires.set(key(x, y), 5);
            }
        }
        for (const actor of this.adjacentActors(source)) this.hurt(actor, 50);
    }

    divinePower(power, attacker, target) {
        const wet = actor => this.isWater(this.map, actor.x, actor.y);
        this.emit('divine', { power, x: attacker.x, y: attacker.y });
        if (power === 'lightning') {
            this.say('Lightning strikes! Water makes it worse.', 'magic');
            for (const actor of this.adjacentActors(attacker)) this.hurt(actor, wet(actor) ? 100 : 50);
        }
        if (target.hp <= 0) return;
        if (power === 'wind') {
            const spots = this.freeTilesAround(attacker, target);
            if (spots.length) {
                const { x, y } = this.pick(spots);
                this.moveActor(target, x, y);
                this.say(`A gust throws ${isPlayer(target) ? 'you' : `the ${target.name}`} aside.`, 'magic');
            }
        }
        if (power === 'frost' && wet(target)) {
            if (isPlayer(target) && target.inventory.length) {
                for (const item of target.inventory) this.putItem(this.map, item, target.x, target.y);
                target.inventory = [];
                target.weapon = 'fist';
                this.say('You slip on the frozen water and drop everything!', 'bad');
            } else if (!isPlayer(target)) {
                this.addEffect(target, 'stunned', 1);
            }
        }
    }

    tickEffects(actor) {
        for (const effect of [...actor.effects]) {
            if (actor.hp <= 0) return;
            if (effect.type === 'healing') this.heal(actor, 30);
            if (effect.type === 'poisoned') this.hurt(actor, 5);
            if (effect.type === 'stung') this.hurt(actor, 10);
            if (effect.type === 'stunned') this.hurt(actor, 10);
            if (--effect.turns <= 0) this.endEffect(actor, effect);
        }
    }

    tickGround() {
        const { player, map } = this;
        if (!this.dead && this.tile(map, player.x, player.y) === '+') {
            if (!this.hasEffect(player, 'poisoned')) this.say('The swamp poisons you.', 'bad');
            this.addEffect(player, 'poisoned', 3);
        }
        for (const [spot, turns] of [...map.fires]) {
            const [x, y] = spot.split(',').map(Number);
            const actor = this.actorAt(map, x, y);
            if (actor && !ENEMIES[actor.kind]?.fireproof) this.hurt(actor, 5);
            if (turns <= 1) map.fires.delete(spot);
            else map.fires.set(spot, turns - 1);
        }
        for (const { x, y, spawns, chance, limit } of map.graves) {
            if (this.dead || map.actors.filter(a => a.kind === spawns).length >= limit || !this.chance(chance)) continue;
            const spots = this.freeTilesAround({ x, y }, { kind: spawns });
            if (!spots.length) continue;
            const spot = this.pick(spots);
            const enemy = this.addEnemy(map, spawns, spot.x, spot.y);
            this.emit('spawn', { id: enemy.id, x: spot.x, y: spot.y });
        }
    }

    /** One line telling the player what to aim for next. */
    objective() {
        const has = kind => this.player.inventory.some(i => i.kind === kind);
        const dropped = kind => [...this.map.items.values()].flat().some(i => i.kind === kind);
        if (has('remembranceLion')) return 'Show the Suspicious Trader what you won.';
        if (this.won) return dropped('remembranceLion') ? 'Take what the lion left behind.' : 'The lands are yours to roam.';
        if (this.map.id === 'stage') return 'Defeat the Dancing Lion. Stay out of the water!';
        if (has('remembranceGolem')) return 'Trade the remembrance to the Suspicious Trader in the house.';
        if (dropped('remembranceGolem')) return 'Pick up what the golem left behind.';
        const armed = this.player.inventory.some(i => WEAPONS[i.kind]);
        if (!armed) return 'Leave the house and find a weapon.';
        if (!this.slain.has('golem')) return 'Slay the Furnace Golem for its remembrance.';
        if (this.map.id === 'belurat') return 'Find the Stage Front gate, at the top of the map.';
        return 'Take the gate in the far east to Belurat.';
    }
}

export function newItem(kind) {
    const item = { kind, count: 1 };
    if (ITEMS[kind]?.charges) item.charges = ITEMS[kind].charges;
    return item;
}
