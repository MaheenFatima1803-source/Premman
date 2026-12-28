export interface PizzaProcessStage {
  id: number;
  number: string;
  title: string;
  shortLabel: string;
  description: string;
  detail: string;
  progress: number;
  durationLabel: string;
}

export interface PizzaItem {
  id: string;
  name: string;
  category: 'Classic' | 'Specials' | 'White Pies' | 'Sides & Drinks';
  description: string;
  price: number;
  featured?: boolean;
  ingredients: string[];
  accentColor: string;
  crustStyle: 'classic' | 'charred' | 'golden' | 'herb';
  toppingKind:
    | 'margherita'
    | 'pepperoni'
    | 'truffle'
    | 'diavola'
    | 'prosciutto'
    | 'quattro'
    | 'pesto'
    | 'capricciosa'
    | 'garlic'
    | 'burrata'
    | 'tiramisu'
    | 'spritz';
  prepNote: string;
  spiceLevel?: 'Mild' | 'Medium' | 'Fiery';
}

export interface IngredientItem {
  id: string;
  name: string;
  origin: string;
  note: string;
  kind: 'tomato' | 'flour' | 'mozzarella' | 'oliveoil' | 'basil' | 'chili';
}

export interface ChefMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  favoritePie: string;
  hatColor: string;
  accent: string;
  tool: 'dough' | 'roller' | 'crane' | 'forklift' | 'peel';
}

export interface GuestReview {
  id: string;
  author: string;
  role: string;
  city: string;
  rating: number;
  quote: string;
  ordered: string;
  visitDate: string;
}

export interface CartItem {
  cartKey: string;
  pizza: PizzaItem;
  size: '10"' | '12"' | '16"';
  crust: 'Neapolitan Thin' | 'Garlic Herb' | 'Gluten-Free';
  extras: string[];
  unitPrice: number;
  quantity: number;
}

const ASSET_BASE = import.meta.env.BASE_URL;

export const HERO_IMAGES = {
  diningHall: `${ASSET_BASE}assets/aistudio/image_c8017148.png`,
  miniChefsWorkshop: `${ASSET_BASE}assets/aistudio/image_36e955af.png`,
  masterChefToss: `${ASSET_BASE}assets/aistudio/image_2dde3cef.png`,
  ovenFlameBake: `${ASSET_BASE}assets/aistudio/image_4b20ce24.png`,
} as const;

export const PIZZA_STAGES: PizzaProcessStage[] = [
  {
    id: 1,
    number: '01',
    title: 'Tiny Chefs Report to the Bench',
    shortLabel: 'Arrival',
    description:
      'As morning oak embers catch inside the brick dome, our miniature kitchen brigade steps onto the dusted walnut workbench around a fresh 48-hour dough ball.',
    detail: '22°C dough rest · dusted Tipo 00 bench',
    progress: 0.0,
    durationLabel: 'Bench Prep',
  },
  {
    id: 2,
    number: '02',
    title: 'Kneading & Shaping the Dough',
    shortLabel: 'Knead',
    description:
      'Our dough masters gently dimple the center outward, preserving thousands of tiny cold-fermented air pockets that will puff into our signature leopard-spotted crust.',
    detail: '65% hydration · hand-dimpled center',
    progress: 0.125,
    durationLabel: 'Hand Press',
  },
  {
    id: 3,
    number: '03',
    title: 'Stretching & Spinning in Mid-Air',
    shortLabel: 'Spin',
    description:
      'With a quick flick of the wrists, the dough launches skyward, spinning gracefully as fine clouds of semolina flour shimmer across the warm oven light.',
    detail: '30 cm diameter · airy cornicione rim',
    progress: 0.25,
    durationLabel: 'Mid-Air Toss',
  },
  {
    id: 4,
    number: '04',
    title: 'Rolling Out San Marzano Sauce',
    shortLabel: 'Sauce',
    description:
      'Miniature chefs steer tiny crimson rollers across the dough in concentric spirals, coating every ridge with crushed DOP San Marzano tomatoes and sea salt.',
    detail: 'Raw hand-crushed DOP tomatoes',
    progress: 0.375,
    durationLabel: 'Spiral Coat',
  },
  {
    id: 5,
    number: '05',
    title: 'Forklifts Deliver Fior di Latte',
    shortLabel: 'Cheese',
    description:
      'A tiny yellow forklift hauls fresh slabs of milky Campania mozzarella onto the canvas, where gentle warmth softens every edge into velvety pools.',
    detail: 'Fresh morning-pulled Fior di Latte',
    progress: 0.5,
    durationLabel: 'Cheese Drop',
  },
  {
    id: 6,
    number: '06',
    title: 'Crane Hoists Pepperoni & Toppings',
    shortLabel: 'Toppings',
    description:
      'Overhead, the yellow tower crane lowers spiced pepperoni slices precisely into place while basil leaves, olives, and roasted peppers arc through the air.',
    detail: 'Precision crane placement · fresh basil',
    progress: 0.625,
    durationLabel: 'Air Lift',
  },
  {
    id: 7,
    number: '07',
    title: 'Gliding Into the Brick Oven',
    shortLabel: 'Load Oven',
    description:
      'Our oven keeper slides the seasoned wooden peel cleanly beneath the dressed pie and delivers it straight onto the glowing volcanic stone hearth.',
    detail: 'Ashwood peel · smooth stone transfer',
    progress: 0.75,
    durationLabel: 'Oven Entry',
  },
  {
    id: 8,
    number: '08',
    title: 'Roaring 485°C Wood-Fire Bake',
    shortLabel: 'Fire Bake',
    description:
      'Seasoned oak flames lick across the vaulted dome as glowing sparks rise. In ninety dramatic seconds, mozzarella bubbles and the crust blooms with smoky blisters.',
    detail: '485°C hearth · 90-second oak bake',
    progress: 0.875,
    durationLabel: '90s Flame',
  },
  {
    id: 9,
    number: '09',
    title: 'The Golden Masterpiece Reveal',
    shortLabel: 'Reveal',
    description:
      'Steaming, aromatic, and crisp at the edge while pillowy inside, the finished pizza glides onto the carving board ready for your table.',
    detail: 'Finished with extra-virgin olive oil',
    progress: 1.0,
    durationLabel: 'Served Hot',
  },
];

export const MENU_ITEMS: PizzaItem[] = [
  {
    id: 'margherita-classica',
    name: 'Margherita Classica',
    category: 'Classic',
    description:
      'Hand-crushed San Marzano DOP tomatoes, creamy Fior di Latte, torn Genovese basil, and cold-pressed Sicilian olive oil.',
    price: 18,
    featured: true,
    ingredients: ['San Marzano DOP', 'Fior di Latte', 'Fresh Basil', 'Olive Oil'],
    accentColor: '#c9382a',
    crustStyle: 'charred',
    toppingKind: 'margherita',
    prepNote: '90s Wood Bake',
  },
  {
    id: 'premaman-pepperoni',
    name: 'Premaman Pepperoni Crane',
    category: 'Specials',
    description:
      'Our signature workshop favorite layered with double cupped artisan pepperoni, bubbling mozzarella, oregano, and hot blossom honey.',
    price: 23,
    featured: true,
    ingredients: ['Cupped Pepperoni', 'San Marzano', 'Mozzarella', 'Hot Honey'],
    accentColor: '#b83227',
    crustStyle: 'charred',
    toppingKind: 'pepperoni',
    prepNote: 'House Signature',
    spiceLevel: 'Mild',
  },
  {
    id: 'inferno-diavola',
    name: 'Inferno Diavola',
    category: 'Specials',
    description:
      'Spicy Calabrian salami, blistered red chili rings, aged provolone, charred red onion, and crushed tomato emulsion.',
    price: 24,
    featured: true,
    ingredients: ['Calabrian Salami', 'Fresh Chili', 'Provolone', 'Red Onion'],
    accentColor: '#d44234',
    crustStyle: 'charred',
    toppingKind: 'diavola',
    prepNote: 'Chef Heat Pick',
    spiceLevel: 'Fiery',
  },
  {
    id: 'tartufo-bosco',
    name: 'Tartufo del Bosco',
    category: 'White Pies',
    description:
      'Wild roasted cremini and porcini mushrooms over velvety fontina cream, black truffle oil, fresh thyme, and flaky sea salt.',
    price: 25,
    featured: true,
    ingredients: ['Wild Mushrooms', 'Fontina', 'Truffle Oil', 'Thyme'],
    accentColor: '#b8864a',
    crustStyle: 'golden',
    toppingKind: 'truffle',
    prepNote: 'Seasonal Reserve',
  },
  {
    id: 'prosciutto-rucola',
    name: 'Prosciutto & Wild Rucola',
    category: 'Specials',
    description:
      '24-month aged Parma prosciutto draped post-bake over bright tomato sauce, baby arugula, and shaved Parmigiano-Reggiano.',
    price: 24,
    ingredients: ['Parma Prosciutto', 'Wild Arugula', 'Parmigiano', 'Tomato'],
    accentColor: '#c95c4b',
    crustStyle: 'classic',
    toppingKind: 'prosciutto',
    prepNote: 'Cold-Finished',
  },
  {
    id: 'napoli-marinara',
    name: 'Napoli Marinara',
    category: 'Classic',
    description:
      'Pure Neapolitan tradition: crushed San Marzano tomatoes, thin-sliced roasted garlic, mountain oregano, and fragrant basil oil.',
    price: 16,
    ingredients: ['San Marzano DOP', 'Roasted Garlic', 'Oregano', 'Olive Oil'],
    accentColor: '#a8291e',
    crustStyle: 'charred',
    toppingKind: 'margherita',
    prepNote: 'Dairy-Free Classic',
  },
  {
    id: 'capricciosa-reale',
    name: 'Capricciosa Reale',
    category: 'Classic',
    description:
      'Roman artichoke hearts, Gaeta black olives, roasted mushrooms, cured ham, and bubbling Fior di Latte.',
    price: 22,
    ingredients: ['Artichoke Hearts', 'Gaeta Olives', 'Mushrooms', 'Fior di Latte'],
    accentColor: '#9c4e2e',
    crustStyle: 'charred',
    toppingKind: 'capricciosa',
    prepNote: 'Balanced Classic',
  },
  {
    id: 'quattro-formaggi',
    name: 'Quattro Formaggi Oro',
    category: 'White Pies',
    description:
      'A molten quartet of Gorgonzola dolce, aged Parmigiano, smoked scamorza, and fresh ricotta kissed with cracked black pepper.',
    price: 21,
    ingredients: ['Gorgonzola', 'Parmigiano', 'Scamorza', 'Ricotta'],
    accentColor: '#d99e43',
    crustStyle: 'golden',
    toppingKind: 'quattro',
    prepNote: 'Rich & Velvety',
  },
  {
    id: 'pesto-genovese',
    name: 'Pistacchio & Basil Pesto',
    category: 'White Pies',
    description:
      'Bright stone-ground Genovese basil pesto, crushed Bronte pistachios, slow-roasted yellow cherry tomatoes, and buffalo burrata.',
    price: 23,
    ingredients: ['Basil Pesto', 'Pistachios', 'Yellow Tomatoes', 'Burrata'],
    accentColor: '#4d7a52',
    crustStyle: 'herb',
    toppingKind: 'pesto',
    prepNote: 'Herb-Forward',
  },
  {
    id: 'garlic-knots',
    name: 'Wood-Fired Garlic Knots',
    category: 'Sides & Drinks',
    description:
      'Six pillowy 48-hour dough knots brushed with roasted garlic butter, parsley, and warm Parmigiano, served with marinara dip.',
    price: 11,
    ingredients: ['48h Dough', 'Roasted Garlic', 'Parsley', 'Marinara'],
    accentColor: '#c98838',
    crustStyle: 'golden',
    toppingKind: 'garlic',
    prepNote: 'Fresh Batch',
  },
  {
    id: 'burrata-bowl',
    name: 'Warm Burrata & Heirloom',
    category: 'Sides & Drinks',
    description:
      'Creamy Pugliese burrata with oven-blistered heirloom tomatoes, aged Modena balsamic glaze, and wood-toasted flatbread.',
    price: 15,
    ingredients: ['Burrata', 'Heirloom Tomatoes', 'Balsamic', 'Flatbread'],
    accentColor: '#d6a468',
    crustStyle: 'classic',
    toppingKind: 'burrata',
    prepNote: 'Table Share',
  },
  {
    id: 'tiramisu-espresso',
    name: 'Espresso Mascarpone Tiramisu',
    category: 'Sides & Drinks',
    description:
      'Savoiardi soaked in dark Italian espresso, whipped mascarpone cream, bitter Valrhona cocoa, and toasted hazelnut crunch.',
    price: 12,
    ingredients: ['Espresso', 'Mascarpone', 'Cocoa', 'Hazelnut'],
    accentColor: '#6b4226',
    crustStyle: 'classic',
    toppingKind: 'tiramisu',
    prepNote: 'Made Daily',
  },
];

export const INGREDIENTS: IngredientItem[] = [
  {
    id: 'san-marzano',
    name: 'San Marzano DOP Tomatoes',
    origin: 'Campania Volcanic Soil',
    note: 'Sun-ripened along Mount Vesuvius and crushed raw with only sea salt for bright natural sweetness.',
    kind: 'tomato',
  },
  {
    id: 'tipo-00',
    name: 'Caputo Tipo 00 Flour',
    origin: 'Naples Mill',
    note: 'Ultra-fine soft wheat flour fermented slowly for 48 hours so every slice feels light and crisp.',
    kind: 'flour',
  },
  {
    id: 'fior-di-latte',
    name: 'Fior di Latte Mozzarella',
    origin: 'Morning-Pulled Dairy',
    note: 'Hand-braided milk mozzarella delivered fresh daily, melting into clean glossy ribbons without heaviness.',
    kind: 'mozzarella',
  },
  {
    id: 'olive-oil',
    name: 'First-Press Olive Oil',
    origin: 'Sicilian Hills',
    note: 'Peppery green extra-virgin oil drizzled just after the oven to lift aroma across every crust bubble.',
    kind: 'oliveoil',
  },
  {
    id: 'basil',
    name: 'Sweet Genovese Basil',
    origin: 'Local Greenhouse',
    note: 'Plucked right before service so the tender leaves perfume the steaming cheese the moment they touch.',
    kind: 'basil',
  },
  {
    id: 'chili',
    name: 'Calabrian Chili Peppers',
    origin: 'Southern Italy',
    note: 'Oak-smoked ruby peppers balanced with honey for a bright, lingering warmth across our spicy pies.',
    kind: 'chili',
  },
];

export const LITTLE_CHEFS: ChefMember[] = [
  {
    id: 'nonno-marco',
    name: 'Nonno Marco',
    role: 'Master Pizzaiolo',
    specialty: '48-Hour Dough Fermentation',
    bio: 'Reads humidity with a glance and spins every dough disc into a weightless halo before it touches the peel.',
    favoritePie: 'Margherita Classica',
    hatColor: '#fbf6ee',
    accent: '#e07a2b',
    tool: 'dough',
  },
  {
    id: 'chef-luca',
    name: 'Luca Bellini',
    role: 'Sauce Roller Lead',
    specialty: 'San Marzano Spiral Painting',
    bio: 'Commands the crimson roller crew to lay an even, bright coat right up to the puffy cornicione border.',
    favoritePie: 'Napoli Marinara',
    hatColor: '#fbf6ee',
    accent: '#b83227',
    tool: 'roller',
  },
  {
    id: 'matteo-crane',
    name: 'Matteo Conti',
    role: 'Crane Operator',
    specialty: 'Precision Topping Placement',
    bio: 'Operates the miniature yellow tower crane with pinpoint grace, dropping pepperoni cups onto every golden quadrant.',
    favoritePie: 'Premaman Pepperoni Crane',
    hatColor: '#e8a849',
    accent: '#c85c1b',
    tool: 'crane',
  },
  {
    id: 'sofia-ferri',
    name: 'Sofia Ferri',
    role: 'Cheese Logistics',
    specialty: 'Fior di Latte Delivery',
    bio: 'Drives the cheese forklift from cold crate to warm center, ensuring silky mozzarella pools in every bite.',
    favoritePie: 'Quattro Formaggi Oro',
    hatColor: '#fbf6ee',
    accent: '#e8a849',
    tool: 'forklift',
  },
  {
    id: 'bruno-rocca',
    name: 'Bruno Rocca',
    role: 'Oven Keeper',
    specialty: '485°C Oak Flame Control',
    bio: 'Balances seasoned white oak logs inside the brick dome and times every 90-second turn by sight and crackle.',
    favoritePie: 'Inferno Diavola',
    hatColor: '#f4eadb',
    accent: '#d44234',
    tool: 'peel',
  },
];

export const GUEST_REVIEWS: GuestReview[] = [
  {
    id: 'rev-1',
    author: 'Elena Vance',
    role: 'Food Writer',
    city: 'Brooklyn, NY',
    rating: 5,
    quote:
      'Watching the dough go from dusted bench to roaring brick dome felt downright theatrical—and the crust blistered to a featherlight crunch I have only tasted in Naples.',
    ordered: 'Margherita Classica',
    visitDate: 'February 2026',
  },
  {
    id: 'rev-2',
    author: 'Daniel Okafor',
    role: 'Product Designer',
    city: 'Chicago, IL',
    rating: 5,
    quote:
      'Premaman pairs playful craft with serious oven discipline. The cupped pepperoni with hot honey hits the ideal balance of smoky char, crisp edge, and bright tomato acidity.',
    ordered: 'Premaman Pepperoni Crane',
    visitDate: 'March 2026',
  },
  {
    id: 'rev-3',
    author: 'Claire Moreau',
    role: 'Hospitality Director',
    city: 'Austin, TX',
    rating: 5,
    quote:
      'Warm candlelight, fragrant oak smoke, and the kindest kitchen crew around. The wild truffle white pie arrived bubbling at the table and vanished in three minutes flat.',
    ordered: 'Tartufo del Bosco',
    visitDate: 'January 2026',
  },
];

export const EXTRA_TOPPINGS = [
  { id: 'extra-basil', label: 'Fresh Basil', price: 1.5 },
  { id: 'extra-honey', label: 'Hot Blossom Honey', price: 2.0 },
  { id: 'extra-burrata', label: 'Pugliese Burrata', price: 4.5 },
  { id: 'extra-truffle', label: 'Black Truffle Oil', price: 3.0 },
  { id: 'extra-pepperoni', label: 'Extra Cupped Pepperoni', price: 3.5 },
  { id: 'extra-olives', label: 'Gaeta Olives', price: 2.0 },
];

export const SIZE_MULTIPLIERS: Record<'10"' | '12"' | '16"', number> = {
  '10"': 0,
  '12"': 4,
  '16"': 9,
};
