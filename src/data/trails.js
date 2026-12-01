// Trail catalogue. Route geometry, distance and elevation are generated at build
// time from OpenStreetMap (see scripts/build-data.mjs). Text here is our own.
// start/via are [lon, lat] used only to orient the OSM route.
export const TRAILS = [
  {
    id: 'tmb', rel: 124456, name: 'Tour du Mont Blanc', short: 'TMB',
    countries: ['France', 'Italy', 'Switzerland'], flags: ['🇫🇷', '🇮🇹', '🇨🇭'], region: 'Europe',
    days: [9, 11], season: 'Mid June to mid September', difficulty: 'Challenging',
    start: [6.799, 45.890], via: [6.727, 45.822], startName: 'Les Houches', endName: 'Les Houches',
    blurb: 'A full loop of the Mont Blanc massif through three countries, crossing high passes between alpine villages and staffed refuges.',
    about: [
      'The classic circuit runs anticlockwise from Les Houches in the Chamonix valley, through the Val Montjoie, over the Col de la Seigne into Italy\'s Val Veny and Courmayeur, along the Italian Val Ferret, into Switzerland via the Grand Col Ferret, and back to France over the Col de Balme.',
      'Nights are spent in mountain refuges, gîtes and small hotels. In July and August the popular refuges book out months ahead, so sort your beds before anything else.',
    ],
    highlights: ['Col de la Seigne border crossing', 'Balcony path above the Italian Val Ferret', 'Lac Blanc and the Aiguilles Rouges', 'Fenêtre d\'Arpette (alternative)'],
  },
  {
    id: 'whw', rel: 16287, name: 'West Highland Way', short: 'WHW',
    countries: ['Scotland'], flags: ['🏴󠁧󠁢󠁳󠁣󠁴󠁿'], region: 'UK',
    days: [6, 8], season: 'April to October', difficulty: 'Moderate',
    start: [-4.317, 55.942], startName: 'Milngavie', endName: 'Fort William',
    blurb: 'Scotland\'s best-known long-distance path, from the edge of Glasgow along Loch Lomond and across Rannoch Moor to the foot of Ben Nevis.',
    about: [
      'The route starts gently through farmland and the Mugdock woods, then follows the long, rough eastern shore of Loch Lomond before climbing into proper Highland country.',
      'Expect changeable weather and midges from June. There is plenty of accommodation, but the stretch around Kingshouse and Bridge of Orchy has few beds.',
    ],
    highlights: ['Conic Hill over Loch Lomond', 'Crossing Rannoch Moor', 'The Devil\'s Staircase', 'Finishing below Ben Nevis'],
  },
  {
    id: 'av1', rel: 177743, name: 'Alta Via 1', short: 'AV1',
    countries: ['Italy'], flags: ['🇮🇹'], region: 'Europe',
    days: [8, 11], season: 'Late June to late September', difficulty: 'Challenging',
    start: [12.085, 46.694], startName: 'Lago di Braies', endName: 'Belluno',
    blurb: 'The best-known high route through the Dolomites, linking rifugio to rifugio beneath pale limestone towers.',
    about: [
      'Starting at the lake of Braies, the route works south through the Fanes plateau, past the Lagazuoi and Cinque Torri, under the walls of the Civetta and down to Belluno.',
      'Rifugi serve hearty dinners and breakfast, so you can travel light. A few short sections use cables or ladders, with easier alternatives around most of them.',
    ],
    highlights: ['Lago di Braies at dawn', 'Rifugio Lagazuoi views', 'Cinque Torri', 'Civetta north face'],
  },
  {
    id: 'potb', rel: 4726204, name: 'Peaks of the Balkans', short: 'PotB',
    countries: ['Albania', 'Kosovo', 'Montenegro'], flags: ['🇦🇱', '🇽🇰', '🇲🇪'], region: 'Europe',
    days: [10, 13], season: 'Mid June to September', difficulty: 'Challenging',
    start: [19.774, 42.395], via: [19.888, 42.448], startName: 'Theth', endName: 'Theth',
    blurb: 'A cross-border loop through the Accursed Mountains, staying in family guesthouses in remote valleys.',
    about: [
      'The loop crosses national borders several times, so you need a cross-border permit arranged in advance.',
      'Guesthouses provide dinner, breakfast and often a packed lunch. Waymarking is patchy in places, so carry the route offline.',
    ],
    highlights: ['Valbona Pass', 'Lake Hrid', 'Doberdol', 'Rugova canyon'],
  },
  {
    id: 'gr20', rel: 12484370, name: 'GR20', short: 'GR20',
    countries: ['France (Corsica)'], flags: ['🇫🇷'], region: 'Europe',
    days: [13, 16], season: 'June to early October', difficulty: 'Very challenging',
    start: [8.855, 42.508], startName: 'Calenzana', endName: 'Conca',
    blurb: 'Corsica\'s granite spine, often called the toughest long-distance path in Europe.',
    about: [
      'The northern half is rocky and steep, with scrambling, chains and long days. The southern half is gentler, with beech forest and grassy plateaus.',
      'Refuges along the route are run by the regional park and should be booked ahead. Many hikers carry a tent as backup.',
    ],
    highlights: ['Cirque de la Solitude area', 'Lac de Nino', 'Aiguilles de Bavella'],
  },
  {
    id: 'lau', rel: 1225037, name: 'Laugavegur', short: 'Laugavegur', joinSegments: true,
    countries: ['Iceland'], flags: ['🇮🇸'], region: 'Europe',
    days: [3, 4], season: 'Late June to early September', difficulty: 'Moderate',
    start: [-19.06, 63.99], startName: 'Landmannalaugar', endName: 'Þórsmörk',
    blurb: 'Rhyolite mountains, steaming vents, black sand and glacier rivers, all in four days.',
    about: [
      'Walk from the hot springs of Landmannalaugar to the green valley of Þórsmörk, staying in mountain huts or campsites.',
      'Expect cold, wet and windy weather even in summer, plus unbridged river crossings.',
    ],
    highlights: ['Hrafntinnusker obsidian fields', 'Álftavatn lake', 'Markarfljót canyon'],
  },
  {
    id: 'tmr', rel: 10353523, name: 'Tour of Monte Rosa', short: 'TMR',
    countries: ['Switzerland', 'Italy'], flags: ['🇨🇭', '🇮🇹'], region: 'Europe',
    days: [9, 11], season: 'July to mid September', difficulty: 'Very challenging',
    start: [7.749, 46.021], via: [7.84, 46.19], startName: 'Zermatt', endName: 'Zermatt',
    blurb: 'A high, glaciated loop around Europe\'s second-highest massif, linking Swiss and Walser Italian valleys.',
    about: [
      'The highest point is the Theodulpass, crossed on glacier. Most people do that section with a guide or take a lift.',
      'Long ascents and descents make this one of the most demanding hut tours in the Alps.',
    ],
    highlights: ['Europaweg above the Mattertal', 'Monte Moro Pass', 'Walser villages of Alagna and Gressoney'],
  },
  {
    id: 'cot', rel: 65239, name: 'Cotswold Way', short: 'CW',
    countries: ['England'], flags: ['🏴󠁧󠁢󠁥󠁮󠁧󠁿'], region: 'UK',
    days: [7, 10], season: 'All year (best April to October)', difficulty: 'Easy to moderate',
    start: [-1.78, 52.05], startName: 'Chipping Campden', endName: 'Bath',
    blurb: 'Honey-stone villages and long views along the Cotswold escarpment, ending at Bath Abbey.',
    about: [
      'Waymarked with an acorn, the trail follows the western edge of the Cotswolds, dipping in and out of villages with pubs and B&Bs.',
      'The climbs are short and frequent rather than big, which adds up over the full distance.',
    ],
    highlights: ['Broadway Tower', 'Belas Knap long barrow', 'Arrival at Bath Abbey'],
  },
  {
    id: 'sdw', rel: 77976, name: 'South Downs Way', short: 'SDW',
    countries: ['England'], flags: ['🏴󠁧󠁢󠁥󠁮󠁧󠁿'], region: 'UK',
    days: [8, 9], season: 'All year (best April to October)', difficulty: 'Easy to moderate',
    start: [-1.31, 51.06], startName: 'Winchester', endName: 'Eastbourne',
    blurb: 'Chalk downland ridges from the old capital of Winchester to the white cliffs above Eastbourne.',
    about: [
      'Much of the route follows ancient ridge tracks, with wide views over the Weald and the sea.',
      'Water points are spaced out on the ridge, so plan where to refill on hot days.',
    ],
    highlights: ['Devil\'s Dyke', 'Seven Sisters cliffs', 'Beachy Head'],
  },
  {
    id: 'ot', rel: 1673569, name: 'Overland Track', short: 'Overland',
    countries: ['Australia (Tasmania)'], flags: ['🇦🇺'], region: 'Oceania',
    days: [5, 6], season: 'October to May (bookings required)', difficulty: 'Moderate',
    start: [145.95, -41.65], startName: 'Cradle Mountain', endName: 'Lake St Clair',
    blurb: 'Tasmania\'s alpine wilderness walk past Cradle Mountain to Australia\'s deepest lake.',
    about: [
      'From October to May you must book a departure date and walk north to south. Public huts are first come, first served, so carry a tent.',
      'Side trips to Cradle Mountain, Mount Ossa and the waterfalls of the Du Cane Gap are worth the extra days.',
    ],
    highlights: ['Cradle Mountain summit side trip', 'Mount Ossa, Tasmania\'s highest peak', 'Du Cane waterfalls'],
  },
  {
    id: 'mil', rel: 1385121, name: 'Milford Track', short: 'Milford',
    countries: ['New Zealand'], flags: ['🇳🇿'], region: 'Oceania',
    days: [4, 4], season: 'Late October to late April', difficulty: 'Moderate',
    start: [167.98, -44.94], startName: 'Glade Wharf', endName: 'Sandfly Point',
    blurb: 'A rainforest valley, the Mackinnon Pass and Sutherland Falls, on one of New Zealand\'s Great Walks.',
    about: [
      'In the Great Walks season the track runs one way over four days, with a set number of nights in each Department of Conservation hut.',
      'Bookings open months ahead and sell out quickly.',
    ],
    highlights: ['Clinton Valley', 'Mackinnon Pass', 'Sutherland Falls side trip'],
  },
];

export const REGIONS = ['Europe', 'UK', 'Oceania'];
export const byId = id => TRAILS.find(t => t.id === id);
