// Pixel art, drawn as text. Each letter is a colour from PALETTE and "." is
// transparent. Sprites marked `mirror` hold only their left half.

const PALETTE = {
    k: '#15101c', w: '#f6efd9', l: '#c4c6d0', g: '#8b8a9c', G: '#55546b',
    y: '#f4cb52', Y: '#a9762c', o: '#ee8a30', r: '#d43d3a', R: '#7c1f30',
    b: '#4b86d8', B: '#274583', c: '#a0e4ee', n: '#80502f', N: '#4a2c20',
    s: '#dfa67a', e: '#63ad50', E: '#2d5e40', p: '#ab70e4', P: '#573280',
};

const half = (rows, colours) => ({ rows, colours, mirror: true });
const full = (rows, colours) => ({ rows, colours });

const FLASK = ['...kkk', '...knn', '...kkk', '....kl', '...kl1', '..kl11', '.kl111', '.k1112', '.k1122', '..k222', '...kkk'];
const KNIFE = [
    '............', '.......kkk..', '......kl1k..', '.....kll1k..', '....kll1k...', '...kll1k....',
    '.kkkl1k.....', '..kykk......', '.knkyk......', 'kNk.kk......', '.k..........',
];
const TOKEN = ['...kkk', '..kYyy', '.kYy22', 'kYy221', 'kYy211', 'kYy211', 'kYy221', '.kYy22', '..kYyy', '...kkk'];
const REMEMBRANCE = ['.....k', '....k1', '..k.k1', '.k1k11', '.k1111', 'k11yyy', 'k1yyww', 'k1yyww', '.k1yyy', '..k111', '...kkk'];
const FIRE = [
    '....o.......', '....oo..o...', '..o.oyo.o...', '.oo.oyyooo..', '.oyooyyoyo..',
    '.oyyoywyyoo.', 'ooyywwwyyyo.', 'oyywwwwwyyo.', '.oyywwwyyo..', '..ooyyyoo...',
];

const SOURCES = {
    player: half([
        '.......k', '......ky', '.....kll', '....klll', '....klll', '....kkkk', '....klkG', '.....klg',
        '...kkGll', '..klkGGl', '..klkbBy', '..kskbBB', '...kkbBB', '....kGGk', '....kGGk', '....kkk.',
    ]),
    spirit: half([
        '........', '......kk', '....kkcc', '...kcccw', '...kcwww', '..kccwkk', '..kccwkk', '..kcccww',
        '..kBcccc', '.kcBcccc', '.kc.kccc', '..k.kBcc', '....kBcc', '....kkBc', '......kB', '.......k',
    ]),
    manfly: half([
        '........', '.....k..', '......kk', '....kkee', '...krreE', '...krreE', 'kkk.kkee', 'kcckkEEe',
        'kcwckeEe', '.kcckEeE', '..kkkeEe', '....kEee', '...k.kEE', '..k..keE', '......kE', '.......k',
    ]),
    scarab: half([
        '.....k..', '......kk', '....kkNN', '..kkyyyk', '.k.kywyk', '..kyyyYk', '.k.kyyYk', '..kkYYYk', '.k..kkkk',
    ]),
    trader: half([
        '.....kkk', '....kRrr', '...kRrrr', '...kRkkk', '...kkccw', '...kkBcc', '...kRkkk',
        '..kkRrrr', '.kNkRrrr', '.kNkRryy', '.kNkRrrr', '..kkRrrr', '...kRrkk', '...kRrk.', '...kkkk.',
    ]),
    golem: half([
        '.....o....o.', '....oyo..oyo', '....koyoooyy', '...kNkoyyoyy', '...kNNkkkkkk', '..kNnnNNNNNN',
        '..kNnNnnNnnN', '..kNnkkkkNnn', '..kNnkoykkNN', '..kNnkyykkNk', '..kNNnkkNnko', '...kNNnnNkoy',
        '...kkNNNkoyy', '..kGkkkkkkkk', '.kGggGGGGGGG', 'kGgggkGGkkkk', 'kGggkkGkoyoy', 'kGgk.kGkoyyw',
        'kGgk.kGkkoyy', 'kGgk.kGGkkkk', 'kGGk.kGGGGGG', 'kGgk.kkGGGGG', 'kGggk.kGgGGk', 'kgggk.kGgGk.',
        '.kkk..kGgGk.', '.....kkGgGk.', '.....kGggGk.', '.....kGgGGk.', '....kGggGGk.', '....kGggGGk.',
        '....kGGGGGk.', '....kkkkkkk.',
    ]),
    lion: half([
        '................', '.......kk......k', '......kyyk...kkR', '.....kyYk..kkrrr', '.....kyk.kkrroor',
        '....kkykkrrooyyo', '...krkkrroykkkyy', '..krrrroykwwkyyy', '..krorooykwkkyyy', '.krroroyykkkyyYY',
        '.krooroyyyyyyYkk', '.krorooyyyyyyykk', 'krrorooykkkkyyyy', 'krooroykwRwRkkkk', 'krorrooykRRRwRwR',
        '.krrorooykRRRRRR', '.kRrorrooykwRwRw', '..kRrrorooykkkkk', '..kkRrrrorooyyyy', '.kyykRRrrrrroooo',
        '.kyyykkRRRrrrrrr', '.kwywk.kkRRRRRRR', '..kkk.kwywkkkkkk', '.......kkkk.....',
    ]),
    grave: half([
        '....kkkk', '...kgggg', '..kglggg', '..kgggGG', '..kgGGGG', '..kgggGG', '..kgggGG', '..kgggGG',
        '..kggggG', '..kgGggg', '..kggggg', '.kEgGggg', '.kEEkkkk', 'kkkkkkkk',
    ]),
    gate: half([
        '.....kkk', '...kkggg', '..kgllgg', '.kglgkkk', '.kggkYyy', 'kglkYyyw', 'kggkYyww', 'kggkYyww',
        'kglkYyww', 'kggkyyww', 'kggkYyww', 'kggkYyww', 'kglkYyww', 'kggkyyww', 'kggkYyww', 'kglkYyww',
        'kggkYyww', 'kggkyyww', 'kglkYyww', 'kggkYyww', 'kGgkYyyw', 'kGGkYyyy', 'kkkkkkkk',
    ]),

    fire0: full(FIRE),
    fire1: full(FIRE.map(row => [...row].reverse().join(''))),

    sword: full([
        '.........kkk', '........klwk', '.......klwk.', '......klwk..', '.....klwk...', '.kk.klwk....',
        '.kykwwk.....', '..kyykk.....', '..knyyk.....', '.knkkkyk....', 'kYk...kk....', '.k..........',
    ]),
    knifeLifesteal: full(KNIFE, { 1: '#d43d3a' }),
    knifeQuickstep: full(KNIFE, { 1: '#5fc7d8' }),
    furnaceEngine: half(['.kkkkk', 'kGgggg', 'kGkkkk', 'kGkoyo', 'kGkoyy', 'kGkkkk', 'kGGGGG', '.kkkkk', '....kn', '....kn', '....kn', '....kk']),
    beastHead: half(['k....k', 'ykk.kr', '.kyrro', 'kroooo', 'krkwko', 'kroyyy', 'krkkkk', 'krwRwR', '.kkkkk']),
    fist: half(['..kkkk', '.kssks', '.kssks', '.kssks', '.kksss', '..ksss', '..kkss', '...kNN', '...kkk']),
    flaskHealing: half(FLASK, { 1: '#e0483f', 2: '#8d2233' }),
    flaskRejuvenation: half(FLASK, { 1: '#5592e4', 2: '#2b4b90' }),
    fragment: half(['.....k', '....ky', '...kpy', '..kPpy', '..kPpp', '.kPppw', '..kPpp', '..kPPp', '...kPp', '....kP', '.....k']),
    crimsonTear: half(['.....k', '....kr', '...krr', '..krwr', '..krrr', '..kRrr', '...kRR', '....kk']),
    blastToken: half(TOKEN, { 1: '#fff0c0', 2: '#e06a2a' }),
    stunToken: half(TOKEN, { 1: '#d9fbff', 2: '#3f7fd0' }),
    arrowToken: half(TOKEN, { 1: '#e9ffd0', 2: '#3f8f4a' }),
    remembranceGolem: half(REMEMBRANCE, { 1: '#ee8a30' }),
    remembranceLion: half(REMEMBRANCE, { 1: '#d43d3a' }),
};

export const makeCanvas = (width, height) => Object.assign(document.createElement('canvas'), { width, height });

function draw({ rows, colours = {}, mirror }) {
    const lines = mirror ? rows.map(row => row + [...row].reverse().join('')) : rows;
    const canvas = makeCanvas(Math.max(...lines.map(l => l.length)), lines.length);
    const context = canvas.getContext('2d');
    lines.forEach((line, y) => [...line].forEach((letter, x) => {
        if (letter === '.') return;
        context.fillStyle = colours[letter] ?? PALETTE[letter];
        context.fillRect(x, y, 1, 1);
    }));
    return canvas;
}

export const SPRITES = Object.fromEntries(Object.entries(SOURCES).map(([name, source]) => [name, draw(source)]));

/** The same sprite as a flat silhouette, for hit flashes. */
const silhouettes = new Map();
export function silhouette(name, colour) {
    const id = name + colour;
    if (!silhouettes.has(id)) {
        const { width, height } = SPRITES[name];
        const canvas = makeCanvas(width, height);
        const context = canvas.getContext('2d');
        context.drawImage(SPRITES[name], 0, 0);
        context.globalCompositeOperation = 'source-in';
        context.fillStyle = colour;
        context.fillRect(0, 0, width, height);
        silhouettes.set(id, canvas);
    }
    return silhouettes.get(id);
}

/** An item icon as an image URL, for the inventory buttons. */
const urls = new Map();
export function iconUrl(name) {
    if (!urls.has(name)) urls.set(name, SPRITES[name].toDataURL());
    return urls.get(name);
}
