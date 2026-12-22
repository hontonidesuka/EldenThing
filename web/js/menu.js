// The list of choices shown on your turn while an enemy is next to you.
// Each option either opens another page or has a `run` that acts on the game.

import { WEAPONS, itemInfo } from './data.js';
import { DIRECTIONS } from './game.js';

export const DIRECTION_NAMES = {
    '-1,-1': 'Up left', '0,-1': 'Up', '1,-1': 'Up right',
    '-1,0': 'Left', '1,0': 'Right',
    '-1,1': 'Down left', '0,1': 'Down', '1,1': 'Down right',
};

const back = { label: 'Back', page: 'main' };

const PAGES = {
    main(game) {
        const { player } = game;
        const weapon = WEAPONS[player.weapon];
        const attacks = game.threats().map(enemy => {
            const where = DIRECTION_NAMES[[enemy.x - player.x, enemy.y - player.y]].toLowerCase();
            return {
                label: `Attack ${enemy.name}`,
                detail: `${where}, ${weapon.damage} damage, ${weapon.hit}%`,
                run: () => game.attack(enemy),
            };
        });
        const others = game.contextActions().map(action => ({ label: action.label, run: () => game.interact(action) }));
        const options = [...attacks];
        if (PAGES.items(game).length > 1) options.push({ label: 'Use an item', page: 'items' });
        if (PAGES.weapons(game).length > 1) options.push({ label: 'Change weapon', page: 'weapons' });
        if (PAGES.move(game).length > 1) options.push({ label: 'Move', page: 'move' });
        return [...options, ...others, { label: 'Wait', run: () => game.wait() }];
    },

    items(game) {
        const usable = game.player.inventory
            .map((item, slot) => ({ item, slot, info: itemInfo(item.kind) }))
            .filter(({ item, info }) => !WEAPONS[item.kind] && !info.keepsake && item.charges !== 0);
        return [...usable.map(({ item, slot, info }) => ({
            label: info.name,
            detail: `${item.charges ?? item.count} left, ${info.short}`,
            icon: item.kind,
            run: () => game.use(slot),
        })), back];
    },

    weapons(game) {
        const { inventory, weapon } = game.player;
        const spare = inventory
            .map((item, slot) => ({ kind: item.kind, slot }))
            .filter(({ kind }) => WEAPONS[kind] && kind !== weapon);
        return [...spare.map(({ kind, slot }) => ({
            label: WEAPONS[kind].name,
            detail: `${WEAPONS[kind].damage} damage, ${WEAPONS[kind].hit}%`,
            icon: kind,
            run: () => game.use(slot),
        })), back];
    },

    move(game) {
        const { player, map } = game;
        const open = DIRECTIONS.filter(([dx, dy]) => game.canEnter(map, player.x + dx, player.y + dy, player));
        return [...open.map(([dx, dy]) => ({
            label: DIRECTION_NAMES[[dx, dy]],
            direction: [dx, dy],
            run: () => game.move(dx, dy),
        })), back];
    },
};

export const TITLES = {
    main: 'Your turn',
    items: 'Use which item?',
    weapons: 'Wield which weapon? This is free.',
    move: 'Move which way?',
};

export const menuOptions = (game, page) => PAGES[page](game);
