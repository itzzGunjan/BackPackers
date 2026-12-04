// Built-in travel data for the trip planner. Costs are rough per-person estimates in INR
// for planning only; prices change, so the app always labels them as estimates.

export type Interest = 'nature' | 'adventure' | 'culture' | 'food' | 'nightlife' | 'relax'
export type Climate = 'cold' | 'mild' | 'hot' | 'monsoon'

export interface Place {
  name: string
  tags: Interest[]
  /** 1 = half day, 2 = full day */
  length: 1 | 2
  /** rough entry / activity cost per person in INR */
  cost: number
  note: string
}

export interface Destination {
  id: string
  name: string
  state: string
  kind: 'mountains' | 'beach' | 'desert' | 'city' | 'hills'
  blurb: string
  /** climate for each month, January first */
  climate: Climate[]
  bestMonths: number[] // 1-12
  /** multiplies the base daily cost (stay, food, local travel) */
  costFactor: number
  highAltitude?: boolean
  reach: string
  places: Place[]
  eat: string[]
  tips: string[]
}

const C = (s: string): Climate[] =>
  s.split(' ').map((c) => ({ c: 'cold', m: 'mild', h: 'hot', r: 'monsoon' })[c] as Climate)

export const DESTINATIONS: Destination[] = [
  {
    id: 'manali', name: 'Manali', state: 'Himachal Pradesh', kind: 'mountains',
    blurb: 'Snow peaks, apple orchards and cafes in Old Manali.',
    climate: C('c c c m m m r r m m c c'), bestMonths: [3, 4, 5, 6, 10], costFactor: 1,
    reach: 'Overnight Volvo bus from Delhi (12-14 h) or fly to Bhuntar (50 km).',
    places: [
      { name: 'Old Manali & Manu Temple', tags: ['culture', 'food', 'relax'], length: 1, cost: 0, note: 'Cafes, hippie lanes and the Manu temple.' },
      { name: 'Hadimba Devi Temple & Van Vihar', tags: ['culture', 'nature'], length: 1, cost: 50, note: 'Wooden pagoda temple in a deodar forest.' },
      { name: 'Solang Valley', tags: ['adventure', 'nature'], length: 2, cost: 1500, note: 'Paragliding, ropeway and snow in winter.' },
      { name: 'Atal Tunnel & Sissu', tags: ['nature', 'adventure'], length: 2, cost: 600, note: 'Drive through the tunnel to Lahaul; permit may be needed for vehicles.' },
      { name: 'Jogini Falls trek', tags: ['nature', 'adventure'], length: 1, cost: 0, note: 'Easy 2-3 h trek from Vashisht village.' },
      { name: 'Vashisht hot springs', tags: ['relax', 'culture'], length: 1, cost: 0, note: 'Natural hot water baths near a temple.' },
      { name: 'Mall Road & Tibetan market', tags: ['food', 'nightlife'], length: 1, cost: 0, note: 'Evening walk, street food and shopping.' },
      { name: 'Naggar Castle', tags: ['culture'], length: 1, cost: 50, note: 'Old castle with Kullu valley views.' },
    ],
    eat: ['Siddu', 'Trout fish', 'Momos & thukpa', 'Apple pie in Old Manali'],
    tips: ['Rohtang Pass needs an online permit and is closed in winter.', 'Carry cash: ATMs run dry in peak season.'],
  },
  {
    id: 'kasol', name: 'Kasol & Parvati Valley', state: 'Himachal Pradesh', kind: 'mountains',
    blurb: 'Riverside village, Israeli cafes and the Kheerganga trek.',
    climate: C('c c c m m m r r m m c c'), bestMonths: [3, 4, 5, 6, 9, 10], costFactor: 0.9,
    reach: 'Bus from Delhi to Bhuntar (12 h), then local bus or taxi to Kasol (1 h).',
    places: [
      { name: 'Kasol village & Parvati riverside', tags: ['relax', 'food', 'nightlife'], length: 1, cost: 0, note: 'Cafes along the river.' },
      { name: 'Chalal village walk', tags: ['nature', 'relax'], length: 1, cost: 0, note: '30 min forest walk across the bridge.' },
      { name: 'Manikaran Sahib', tags: ['culture', 'food'], length: 1, cost: 0, note: 'Gurudwara with hot springs and free langar.' },
      { name: 'Kheerganga trek (overnight)', tags: ['adventure', 'nature'], length: 2, cost: 800, note: '12 km trek from Barshaini, hot spring at the top; stay overnight in a camp.' },
      { name: 'Tosh village', tags: ['nature', 'relax'], length: 1, cost: 0, note: 'Mountain village at the end of the valley road.' },
      { name: 'Malana viewpoint hike', tags: ['adventure', 'culture'], length: 2, cost: 300, note: 'Respect local rules: do not touch people or temples in Malana.' },
    ],
    eat: ['Shakshuka', 'Israeli platters', 'Trout', 'Langar at Manikaran'],
    tips: ['Network is weak beyond Kasol; download offline maps.', 'Start Kheerganga before noon to reach before dark.'],
  },
  {
    id: 'rishikesh', name: 'Rishikesh', state: 'Uttarakhand', kind: 'hills',
    blurb: 'Yoga capital with Ganga rafting and riverside camps.',
    climate: C('m m m h h h r r r m m c'), bestMonths: [2, 3, 4, 10, 11], costFactor: 0.8,
    reach: 'Bus from Delhi (6-7 h) or train to Haridwar then 45 min by road.',
    places: [
      { name: 'Laxman Jhula & Ram Jhula', tags: ['culture', 'food'], length: 1, cost: 0, note: 'Bridges, ashrams and cafes.' },
      { name: 'Triveni Ghat Ganga aarti', tags: ['culture'], length: 1, cost: 0, note: 'Evening aarti around sunset.' },
      { name: 'River rafting (Shivpuri)', tags: ['adventure'], length: 1, cost: 1000, note: '16 km stretch; rafting stops in monsoon (July-Sept).' },
      { name: 'Beatles Ashram', tags: ['culture', 'relax'], length: 1, cost: 150, note: 'Graffiti-covered abandoned ashram.' },
      { name: 'Neer Garh waterfall', tags: ['nature'], length: 1, cost: 30, note: 'Short hike to a waterfall.' },
      { name: 'Kunjapuri sunrise', tags: ['nature', 'culture'], length: 1, cost: 0, note: 'Leave by 4:30 am for Himalayan sunrise.' },
      { name: 'Bungee jumping (Mohan Chatti)', tags: ['adventure'], length: 1, cost: 3700, note: 'Book in advance.' },
      { name: 'Yoga class & cafe hopping', tags: ['relax', 'food'], length: 1, cost: 400, note: 'Drop-in classes at many ashrams.' },
    ],
    eat: ['Aloo puri at Chotiwala', 'Cafe-style pancakes', 'Fruit bowls'],
    tips: ['Rishikesh is vegetarian and alcohol-free.', 'The river is cold and fast; swim only at safe ghats.'],
  },
  {
    id: 'mcleodganj', name: 'McLeod Ganj', state: 'Himachal Pradesh', kind: 'mountains',
    blurb: 'Little Lhasa: monasteries, momos and the Triund trek.',
    climate: C('c c m m m m r r m m m c'), bestMonths: [3, 4, 5, 6, 10, 11], costFactor: 0.85,
    reach: 'Overnight bus from Delhi to McLeod Ganj (10-12 h) or fly to Gaggal (Dharamshala).',
    places: [
      { name: 'Tsuglagkhang (Dalai Lama temple)', tags: ['culture'], length: 1, cost: 0, note: 'Main temple and Tibet museum.' },
      { name: 'Triund trek', tags: ['adventure', 'nature'], length: 2, cost: 300, note: '9 km one way from Dharamkot; camp overnight or return same day.' },
      { name: 'Bhagsu waterfall & Shiva cafe', tags: ['nature', 'relax'], length: 1, cost: 0, note: 'Easy walk to the falls.' },
      { name: 'Dharamkot cafes', tags: ['food', 'relax'], length: 1, cost: 0, note: 'Quiet village above McLeod.' },
      { name: 'Naddi sunset point', tags: ['nature'], length: 1, cost: 0, note: 'Dhauladhar views at sunset.' },
      { name: 'Norbulingka Institute', tags: ['culture'], length: 1, cost: 100, note: 'Tibetan arts and gardens, 15 km away.' },
    ],
    eat: ['Momos & thenthuk', 'Tibetan bread', 'Laphing'],
    tips: ['Weather changes fast: carry a rain jacket even in summer.', 'Start Triund early to avoid afternoon clouds.'],
  },
  {
    id: 'leh', name: 'Leh-Ladakh', state: 'Ladakh', kind: 'mountains',
    blurb: 'High desert, monasteries, Pangong and Khardung La.',
    climate: C('c c c c m m m m m c c c'), bestMonths: [5, 6, 7, 8, 9], costFactor: 1.3, highAltitude: true,
    reach: 'Fly to Leh, or road from Manali/Srinagar (open roughly June to October).',
    places: [
      { name: 'Leh Palace & Shanti Stupa', tags: ['culture'], length: 1, cost: 100, note: 'Sunset at Shanti Stupa.' },
      { name: 'Leh market & cafes', tags: ['food', 'relax'], length: 1, cost: 0, note: 'Easy walk for acclimatization.' },
      { name: 'Thiksey & Hemis monasteries', tags: ['culture'], length: 2, cost: 200, note: 'Go early for the Thiksey morning prayer.' },
      { name: 'Khardung La', tags: ['adventure', 'nature'], length: 1, cost: 0, note: 'High pass; do not stay long at the top.' },
      { name: 'Nubra Valley (overnight)', tags: ['nature', 'adventure'], length: 2, cost: 1500, note: 'Sand dunes, Bactrian camels, Diskit monastery.' },
      { name: 'Pangong Lake (overnight)', tags: ['nature', 'relax'], length: 2, cost: 1500, note: '5-6 h drive; nights are very cold.' },
      { name: 'Magnetic Hill & Sangam', tags: ['nature', 'adventure'], length: 1, cost: 0, note: 'Indus-Zanskar confluence; rafting in summer.' },
    ],
    eat: ['Thukpa', 'Skyu', 'Butter tea', 'Apricot jam'],
    tips: ['Rest completely on day 1 to acclimatize; altitude sickness is serious.', 'Inner Line Permit is needed for Nubra and Pangong.', 'Only postpaid SIMs work in Ladakh.'],
  },
  {
    id: 'goa', name: 'Goa', state: 'Goa', kind: 'beach',
    blurb: 'Beaches, shacks, forts and Portuguese-era churches.',
    climate: C('m m h h h r r r r m m m'), bestMonths: [11, 12, 1, 2, 3], costFactor: 1.2,
    reach: 'Train to Madgaon/Thivim or fly to Goa (GOX/GOI).',
    places: [
      { name: 'Anjuna & Vagator beaches', tags: ['relax', 'nightlife'], length: 1, cost: 0, note: 'Sunset at Chapora Fort.' },
      { name: 'Old Goa churches', tags: ['culture'], length: 1, cost: 0, note: 'Basilica of Bom Jesus, Se Cathedral.' },
      { name: 'Fontainhas, Panjim', tags: ['culture', 'food'], length: 1, cost: 0, note: 'Colourful Latin quarter.' },
      { name: 'Dudhsagar Falls', tags: ['nature', 'adventure'], length: 2, cost: 1200, note: 'Jeep safari; often closed in peak monsoon.' },
      { name: 'Palolem & Butterfly beach', tags: ['relax', 'nature'], length: 2, cost: 600, note: 'South Goa, calmer; boat to Butterfly beach.' },
      { name: 'Water sports at Baga/Calangute', tags: ['adventure'], length: 1, cost: 1500, note: 'Parasailing, jet ski.' },
      { name: 'Saturday night market, Arpora', tags: ['nightlife', 'food'], length: 1, cost: 0, note: 'Open in season (Nov-Apr).' },
      { name: 'Spice plantation', tags: ['nature', 'food'], length: 1, cost: 500, note: 'Tour with a Goan lunch.' },
    ],
    eat: ['Fish curry rice', 'Pork vindaloo', 'Bebinca', 'Ros omelette'],
    tips: ['Rent a scooter (licence needed) - it is the cheapest way around.', 'Sea is rough in monsoon; follow lifeguard flags.'],
  },
  {
    id: 'gokarna', name: 'Gokarna', state: 'Karnataka', kind: 'beach',
    blurb: 'Quiet beach-hopping treks and a temple town.',
    climate: C('m m h h h r r r r m m m'), bestMonths: [10, 11, 12, 1, 2, 3], costFactor: 0.85,
    reach: 'Train to Gokarna Road station or bus from Bengaluru/Goa.',
    places: [
      { name: 'Om Beach', tags: ['relax', 'food'], length: 1, cost: 0, note: 'Shacks and calm water.' },
      { name: 'Beach trek: Kudle - Om - Half Moon - Paradise', tags: ['adventure', 'nature'], length: 2, cost: 300, note: 'Coastal trek; take a boat back.' },
      { name: 'Mahabaleshwar Temple', tags: ['culture'], length: 1, cost: 0, note: 'Dress code applies.' },
      { name: 'Kudle Beach sunset', tags: ['relax', 'nightlife'], length: 1, cost: 0, note: 'Popular with backpackers.' },
      { name: 'Mirjan Fort', tags: ['culture', 'nature'], length: 1, cost: 0, note: '20 km away, moss-covered fort.' },
    ],
    eat: ['Fish thali', 'Neer dosa', 'Banana pancakes at shacks'],
    tips: ['Carry a torch for the beach trek.', 'Shacks on Half Moon/Paradise close in monsoon.'],
  },
  {
    id: 'varkala', name: 'Varkala', state: 'Kerala', kind: 'beach',
    blurb: 'Red cliffs above the beach, cafes and Ayurveda.',
    climate: C('h h h h h r r r m m r m'), bestMonths: [11, 12, 1, 2, 3], costFactor: 0.95,
    reach: 'Train to Varkala Sivagiri, or fly to Thiruvananthapuram (45 km).',
    places: [
      { name: 'North Cliff walk & cafes', tags: ['food', 'relax', 'nightlife'], length: 1, cost: 0, note: 'Sunset from the cliff.' },
      { name: 'Papanasam beach & Janardhana temple', tags: ['culture', 'relax'], length: 1, cost: 0, note: 'Holy beach below the cliff.' },
      { name: 'Surfing lesson', tags: ['adventure'], length: 1, cost: 1500, note: 'Beginner lessons in season.' },
      { name: 'Kappil backwaters', tags: ['nature', 'relax'], length: 1, cost: 500, note: 'Where backwaters meet the sea.' },
      { name: 'Ayurvedic massage', tags: ['relax'], length: 1, cost: 1200, note: 'Choose a certified centre.' },
      { name: 'Jatayu Earth Center', tags: ['adventure', 'culture'], length: 2, cost: 500, note: 'Giant sculpture and cable car, 1 h away.' },
    ],
    eat: ['Kerala fish curry', 'Appam & stew', 'Seafood grills on the cliff'],
    tips: ['Currents are strong; swim only at lifeguard areas.', 'Cliff edge has no railing in places - careful at night.'],
  },
  {
    id: 'jaipur', name: 'Jaipur', state: 'Rajasthan', kind: 'city',
    blurb: 'The Pink City: forts, palaces and bazaars.',
    climate: C('m m h h h h r r r h m m'), bestMonths: [10, 11, 12, 1, 2, 3], costFactor: 0.9,
    reach: 'Train or bus from Delhi (4-5 h); well connected by air.',
    places: [
      { name: 'Amber Fort', tags: ['culture'], length: 1, cost: 200, note: 'Go at opening time to avoid crowds.' },
      { name: 'Hawa Mahal & City Palace', tags: ['culture'], length: 1, cost: 400, note: 'Combine with Jantar Mantar.' },
      { name: 'Nahargarh Fort sunset', tags: ['nature', 'culture'], length: 1, cost: 200, note: 'Best city view at sunset.' },
      { name: 'Johari & Bapu bazaar', tags: ['food', 'culture'], length: 1, cost: 0, note: 'Textiles and street food.' },
      { name: 'Panna Meena ka Kund & Jal Mahal', tags: ['culture', 'relax'], length: 1, cost: 0, note: 'Stepwell photos.' },
      { name: 'Chokhi Dhani', tags: ['food', 'nightlife', 'culture'], length: 1, cost: 1000, note: 'Rajasthani village-style dinner.' },
    ],
    eat: ['Pyaaz kachori', 'Dal baati churma', 'Lassi at Lassiwala'],
    tips: ['Buy the composite ticket for multiple monuments.', 'Bargain in bazaars.'],
  },
  {
    id: 'udaipur', name: 'Udaipur', state: 'Rajasthan', kind: 'city',
    blurb: 'City of Lakes with rooftop cafes and palaces.',
    climate: C('m m h h h h r r r m m m'), bestMonths: [9, 10, 11, 12, 1, 2, 3], costFactor: 0.95,
    reach: 'Train or flight to Udaipur; buses from Jaipur and Ahmedabad.',
    places: [
      { name: 'City Palace', tags: ['culture'], length: 1, cost: 300, note: 'Largest palace complex in Rajasthan.' },
      { name: 'Lake Pichola boat ride', tags: ['relax', 'nature'], length: 1, cost: 400, note: 'Sunset ride is best.' },
      { name: 'Bagore ki Haveli dance show', tags: ['culture', 'nightlife'], length: 1, cost: 150, note: 'Evening folk dance.' },
      { name: 'Sajjangarh (Monsoon Palace)', tags: ['nature', 'culture'], length: 1, cost: 200, note: 'Hilltop sunset.' },
      { name: 'Kumbhalgarh Fort day trip', tags: ['culture', 'adventure'], length: 2, cost: 600, note: 'Second-longest wall in the world, 85 km away.' },
      { name: 'Rooftop cafes at Lal Ghat', tags: ['food', 'relax'], length: 1, cost: 0, note: 'Lake views.' },
    ],
    eat: ['Dal baati', 'Gatte ki sabzi', 'Mirchi vada'],
    tips: ['Lakes can be low before monsoon.', 'Many rooftops play Octopussy every evening.'],
  },
  {
    id: 'jaisalmer', name: 'Jaisalmer', state: 'Rajasthan', kind: 'desert',
    blurb: 'Golden fort, havelis and a night in the Thar desert.',
    climate: C('m m h h h h h h h h m m'), bestMonths: [10, 11, 12, 1, 2], costFactor: 0.9,
    reach: 'Overnight train from Delhi or Jaipur.',
    places: [
      { name: 'Jaisalmer Fort (living fort)', tags: ['culture'], length: 1, cost: 0, note: 'People still live inside.' },
      { name: 'Patwon ki Haveli', tags: ['culture'], length: 1, cost: 100, note: 'Carved sandstone mansions.' },
      { name: 'Sam dunes camel safari & desert camp', tags: ['adventure', 'nightlife', 'nature'], length: 2, cost: 2000, note: 'Stay overnight under the stars.' },
      { name: 'Gadisar Lake', tags: ['relax', 'culture'], length: 1, cost: 0, note: 'Sunrise boat ride.' },
      { name: 'Kuldhara abandoned village', tags: ['culture', 'adventure'], length: 1, cost: 50, note: 'Ghost village on the way to Sam.' },
    ],
    eat: ['Ker sangri', 'Makhaniya lassi', 'Ghotua laddoo'],
    tips: ['Desert nights are cold in winter: carry a warm layer.', 'Avoid April-August: over 45°C.'],
  },
  {
    id: 'hampi', name: 'Hampi', state: 'Karnataka', kind: 'hills',
    blurb: 'Boulder landscapes and ruins of the Vijayanagara empire.',
    climate: C('m m h h h r r r r m m m'), bestMonths: [10, 11, 12, 1, 2], costFactor: 0.75,
    reach: 'Overnight train or bus to Hosapete (13 km), then auto.',
    places: [
      { name: 'Virupaksha Temple & Hampi Bazaar', tags: ['culture'], length: 1, cost: 0, note: 'Still an active temple.' },
      { name: 'Vittala Temple & stone chariot', tags: ['culture'], length: 1, cost: 40, note: 'Musical pillars.' },
      { name: 'Matanga Hill sunrise', tags: ['nature', 'adventure'], length: 1, cost: 0, note: 'Short climb, best sunrise.' },
      { name: 'Royal Enclosure & Lotus Mahal', tags: ['culture'], length: 1, cost: 40, note: 'Rent a cycle.' },
      { name: 'Coracle ride & Hippie Island', tags: ['relax', 'food'], length: 1, cost: 300, note: 'Across the Tungabhadra river.' },
      { name: 'Bouldering at Hampi', tags: ['adventure'], length: 1, cost: 800, note: 'World-famous; go with a guide.' },
      { name: 'Sanapur Lake', tags: ['nature', 'relax'], length: 1, cost: 0, note: 'Do not swim: crocodiles have been seen.' },
    ],
    eat: ['South Indian thali', 'Banana lassi', 'Israeli food on Hippie Island'],
    tips: ['Hire a cycle or scooter: ruins are spread over 25 sq km.', 'Hampi is very hot from March to May.'],
  },
  {
    id: 'pondicherry', name: 'Pondicherry', state: 'Puducherry', kind: 'beach',
    blurb: 'French quarter, Auroville and a calm promenade.',
    climate: C('m m h h h h h h h r r m'), bestMonths: [12, 1, 2, 3], costFactor: 0.95,
    reach: 'Bus from Chennai (3-4 h) or train to Puducherry.',
    places: [
      { name: 'White Town walk', tags: ['culture', 'food'], length: 1, cost: 0, note: 'French villas and cafes.' },
      { name: 'Promenade beach & Rock beach', tags: ['relax'], length: 1, cost: 0, note: 'Closed to vehicles in the evening.' },
      { name: 'Auroville & Matrimandir', tags: ['culture', 'relax'], length: 2, cost: 0, note: 'Book the Matrimandir inner visit in advance.' },
      { name: 'Paradise Beach', tags: ['relax', 'nature'], length: 1, cost: 300, note: 'Boat from Chunnambar.' },
      { name: 'Surfing at Serenity Beach', tags: ['adventure'], length: 1, cost: 1500, note: 'Beginner lessons available.' },
      { name: 'Sri Aurobindo Ashram', tags: ['culture'], length: 1, cost: 0, note: 'Silent meditation.' },
    ],
    eat: ['Croissants & crepes', 'Creole seafood', 'Filter coffee'],
    tips: ['Cyclone season is October-December; check forecasts.', 'Rent a cycle in White Town.'],
  },
  {
    id: 'varanasi', name: 'Varanasi', state: 'Uttar Pradesh', kind: 'city',
    blurb: 'Ancient ghats, the Ganga aarti and narrow lanes.',
    climate: C('m m h h h h r r r m m m'), bestMonths: [10, 11, 12, 1, 2, 3], costFactor: 0.75,
    reach: 'Train to Varanasi Junction or flight to Varanasi.',
    places: [
      { name: 'Dashashwamedh Ghat Ganga aarti', tags: ['culture'], length: 1, cost: 0, note: 'Evening aarti; arrive 45 min early.' },
      { name: 'Sunrise boat ride on the ghats', tags: ['culture', 'relax'], length: 1, cost: 300, note: 'Agree on the price before boarding.' },
      { name: 'Kashi Vishwanath Temple', tags: ['culture'], length: 1, cost: 0, note: 'Phones not allowed; long queues.' },
      { name: 'Sarnath', tags: ['culture'], length: 1, cost: 50, note: 'Where Buddha gave his first sermon.' },
      { name: 'Old city food walk', tags: ['food'], length: 1, cost: 300, note: 'Kachori, malaiyo (winter), lassi.' },
      { name: 'Assi Ghat & BHU', tags: ['relax', 'culture'], length: 1, cost: 0, note: 'Morning Subah-e-Banaras.' },
    ],
    eat: ['Kachori sabzi', 'Banarasi paan', 'Malaiyo', 'Blue Lassi'],
    tips: ['Ghats flood during monsoon; boat rides may stop.', 'Respect cremation ghats: no photos.'],
  },
  {
    id: 'darjeeling', name: 'Darjeeling', state: 'West Bengal', kind: 'hills',
    blurb: 'Tea gardens, toy train and Kanchenjunga sunrise.',
    climate: C('c c m m m r r r r m m c'), bestMonths: [3, 4, 5, 10, 11], costFactor: 0.9,
    reach: 'Train or flight to New Jalpaiguri/Bagdogra, then 3 h shared jeep.',
    places: [
      { name: 'Tiger Hill sunrise', tags: ['nature'], length: 1, cost: 100, note: 'Leave by 4 am; clear days in Oct-Nov.' },
      { name: 'Toy train joyride', tags: ['culture', 'relax'], length: 1, cost: 1500, note: 'UNESCO heritage railway; book online.' },
      { name: 'Happy Valley tea estate', tags: ['nature', 'food'], length: 1, cost: 100, note: 'Tea tasting.' },
      { name: 'Batasia Loop & Ghoom monastery', tags: ['culture'], length: 1, cost: 50, note: 'Toy train loop with views.' },
      { name: 'Himalayan Mountaineering Institute & Zoo', tags: ['culture', 'adventure'], length: 1, cost: 100, note: 'Everest museum.' },
      { name: 'Mall Road & Glenary\'s', tags: ['food', 'relax'], length: 1, cost: 0, note: 'Bakery breakfast.' },
      { name: 'Sandakphu trek (multi-day)', tags: ['adventure', 'nature'], length: 2, cost: 2000, note: 'Needs 4-6 days and a guide; plan separately.' },
    ],
    eat: ['Momos', 'Thukpa', 'Darjeeling tea', 'Sel roti'],
    tips: ['Landslides are common in monsoon.', 'Shared jeeps are cheaper than taxis.'],
  },
  {
    id: 'munnar', name: 'Munnar', state: 'Kerala', kind: 'hills',
    blurb: 'Rolling tea estates, waterfalls and misty peaks.',
    climate: C('m m m m m r r r r m m m'), bestMonths: [9, 10, 11, 12, 1, 2, 3], costFactor: 0.95,
    reach: 'Bus from Kochi (4-5 h); nearest airport Kochi.',
    places: [
      { name: 'Tea Museum & tea estates', tags: ['culture', 'nature'], length: 1, cost: 150, note: 'Learn how tea is made.' },
      { name: 'Eravikulam National Park', tags: ['nature'], length: 1, cost: 200, note: 'Nilgiri tahr; closed Feb-Mar for calving.' },
      { name: 'Top Station & Mattupetty Dam', tags: ['nature', 'relax'], length: 2, cost: 200, note: 'Echo point on the way.' },
      { name: 'Attukal & Lakkam waterfalls', tags: ['nature'], length: 1, cost: 50, note: 'Best after monsoon.' },
      { name: 'Kolukkumalai sunrise jeep', tags: ['adventure', 'nature'], length: 1, cost: 2500, note: 'Highest tea estate; jeep only.' },
      { name: 'Spice garden walk', tags: ['food', 'nature'], length: 1, cost: 200, note: 'Cardamom and pepper.' },
    ],
    eat: ['Kerala parotta & beef/veg curry', 'Puttu kadala', 'Cardamom tea'],
    tips: ['Leeches in monsoon: carry salt.', 'Book Eravikulam tickets online in season.'],
  },
]

export const findDestination = (id: string) => DESTINATIONS.find((d) => d.id === id)
