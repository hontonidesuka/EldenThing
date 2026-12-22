// Connects the rules, the picture and the controls.

import { Game } from './game.js';
import { ENEMIES, itemInfo } from './data.js';
import { Renderer, TitleScene } from './render.js';
import { DIRECTION_NAMES, TITLES, menuOptions } from './menu.js';
import { iconUrl } from './sprites.js';
import { playSound, setSound, soundOn, unlockAudio } from './audio.js';

const $ = id => document.getElementById(id);
const root = $('game');
const canvas = $('canvas');
const renderer = new Renderer(canvas);
const titleScene = new TitleScene(canvas);

let game = new Game();
let screen = 'title'; // title, help, play, died or won
let screenBeforeHelp = 'title';
let readyAt = 0; // input waits until this moment
let queued = null; // one action saved up while an animation plays

// ---- Screens ----

function show(next) {
    screen = next;
    root.dataset.screen = next;
    held.clear();
    queued = null;
}

function openHelp() {
    if (screen !== 'title' && screen !== 'play') return;
    screenBeforeHelp = screen;
    show('help');
}

function begin() {
    game = new Game();
    renderer.reset();
    game.events = [];
    for (const actor of game.map.actors) renderer.view(actor);
    show('play');
    refresh();
}

// ---- Turns ----

const SOUND_FOR = {
    move: e => e.id === game.player.id && 'step',
    hurt: e => (e.player ? 'pain' : 'hit'),
    miss: () => 'miss',
    pickup: () => 'pickup',
    heal: () => 'heal',
    sparkle: () => 'magic',
    burst: () => 'boom',
    shockwave: () => 'boom',
    divine: () => 'magic',
    travel: () => 'travel',
    playerDied: () => 'died',
    won: () => 'won',
};

function act(action) {
    const now = performance.now();
    if (now < readyAt) {
        queued = action;
        return;
    }
    action();
    const events = game.events.splice(0);
    readyAt = now + renderer.play(events, game, now);
    for (const name of new Set(events.map(e => SOUND_FOR[e.type]?.(e)).filter(Boolean))) playSound(name);
    refresh();
    if (events.some(e => e.type === 'playerDied')) finish('died', 900);
    else if (events.some(e => e.type === 'won')) {
        const deaths = game.deaths === 1 ? '1 death' : `${game.deaths} deaths`;
        $('won-text').textContent = `The Dancing Lion fell in ${game.turn} turns, with ${deaths}.`;
        finish('won', 1300);
    }
}

function finish(next, wait) {
    const finished = game;
    readyAt = performance.now() + wait;
    setTimeout(() => {
        if (game === finished) show(next);
    }, wait);
}

// ---- The list of actions while an enemy is close ----

let page = null; // null while exploring
let options = [];
let chosen = 0;

function openPage(next) {
    page = next;
    options = next ? menuOptions(game, next) : [];
    chosen = 0;
    drawMenu();
}

/** After every action: open, update or close the list. */
function updateMenu() {
    const fighting = game.threats().length > 0;
    if (fighting && !page) {
        // Stop walking, so a held key cannot pick something by accident.
        held.clear();
        tapped = null;
        padHeld = null;
        queued = null;
    }
    if (fighting || page) openPage(fighting ? 'main' : null);
}

function choose(option) {
    if (!option || screen !== 'play' || performance.now() < readyAt) return;
    if (option.page) openPage(option.page);
    else act(option.run);
}

/** Arrow keys and the pad: walk through the list, or pick a way to move. */
function steer([dx, dy]) {
    if (page === 'move') {
        choose(options.find(o => o.direction?.[0] === dx && o.direction[1] === dy));
        return;
    }
    const columns = getComputedStyle($('options')).gridTemplateColumns.split(' ').length;
    const next = chosen + (columns > 1 ? dx + dy * columns : dy || dx);
    if (next >= 0 && next < options.length) chosen = next;
    drawMenu();
}

function drawMenu() {
    $('menu').hidden = !page;
    $('kit').hidden = !!page;
    root.classList.toggle('fighting', !!page);
    if (!page) return;
    $('menu-title').textContent = TITLES[page];
    const compass = page === 'move';
    $('options').className = `options ${compass ? 'compass' : ''}`;
    const buttons = options.map((option, index) => {
        const text = element('span', { textContent: option.label });
        if (option.detail) text.append(element('small', { textContent: option.detail }));
        const button = element('button', { className: index === chosen && !compass ? 'chosen' : '' });
        if (!compass) button.append(element('b', { textContent: index < 9 ? index + 1 : '' }));
        if (option.icon) button.append(element('img', { src: iconUrl(option.icon), alt: '' }));
        button.append(text);
        button.addEventListener('click', () => choose(option));
        return button;
    });
    if (compass) {
        // Lay the ways out like a compass, with Back in the middle.
        Object.keys(DIRECTION_NAMES).forEach(way => {
            const [dx, dy] = way.split(',').map(Number);
            const index = options.findIndex(o => o.direction?.join() === way);
            const button = buttons[index] ?? element('button', { textContent: DIRECTION_NAMES[way], disabled: true });
            button.style.gridArea = `${dy + 2} / ${dx + 2}`;
            if (index < 0) buttons.push(button);
        });
        buttons[options.length - 1].style.gridArea = '2 / 2';
    }
    $('options').replaceChildren(...buttons);
}

/** Space: the first thing on offer here, or wait a turn. */
function primary() {
    // The list may have opened after this press was saved up.
    if (page) return;
    const [first] = game.contextActions();
    if (first) game.interact(first);
    else game.wait();
}

// ---- Panel ----

const EFFECT_NAMES = { healing: 'Healing', poisoned: 'Poisoned', stung: 'Stung', boosted: 'Boosted' };
const MIN_SLOTS = 9; // more appear once these are full

const element = (tag, properties = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), properties);
    node.append(...children);
    return node;
};

function describe(item) {
    const { name, info, damage, hit } = itemInfo(item.kind);
    return `${name}. ${damage ? `${damage} damage, ${hit}% to hit. ` : ''}${info}`;
}

function makeSlot(index) {
    const button = element('button');
    button.addEventListener('click', () => screen === 'play' && act(() => game.use(index)));
    const hint = () => {
        const item = game.player.inventory[index];
        $('hint').textContent = item ? describe(item) : '';
    };
    button.addEventListener('pointerenter', hint);
    button.addEventListener('focus', hint);
    $('slots').append(button);
    return button;
}

const slots = [];

function refresh() {
    const { player, map } = game;
    const percent = (value, max) => `${Math.max(0, (value / max) * 100)}%`;
    $('hp-fill').style.width = percent(player.hp, player.maxHp);
    $('hp-text').textContent = `${player.hp} / ${player.maxHp}`;
    $('mana-fill').style.width = percent(player.mana, player.maxMana);
    $('mana-text').textContent = `${player.mana} / ${player.maxMana}`;
    $('effects').replaceChildren(...player.effects.map(e => element('span', { textContent: `${EFFECT_NAMES[e.type]} ${e.turns}` })));
    $('place').textContent = map.name;
    $('objective').textContent = game.objective();

    const boss = map.actors.find(a => ENEMIES[a.kind]?.boss && a.hunting);
    $('boss').hidden = !boss;
    if (boss) {
        $('boss-name').textContent = boss.name;
        $('boss-fill').style.width = percent(boss.hp, boss.maxHp);
    }

    while (slots.length < Math.max(MIN_SLOTS, player.inventory.length)) slots.push(makeSlot(slots.length));
    slots.forEach((button, index) => {
        const item = player.inventory[index];
        button.className = 'slot';
        button.classList.toggle('empty', !item);
        button.classList.toggle('held', !!item && player.weapon === item.kind);
        button.classList.toggle('spent', item?.charges === 0);
        button.ariaLabel = item ? `${index + 1}: ${describe(item)}` : `Slot ${index + 1}, empty`;
        button.hidden = !item && index >= MIN_SLOTS;
        button.replaceChildren(element('b', { textContent: index < 9 ? index + 1 : '' }));
        if (!item) return;
        button.append(element('img', { src: iconUrl(item.kind), alt: '' }));
        const amount = item.charges ?? (item.count > 1 ? item.count : '');
        if (amount !== '') button.append(element('i', { textContent: amount }));
    });

    const actions = game.contextActions();
    const buttons = actions.map((action, index) => {
        const button = element('button', { className: index ? '' : 'gold', textContent: action.label });
        if (!index) button.append(element('span', { className: 'key', textContent: 'Space' }));
        button.addEventListener('click', () => screen === 'play' && act(() => game.interact(action)));
        return button;
    });
    if (!buttons.length) {
        const button = element('button', { textContent: 'Wait a turn' }, element('span', { className: 'key', textContent: 'Space' }));
        button.addEventListener('click', () => screen === 'play' && act(() => game.wait()));
        buttons.push(button);
    }
    $('actions').replaceChildren(...buttons);

    updateMenu();

    $('log').replaceChildren(...game.log.slice(-5).map(({ text, tone, turn }) =>
        element('li', { textContent: text, className: `${tone} ${turn < game.turn - 1 ? 'old' : ''}` })));
}

// ---- Keyboard ----

const DIRECTION_KEYS = {
    ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
    KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0],
    KeyQ: [-1, -1], KeyE: [1, -1], KeyZ: [-1, 1], KeyC: [1, 1],
};
const held = new Map(); // keys being held, with when they went down
let tapped = null; // a key pressed and released before the next frame
const CHORD_MS = 45; // time to press a second arrow for a diagonal

addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    unlockAudio();
    const { code } = event;
    const onButton = document.activeElement?.matches('button:focus-visible');
    const confirm = code === 'Space' || code === 'Enter';
    if (confirm && onButton) return;

    if (code === 'KeyM' && !event.repeat) toggleSound();
    if (code === 'KeyH' && !event.repeat) {
        if (screen === 'help') show(screenBeforeHelp);
        else openHelp();
    }
    if (screen !== 'play') {
        if (confirm && !event.repeat) {
            event.preventDefault();
            ({ title: begin, help: () => show(screenBeforeHelp), died: rise, won: () => show('play') })[screen]();
        }
        if (code === 'Escape' && screen === 'help') show(screenBeforeHelp);
        return;
    }
    if (page) {
        const number = /^(Digit|Numpad)([1-9])$/.exec(code)?.[2];
        if (!DIRECTION_KEYS[code] && !confirm && !number && code !== 'Escape' && code !== 'Backspace') return;
        event.preventDefault();
        if (event.repeat) return;
        if (DIRECTION_KEYS[code]) steer(DIRECTION_KEYS[code]);
        else if (confirm) choose(options[page === 'move' ? options.length - 1 : chosen]);
        else if (number) page !== 'move' && choose(options[number - 1]);
        else openPage('main');
        return;
    }
    if (DIRECTION_KEYS[code]) {
        event.preventDefault();
        if (!held.has(code)) {
            held.set(code, performance.now());
            tapped = null;
        }
    } else if (confirm) {
        event.preventDefault();
        if (!event.repeat) act(primary);
    } else if (/^(Digit|Numpad)[1-9]$/.test(code) && !event.repeat) {
        act(() => game.use(Number(code.at(-1)) - 1));
    }
});

addEventListener('keyup', ({ code }) => {
    // Zero means this press has already moved the player.
    if (held.get(code)) tapped = heldDirection();
    held.delete(code);
});
addEventListener('blur', () => held.clear());

function heldDirection() {
    let dx = 0;
    let dy = 0;
    for (const code of held.keys()) {
        dx += DIRECTION_KEYS[code][0];
        dy += DIRECTION_KEYS[code][1];
    }
    return dx || dy ? [Math.sign(dx), Math.sign(dy)] : null;
}

// ---- Mouse and touch ----

canvas.addEventListener('pointerdown', event => {
    if (screen !== 'play' || !renderer.camera) return;
    const box = canvas.getBoundingClientRect();
    const target = renderer.tileAt(
        ((event.clientX - box.left) / box.width) * canvas.width,
        ((event.clientY - box.top) / box.height) * canvas.height,
    );
    const dx = target.x - game.player.x;
    const dy = target.y - game.player.y;
    if (!dx && !dy) act(primary);
    else {
        // Snap to the closest of the eight directions.
        const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
        act(() => game.move(Math.round(Math.cos(angle)), Math.round(Math.sin(angle))));
    }
});

const PAD = [
    ['↖', -1, -1, 'Up left'], ['↑', 0, -1, 'Up'], ['↗', 1, -1, 'Up right'],
    ['←', -1, 0, 'Left'], ['•', 0, 0, 'Act or wait'], ['→', 1, 0, 'Right'],
    ['↙', -1, 1, 'Down left'], ['↓', 0, 1, 'Down'], ['↘', 1, 1, 'Down right'],
];
let padHeld = null;
function pressPad(dx, dy) {
    if (dx || dy) steer([dx, dy]);
    else choose(options[page === 'move' ? options.length - 1 : chosen]);
}
for (const [symbol, dx, dy, label] of PAD) {
    const button = element('button', { textContent: symbol, ariaLabel: label });
    const press = () => (dx || dy ? () => game.move(dx, dy) : primary);
    button.addEventListener('pointerdown', () => {
        if (screen !== 'play') return;
        if (page) {
            pressPad(dx, dy);
            return;
        }
        // Set first: a fight that starts on this step must be able to stop the walk.
        if (dx || dy) padHeld = { dx, dy, since: performance.now() };
        act(press());
    });
    // Keyboard and screen reader users trigger a click with no pointer.
    button.addEventListener('click', event => {
        if (event.detail !== 0 || screen !== 'play') return;
        if (page) pressPad(dx, dy);
        else act(press());
    });
    button.addEventListener('contextmenu', event => event.preventDefault());
    $('pad').append(button);
}
for (const type of ['pointerup', 'pointercancel', 'blur']) addEventListener(type, () => { padHeld = null; });

// After a mouse click, hand the keyboard back to the game.
document.addEventListener('click', event => {
    unlockAudio();
    if (event.detail) document.activeElement?.blur();
});

function toggleSound() {
    setSound(!soundOn);
    showSound();
}
function showSound() {
    $('sound').textContent = soundOn ? 'Sound on' : 'Sound off';
    $('sound').ariaPressed = String(soundOn);
}

function rise() {
    game.rise();
    game.events = [{ type: 'travel' }];
    show('play');
    act(() => {});
}

$('start').addEventListener('click', begin);
$('help-open').addEventListener('click', openHelp);
$('help-button').addEventListener('click', openHelp);
$('help-close').addEventListener('click', () => show(screenBeforeHelp));
$('rise').addEventListener('click', rise);
$('restart').addEventListener('click', begin);
$('again').addEventListener('click', begin);
$('roam').addEventListener('click', () => show('play'));
$('sound').addEventListener('click', toggleSound);

// ---- Every frame ----

function frame(now) {
    if (screen === 'play' && now >= readyAt) {
        const direction = heldDirection();
        if (queued) {
            const action = queued;
            queued = null;
            act(action);
        } else if (tapped) {
            const [dx, dy] = tapped;
            tapped = null;
            act(() => game.move(dx, dy));
        } else if (direction && now - Math.max(...held.values()) >= CHORD_MS) {
            for (const code of held.keys()) held.set(code, 0);
            act(() => game.move(...direction));
        } else if (padHeld && now - padHeld.since > 280) {
            act(() => game.move(padHeld.dx, padHeld.dy));
        }
    }
    const onTitle = screen === 'title' || (screen === 'help' && screenBeforeHelp === 'title');
    if (onTitle) titleScene.draw(now, renderer.calm);
    else renderer.draw(game, now);
    requestAnimationFrame(frame);
}

const narrow = matchMedia('(max-width: 639px)');
const fit = () => renderer.resize(narrow.matches ? 208 : 320);
narrow.addEventListener('change', fit);

fit();
showSound();
refresh();
requestAnimationFrame(frame);
