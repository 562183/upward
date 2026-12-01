// Journal articles (original Upward content). Body is simple blocks: ['h', text] | ['p', text] | ['ul', [items]]
export const ARTICLES = [
  {
    slug: 'splitting-a-trail-into-days', title: 'How to split a long trail into days', tag: 'Planning', trail: null, mins: 6,
    summary: 'Distance is only half of it. A practical way to set daily stages that you will actually enjoy walking.',
    body: [
      ['p', 'Most guidebooks offer one standard itinerary. It is a good starting point, but it was written for an average hiker on an average day, and you are neither. Here is how we think about stages when we plan.'],
      ['h', 'Start with time, not kilometres'],
      ['p', 'Twenty kilometres on a canal towpath and twenty kilometres over two alpine passes are completely different days. Upward estimates walking time with the DIN 33466 rule used by Alpine clubs: about 4 km an hour on the flat, 300 metres an hour going up and 500 metres an hour going down, combined so that the bigger of the two counts fully and the smaller counts half.'],
      ['p', 'For most fit hikers carrying a hut-to-hut pack, five to seven hours of walking time is a full day once you add breaks, photos and lunch.'],
      ['h', 'Put the hard days early, but not first'],
      ['ul', ['A short first day lets you fix blisters and pack problems before they matter.', 'Days two to four are when legs are fresh and motivation is high. Use them for the big climbs.', 'Leave a flexible or short day near the end in case weather forces a rest.']],
      ['h', 'Let the beds decide the last kilometre'],
      ['p', 'Once you have rough stage lengths, snap each one to an actual place to sleep. On the planner, drag a stage end along the route and the nearby huts and guesthouses appear in that day\'s card. A stage that is 2 km longer but ends at a staffed hut with dinner beats one that ends in the middle of nowhere.'],
      ['h', 'Check the profile, then check it again'],
      ['p', 'Look at each day\'s elevation profile, not just its total ascent. A day with one long climb in the morning feels very different from one that climbs in the afternoon heat. Use the weather per day to see which stages might be hot, wet or windy for your dates.'],
    ],
  },
  {
    slug: 'booking-huts-tour-du-mont-blanc', title: 'Booking huts on the Tour du Mont Blanc', tag: 'Tour du Mont Blanc', trail: 'tmb', mins: 5,
    summary: 'When to book, which nights fill first, and what to do when your favourite refuge is full.',
    body: [
      ['p', 'In July and August the TMB is busy, and the bottleneck is not the trail but the beds. Many refuges open bookings over the winter, and some popular nights sell out within days.'],
      ['h', 'Book the scarce nights first'],
      ['p', 'Work out which of your stage ends have only one or two places to stay, and book those before anything else. Valley towns such as Courmayeur and Champex have more choice, so they can wait.'],
      ['h', 'Have a plan B for every night'],
      ['ul', ['Look for a second option within an hour\'s walk of each stage end.', 'A short bus or lift ride can turn a full village into a workable one.', 'Some refuges keep a waiting list. It is worth asking politely.']],
      ['h', 'Half board is the norm'],
      ['p', 'Most refuges offer dinner, bed and breakfast. Bring a sleeping bag liner, as many require one, and carry cash because card machines in the mountains are not always reliable.'],
      ['p', 'Open the 10-day TMB in the planner to see every staffed refuge, gîte and hotel near the route, with links where they publish one.'],
    ],
  },
  {
    slug: 'hut-to-hut-packing-list', title: 'What to pack for a hut-to-hut trek', tag: 'Gear', trail: null, mins: 7,
    summary: 'A lean list for staffed huts, and where the grams usually hide.',
    body: [
      ['p', 'When huts provide dinner, breakfast and blankets, you do not need a tent, stove or sleeping bag. That makes a base weight of 5 to 7 kg realistic without buying expensive ultralight gear.'],
      ['h', 'The essentials'],
      ['ul', ['Pack of 30 to 40 litres, with a liner or dry bags', 'Waterproof jacket and trousers, plus a warm insulated layer', 'Two sets of hiking clothes: one to walk in, one for the hut', 'Sleeping bag liner and earplugs', 'Headtorch, small first aid kit, sun protection', 'Water: two litres of capacity, more on dry stretches', 'Phone with offline maps and a power bank']],
      ['h', 'Where the weight hides'],
      ['p', 'Weigh everything once. Most people find that toiletries, spare clothes "just in case" and an oversized pack add the most. Decant toiletries into small bottles and leave the third shirt at home.'],
      ['p', 'Our gear list tool splits your weight into base, worn and consumables, and shows where you sit against a typical hut-to-hut pack.'],
    ],
  },
  {
    slug: 'laugavegur-what-to-expect', title: 'Laugavegur: what to expect', tag: 'Laugavegur', trail: 'lau', mins: 4,
    summary: 'Four days from Landmannalaugar to Þórsmörk: weather, river crossings and hut bookings.',
    body: [
      ['p', 'The Laugavegur packs an extraordinary range of landscapes into about 55 km. It is not technically hard, but conditions can be.'],
      ['h', 'Weather'],
      ['p', 'Even in July, snow patches linger around Hrafntinnusker and the wind can be fierce. Pack as for a cold, wet autumn day at home and check the forecast for each night\'s hut.'],
      ['h', 'River crossings'],
      ['p', 'Several streams are unbridged. Bring sandals or water shoes, cross in the morning when meltwater is lower, and unclip your hip belt.'],
      ['h', 'Huts and camping'],
      ['p', 'Mountain huts along the route book up early for summer. Campsites next to each hut are the flexible alternative if you carry a tent.'],
    ],
  },
  {
    slug: 'west-highland-way-in-seven-days', title: 'The West Highland Way in seven days', tag: 'West Highland Way', trail: 'whw', mins: 5,
    summary: 'A relaxed itinerary that avoids the long day around Loch Lomond.',
    body: [
      ['p', 'Many plans squeeze the Way into six days, which leaves a long, rough day along the loch. Seven days gives a better rhythm.'],
      ['h', 'Midges and weather'],
      ['p', 'From June to September midges can be relentless at dawn and dusk when there is no wind. A head net weighs almost nothing. Expect rain at some point, whatever the forecast says.'],
      ['h', 'Beds'],
      ['p', 'Accommodation is plentiful in the south but thin between Tyndrum and Kinlochleven. Book Bridge of Orchy and Kingshouse first.'],
      ['p', 'Open the West Highland Way in the planner and set it to seven days to see how the stages fall.'],
    ],
  },
  {
    slug: 'dolomites-alta-via-1-rifugi', title: 'Alta Via 1: life in the rifugi', tag: 'Alta Via 1', trail: 'av1', mins: 4,
    summary: 'Dinner, dorms and etiquette in the Dolomites\' mountain huts.',
    body: [
      ['p', 'The rifugi are half the reason to walk the AV1: generous food, big views and good company.'],
      ['h', 'How it works'],
      ['ul', ['Book ahead for July and August. Shoulder season is quieter.', 'Boots stay in the boot room. Huts provide slippers.', 'Dinner is usually served at a set time, so arrive with enough margin.', 'Hot showers are often on tokens and limited.']],
      ['h', 'Via ferrata sections'],
      ['p', 'A few optional sections use cables and ladders. The main route has easier alternatives, so you can choose on the day.'],
    ],
  },
];
export const bySlug = s => ARTICLES.find(a => a.slug === s);
