// Everything a visitor can change in the room studio.
export const COLOURS = [
  ['Lime ivory', '#f1e4cd'], ['Sandstone', '#d9b48a'], ['Haveli rose', '#d08f7c'], ['Gulab', '#c4607a'],
  ['Terracotta', '#b0573c'], ['Sindoor', '#a03328'], ['Turmeric', '#d79a2b'], ['Neem', '#8f9c74'],
  ['Peacock', '#1f6664'], ['Indigo', '#33456e'], ['Jamun', '#5b3048'], ['Monsoon', '#8f9a9c'],
  ['Mogra', '#faf5ea'], ['Kajal', '#2e2826'],
].map(([name, hex]) => ({ name, hex }));

export const WOODS = [['Teak', '#c08a52'], ['Sheesham', '#7d4a2c'], ['Walnut', '#573c2b'], ['Ebonised', '#2b2320'], ['Limed oak', '#dcc7a2'], ['Painted ivory', '#efe3cc']].map(([name, hex]) => ({ name, hex }));
export const METALS = [['Aged brass', '#c99a45'], ['Copper', '#c4754c'], ['Black iron', '#2d2a29'], ['Silver', '#c9c6c0']].map(([name, hex]) => ({ name, hex }));
export const FINISHES = [{ id: 'paint', name: 'Limewash' }, { id: 'buta', name: 'Buta block print' }, { id: 'trellis', name: 'Mughal trellis' }, { id: 'leheriya', name: 'Leheriya wave' }, { id: 'fluted', name: 'Fluted panelling' }];
export const FLOORS = [{ id: 'makrana', name: 'Makrana marble' }, { id: 'kota', name: 'Kota stone' }, { id: 'terracotta', name: 'Terracotta hex' }, { id: 'herringbone', name: 'Teak herringbone' }, { id: 'athangudi', name: 'Athangudi tile' }, { id: 'chequer', name: 'Chequered marble' }, { id: 'udaipur', name: 'Udaipur green' }];
export const RUGS = [{ id: 'medallion', name: 'Jaipur medallion' }, { id: 'kilim', name: 'Kilim' }, { id: 'dhurrie', name: 'Dhurrie stripe' }, { id: 'none', name: 'No rug' }];
export const LIGHTS = [{ id: 'morning', name: 'Morning' }, { id: 'golden', name: 'Golden hour' }, { id: 'monsoon', name: 'Monsoon' }, { id: 'evening', name: 'Lamplight' }];

export const ROOMS = [
  { id: 'living', name: 'Living room', hindi: 'Baithak', pieces: [{ id: 'sofa', name: 'Deep sofa' }, { id: 'jhoola', name: 'Jhoola swing' }, { id: 'gaddi', name: 'Low gaddi' }] },
  { id: 'dining', name: 'Dining room', hindi: 'Bhojan', pieces: [{ id: 'long', name: 'Long table' }, { id: 'round', name: 'Round table' }, { id: 'chowki', name: 'Floor seating' }] },
  { id: 'bedroom', name: 'Bedroom', hindi: 'Shayan', pieces: [{ id: 'poster', name: 'Four-poster' }, { id: 'arch', name: 'Arched headboard' }, { id: 'platform', name: 'Low platform' }] },
  { id: 'kitchen', name: 'Kitchen', hindi: 'Rasoi', pieces: [{ id: 'island', name: 'Marble island' }, { id: 'table', name: 'Farm table' }] },
  { id: 'study', name: 'Reading room', hindi: 'Pustak', pieces: [{ id: 'desk', name: 'Writing desk' }, { id: 'lounge', name: 'Reading chairs' }] },
];

export const DEFAULTS = { piece: 0, wall: '#f1e4cd', accent: '#d08f7c', finish: 'paint', floor: 'makrana', uphol: '#b0573c', wood: '#7d4a2c', metal: '#c99a45', curtain: '#faf5ea', rug: 'medallion', light: 'morning', plants: true, art: true, lamps: true };

export const MOODS = [
  { id: 'haveli', name: 'Haveli rose', set: { wall: '#f1e4cd', accent: '#d08f7c', finish: 'paint', floor: 'makrana', uphol: '#b0573c', wood: '#7d4a2c', metal: '#c99a45', curtain: '#faf5ea', rug: 'medallion' } },
  { id: 'turmeric', name: 'Turmeric noon', set: { wall: '#faf5ea', accent: '#d79a2b', finish: 'buta', floor: 'terracotta', uphol: '#1f6664', wood: '#c08a52', metal: '#c99a45', curtain: '#f1e4cd', rug: 'kilim' } },
  { id: 'peacock', name: 'Peacock court', set: { wall: '#8f9c74', accent: '#1f6664', finish: 'trellis', floor: 'chequer', uphol: '#d79a2b', wood: '#573c2b', metal: '#c99a45', curtain: '#f1e4cd', rug: 'medallion' } },
  { id: 'indigo', name: 'Indigo dye house', set: { wall: '#f1e4cd', accent: '#33456e', finish: 'leheriya', floor: 'herringbone', uphol: '#33456e', wood: '#c08a52', metal: '#c4754c', curtain: '#faf5ea', rug: 'dhurrie' } },
  { id: 'jamun', name: 'Jamun evening', set: { wall: '#d08f7c', accent: '#5b3048', finish: 'fluted', floor: 'udaipur', uphol: '#c4607a', wood: '#573c2b', metal: '#c99a45', curtain: '#d9b48a', rug: 'medallion' } },
];

export const roomDefaults = {
  living: {}, dining: { ...MOODS[2].set }, bedroom: { ...MOODS[4].set, light: 'golden' }, kitchen: { ...MOODS[1].set, floor: 'athangudi', accent: '#f1e4cd', finish: 'paint', rug: 'none' }, study: { ...MOODS[3].set, finish: 'paint' },
};
