/* ==========================================================================
   The Boardwalk Shopping Village — SAMPLE / PLACEHOLDER DATA
   Everything below (tenants, phone numbers, hours, events, offers) is made up
   for the mockup. Replace with the real directory before launch.
   ========================================================================== */

window.BW = {};

BW.site = {
  name: "The Boardwalk Shopping Village",
  short: "The Boardwalk",
  address: "Norman Manley Boulevard, Negril, Westmoreland, Jamaica",
  phone: "+1 (876) 555-0142",
  email: "hello@boardwalkvillage.example",
  tz: "America/Jamaica",
  lat: 18.2763, lng: -78.3489,
  // Centre hours (sample). 0 = Sunday
  hours: { 0: [10, 18], 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 21], 6: [9, 21] },
  social: { instagram: "#", facebook: "#", tripadvisor: "#", youtube: "#" }
};

BW.cats = [
  { id: "fashion",  name: "Fashion & Resortwear", icon: "👗" },
  { id: "jewelry",  name: "Jewelry & Accessories", icon: "💎" },
  { id: "gifts",    name: "Gifts & Souvenirs",     icon: "🎁" },
  { id: "art",      name: "Art & Craft",           icon: "🎨" },
  { id: "beauty",   name: "Beauty & Spa",          icon: "💆" },
  { id: "market",   name: "Groceries & Essentials", icon: "🛒" },
  { id: "dining",   name: "Restaurants & Jerk",    icon: "🍗" },
  { id: "cafe",     name: "Cafés, Juice & Bars",   icon: "🍹" },
  { id: "tours",    name: "Tours & Experiences",   icon: "⛵" },
  { id: "services", name: "Services & Tech",       icon: "🏧" }
];

// img = key of an image in assets/img (see BW.img)
BW.img = {
  "hero-sunset": "assets/img/hero-sunset.jpg", "hero-beach": "assets/img/hero-beach.jpg",
  "hero-cliffs": "assets/img/hero-cliffs.jpg", sea: "assets/img/sea.jpg", coast: "assets/img/coast.jpg",
  bay: "assets/img/bay.jpg", palms: "assets/img/palms.jpg", music: "assets/img/music.jpg",
  "market-art": "assets/img/market-art.jpg", "market-clothes": "assets/img/market-clothes.jpg",
  "beach-stalls": "assets/img/beach-stalls.jpg", shells: "assets/img/shells.jpg", conch: "assets/img/conch.jpg",
  starfish: "assets/img/starfish.jpg", boats: "assets/img/boats.jpg", boat: "assets/img/boat.jpg",
  catamaran: "assets/img/catamaran.jpg", driftwood: "assets/img/driftwood.jpg", jerkhut: "assets/img/jerkhut.jpg",
  house: "assets/img/house.jpg", street: "assets/img/street.jpg", cave: "assets/img/cave.jpg",
  swimbar: "assets/img/swimbar.jpg", shoreline: "assets/img/shoreline.jpg"
};

BW.catImg = {
  fashion: "market-clothes", jewelry: "starfish", gifts: "shells", art: "market-art", beauty: "palms",
  market: "beach-stalls", dining: "jerkhut", cafe: "swimbar", tours: "catamaran", services: "street"
};

/* ---------- Tenants (28 sample stores) ---------- */
BW.stores = [
  // Row A — Boardwalk North (A1–A10)
  { id: "island-threads", name: "Island Threads", cat: "fashion", unit: "A1", phone: "+1 (876) 555-0101", tags: ["resortwear", "linen", "kaftans"], featured: true, isNew: false,
    desc: "Breezy linen sets, hand-dyed kaftans and swimwear designed in Jamaica for long beach days and sunset dinners." },
  { id: "sunkissed-swim", name: "Sunkissed Swim", cat: "fashion", unit: "A2", phone: "+1 (876) 555-0102", tags: ["swimwear", "cover-ups", "hats"],
    desc: "Bikinis, board shorts, rash guards and wide-brim hats. Free fitting-room advice, zero judgement." },
  { id: "rasta-rags", name: "Yard & Vibes Tees", cat: "fashion", unit: "A3", phone: "+1 (876) 555-0103", tags: ["t-shirts", "reggae", "custom print"], img: "market-clothes",
    desc: "Graphic tees, tams and custom printing while you wait — ready in 20 minutes." },
  { id: "coral-gold", name: "Coral & Gold Jewellers", cat: "jewelry", unit: "A4", phone: "+1 (876) 555-0104", tags: ["gold", "larimar", "custom"], featured: true,
    desc: "14k gold chains, Jamaican-made silver and a wall of larimar and amber. Engraving in under an hour." },
  { id: "shell-shack", name: "The Shell Shack", cat: "gifts", unit: "A5", phone: "+1 (876) 555-0105", tags: ["souvenirs", "shells", "magnets"], img: "conch",
    desc: "Island souvenirs that don't look like souvenirs. Conch décor, rum cake, magnets and postcards." },
  { id: "blue-mtn-beans", name: "Blue Mountain Beans & Co.", cat: "gifts", unit: "A6", phone: "+1 (876) 555-0106", tags: ["coffee", "rum", "spices"], featured: true, isNew: true,
    desc: "Jamaican Blue Mountain coffee, small-batch rum, pimento and jerk seasoning — gift-wrapped on request." },
  { id: "artists-row", name: "Artists' Row Gallery", cat: "art", unit: "A7", phone: "+1 (876) 555-0107", tags: ["paintings", "prints", "local artists"], featured: true, img: "market-art",
    desc: "A rotating gallery of Westmoreland painters, sculptors and woodcarvers. Meet the artists every Friday evening." },
  { id: "carved-in-wood", name: "Carved In Wood", cat: "art", unit: "A8", phone: "+1 (876) 555-0108", tags: ["woodcarving", "handmade", "home"],
    desc: "Hand-carved bowls, masks and driftwood pieces from master carvers across the island." },
  { id: "irie-braids", name: "Irie Braids & Beads", cat: "beauty", unit: "A9", phone: "+1 (876) 555-0109", tags: ["braiding", "hair", "beads"],
    desc: "Beach braids, cornrows and beads by walk-in or appointment. Most styles done in under 90 minutes." },
  { id: "aloe-and-sea", name: "Aloe & Sea Spa", cat: "beauty", unit: "A10", phone: "+1 (876) 555-0110", tags: ["massage", "facials", "nails"], featured: true,
    desc: "Couples massage, aloe after-sun wraps, manicures and facials in a quiet garden setting." },

  // Row B — Boardwalk South (B1–B10)
  { id: "negril-pharmacy", name: "Sunset Pharmacy", cat: "market", unit: "B1", phone: "+1 (876) 555-0111", tags: ["pharmacy", "sunscreen", "first aid"],
    desc: "Prescriptions, reef-safe sunscreen, travel essentials and friendly pharmacists on hand every day." },
  { id: "village-grocer", name: "Village Fresh Grocer", cat: "market", unit: "B2", phone: "+1 (876) 555-0112", tags: ["groceries", "fruit", "water"], img: "beach-stalls",
    desc: "Fresh fruit, bottled water, snacks, ice and everything you need for the villa fridge." },
  { id: "tech-bay", name: "Tech Bay", cat: "services", unit: "B3", phone: "+1 (876) 555-0113", tags: ["SIM cards", "chargers", "repairs"], isNew: true,
    desc: "Digicel & Flow SIM cards, chargers, power banks, GoPros to hire and quick screen repairs." },
  { id: "cash-and-send", name: "Cash & Send", cat: "services", unit: "B4", phone: "+1 (876) 555-0114", tags: ["currency exchange", "ATM", "money transfer"],
    desc: "Currency exchange, money transfer and a 24-hour ATM beside the courtyard." },
  { id: "kingfisher-tours", name: "Kingfisher Tours Desk", cat: "tours", unit: "B5", phone: "+1 (876) 555-0115", tags: ["catamaran", "snorkel", "cliffs"], featured: true, img: "catamaran",
    desc: "Book sunset catamarans, Rick's Café cliff trips, snorkelling, Black River safaris and airport transfers." },
  { id: "dive-negril", name: "Reef & Dive Shop", cat: "tours", unit: "B6", phone: "+1 (876) 555-0116", tags: ["scuba", "snorkel gear", "rentals"], img: "boats",
    desc: "Snorkel and paddleboard rentals, PADI intro dives, dry bags and reef-safe gear." },
  { id: "sole-sisters", name: "Sole Sisters Sandals", cat: "fashion", unit: "B7", phone: "+1 (876) 555-0117", tags: ["sandals", "leather", "repairs"], isNew: true,
    desc: "Custom-fitted leather sandals made on the spot. Pick a sole, pick a strap, walk out in them." },
  { id: "pearl-and-palm", name: "Pearl & Palm", cat: "jewelry", unit: "B8", phone: "+1 (876) 555-0118", tags: ["pearls", "beaded", "anklets"],
    desc: "Delicate pearls, beaded anklets and stackable rings inspired by the shoreline." },
  { id: "kids-island", name: "Little Islanders", cat: "gifts", unit: "B9", phone: "+1 (876) 555-0119", tags: ["kids", "toys", "beach gear"], img: "starfish",
    desc: "Beach toys, kids' clothing, snorkel masks and handmade gifts for the little ones." },
  { id: "tropic-optics", name: "Tropic Optics", cat: "services", unit: "B10", phone: "+1 (876) 555-0120", tags: ["sunglasses", "optical", "polarised"],
    desc: "Polarised sunglasses, prescription lenses in 24 hours and repairs while you wait." },

  // Row C — Waterside Dining Terrace (C1–C8)
  { id: "jerk-centre", name: "The Jerk Centre", cat: "dining", unit: "C1", phone: "+1 (876) 555-0121", tags: ["jerk chicken", "pork", "festival"], featured: true, img: "jerkhut", dineHours: [11, 22],
    desc: "Pimento-wood smoked jerk chicken and pork served with festival, bammy and hard-dough bread. Come hungry." },
  { id: "reef-grill", name: "Reef Grill & Bar", cat: "dining", unit: "C2", phone: "+1 (876) 555-0122", tags: ["seafood", "lobster", "cocktails"], featured: true, img: "bay", dineHours: [11, 23],
    desc: "Grilled lobster, escovitch fish and rum cocktails on an open-air terrace facing the sunset." },
  { id: "ital-kitchen", name: "Ital Kitchen", cat: "dining", unit: "C3", phone: "+1 (876) 555-0123", tags: ["vegan", "ital", "plant-based"], img: "palms", dineHours: [10, 21],
    desc: "Fully plant-based Rastafari-inspired cooking: callaloo, stew peas, plantain and fresh-pressed juices." },
  { id: "pasta-yard", name: "Patty Palace", cat: "dining", unit: "C4", phone: "+1 (876) 555-0124", tags: ["patties", "quick bites", "breakfast"], dineHours: [7, 20], img: "street",
    desc: "Flaky beef, chicken and veggie patties, coco bread, ackee & saltfish breakfast." },
  { id: "island-scoops", name: "Island Scoops", cat: "cafe", unit: "C5", phone: "+1 (876) 555-0125", tags: ["ice cream", "gelato", "sorbet"], isNew: true, img: "shoreline", dineHours: [10, 22],
    desc: "Scoops of soursop, rum raisin, Blue Mountain coffee and coconut — plus sorbets made with local fruit." },
  { id: "juice-and-jam", name: "Juice & Jam", cat: "cafe", unit: "C6", phone: "+1 (876) 555-0126", tags: ["fresh juice", "smoothies", "coffee"], featured: true, img: "swimbar", dineHours: [7, 20],
    desc: "Cold-pressed sugar-cane juice, sorrel, smoothies and cold-brew Blue Mountain coffee." },
  { id: "sunset-lounge", name: "Sunset Rum Lounge", cat: "cafe", unit: "C7", phone: "+1 (876) 555-0127", tags: ["rum", "cocktails", "live music"], featured: true, img: "driftwood", dineHours: [15, 24],
    desc: "Over 40 Jamaican rums, signature punches and live reggae on the stage most evenings." },
  { id: "bamboo-bakery", name: "Bamboo Bakery", cat: "cafe", unit: "C8", phone: "+1 (876) 555-0128", tags: ["bakery", "bun & cheese", "cakes"], dineHours: [7, 19], img: "house",
    desc: "Spiced bun, gizzada, coconut drops and custom celebration cakes baked fresh every morning." }
];

/* ---------- Events ---------- */
BW.events = [
  { id: "xmas-market", title: "Christmas Grand Market", date: "2026-12-20", time: "4:00 PM – 10:00 PM", cat: "Festival", img: "market-art", featured: true,
    where: "Boardwalk Courtyard", price: "Free entry",
    desc: "Jamaica's biggest night of the festive season comes to the Boardwalk: pop-up stalls, sorrel & rum cake sampling, carollers, jerk pits and lantern-lit courtyards. Kids can meet Santa (arriving by catamaran at 5 PM)." },
  { id: "boxing-day", title: "Boxing Day Reggae Sunset Session", date: "2026-12-26", time: "5:00 PM – 11:00 PM", cat: "Music", img: "music", featured: true,
    where: "Sunset Stage", price: "Free entry",
    desc: "Live reggae and dancehall on the stage as the sun drops into the sea. Food stalls, rum bar and family seating." },
  { id: "nye", title: "New Year's Eve Countdown on the Boardwalk", date: "2026-12-31", time: "8:00 PM – 1:00 AM", cat: "Music", img: "hero-sunset", featured: true,
    where: "Sunset Stage & Courtyard", price: "From J$2,500",
    desc: "Ring in 2027 with live bands, a DJ set, a midnight beach-front fireworks display and a complimentary sparkling toast." },
  { id: "kids-craft", title: "Kids' Shell & Sand Art Workshop", date: "2027-01-09", time: "10:00 AM – 12:00 PM", cat: "Family", img: "shells",
    where: "Courtyard Pavilion", price: "J$800 per child",
    desc: "Little artists paint shells, build sand mosaics and make bracelets with local craftspeople. Ages 4–12." },
  { id: "jerk-fest", title: "Negril Jerk & Rum Weekend", date: "2027-01-23", time: "12:00 PM – 9:00 PM", cat: "Food & Drink", img: "jerkhut", featured: true,
    where: "Waterside Dining Terrace", price: "Free entry · tastings from J$500",
    desc: "A weekend of jerk cook-offs, rum tastings and live music. Vote for your favourite pitmaster." },
  { id: "marley-day", title: "Reggae Month: Bob Marley Birthday Celebration", date: "2027-02-06", time: "3:00 PM – 11:00 PM", cat: "Music", img: "music",
    where: "Sunset Stage", price: "Free entry",
    desc: "Tribute bands, sing-alongs and Rasta-inspired food to celebrate Robert Nesta Marley's birthday during Reggae Month." },
  { id: "valentines", title: "Valentine's Sunset Sip & Shop", date: "2027-02-14", time: "4:00 PM – 9:00 PM", cat: "Special", img: "driftwood",
    where: "Boardwalk Courtyard", price: "Free entry",
    desc: "Couples' massage deals, a jewellery pop-up and a 3-course sunset dinner menu at participating restaurants." },
  { id: "art-walk", title: "Artists' Row Open Studios", date: "2027-02-27", time: "2:00 PM – 7:00 PM", cat: "Art", img: "market-art",
    where: "Artists' Row Gallery", price: "Free entry",
    desc: "Meet the painters, carvers and craftspeople of Westmoreland, watch live demos and take home something one-of-a-kind." }
];
/* weekly recurring events (expanded in app.js) */
BW.recurring = [
  { id: "craft-fri", title: "Friday Night Craft Market", dow: 5, time: "5:00 PM – 10:00 PM", cat: "Market", img: "market-clothes",
    where: "Boardwalk Promenade", price: "Free entry",
    desc: "Local artisans line the boardwalk with handmade jewellery, paintings, wood carvings and hand-dyed fabrics. Live acoustic music from 6 PM." },
  { id: "farm-sat", title: "Saturday Farmers & Fisherfolk Market", dow: 6, time: "7:00 AM – 1:00 PM", cat: "Market", img: "beach-stalls",
    where: "Courtyard & Parking Lot B", price: "Free entry",
    desc: "Fresh fish, fruit, vegetables, bammy and honey from Westmoreland farmers and fisherfolk." },
  { id: "reggae-sun", title: "Sunday Sunset Reggae Sessions", dow: 0, time: "5:00 PM – 9:00 PM", cat: "Music", img: "music",
    where: "Sunset Stage", price: "Free entry",
    desc: "A different live reggae act every Sunday, with discounted cocktails at Sunset Rum Lounge." }
];

/* ---------- Offers ---------- */
BW.offers = [
  { id: "o1", store: "reef-grill", title: "2-for-1 Sunset Cocktails", detail: "Daily 4–6 PM on the terrace.", tag: "Dining", valid: "Through Feb 28" },
  { id: "o2", store: "aloe-and-sea", title: "Couples Massage — 20% off", detail: "Book any weekday before 3 PM. Mention code BOARDWALK20.", tag: "Beauty", valid: "Through Jan 31" },
  { id: "o3", store: "island-threads", title: "Buy 2 Linen Sets, Get 1 Free", detail: "Selected colours only, while stock lasts.", tag: "Fashion", valid: "This weekend" },
  { id: "o4", store: "kingfisher-tours", title: "Sunset Catamaran — Kids Sail Free", detail: "One free child (under 12) per paying adult.", tag: "Experiences", valid: "Through Mar 15" },
  { id: "o5", store: "blue-mtn-beans", title: "Free Rum Cake with J$10,000+ Spend", detail: "Stack with Boardwalk Rewards points.", tag: "Gifts", valid: "Dec 18 – Jan 6" },
  { id: "o6", store: "island-scoops", title: "Triple Scoop Tuesday", detail: "Three scoops for the price of two every Tuesday.", tag: "Treats", valid: "Ongoing" },
  { id: "o7", store: "tech-bay", title: "Free eSIM Setup", detail: "Free local data eSIM install with any 5GB+ plan.", tag: "Services", valid: "Through Jan 31" },
  { id: "o8", store: "sole-sisters", title: "Free Engraved Initials", detail: "On any custom sandal order over J$6,000.", tag: "Fashion", valid: "Through Feb 14" }
];

BW.faq = [
  ["What are the opening hours?", "Sample hours: Monday–Thursday 9 AM–8 PM, Friday & Saturday 9 AM–9 PM, Sunday 10 AM–6 PM. Restaurants and the rum lounge keep their own, later hours."],
  ["Is parking available?", "Yes. Free on-site parking for around 150 vehicles with ADA-accessible spaces beside the main entrance. Overflow parking available across the road on event nights."],
  ["Can I get here by route taxi or taxi?", "Route taxis and licensed JUTA taxis stop right at the main gate on Norman Manley Boulevard. A taxi stand is located at the north end of the car park."],
  ["Is the village wheelchair and stroller accessible?", "Yes. The boardwalk is fully step-free, with ramps to every unit and accessible restrooms at the courtyard."],
  ["Do the shops accept US dollars and cards?", "Most tenants accept US dollars, Jamaican dollars and major credit cards. Cash & Send (B4) offers currency exchange and a 24-hour ATM."],
  ["Is there free Wi-Fi?", "Yes — connect to ‘Boardwalk-Guest’ across the courtyard and dining terrace."],
  ["Can I host a wedding, pop-up or private event?", "Absolutely. Our courtyard and sunset stage can be booked for weddings, brand activations and private parties. Use the Leasing & Events enquiry form."],
  ["Is there a lost & found?", "Yes — visit the Info Kiosk by the courtyard or call the Guest Services line."]
];

BW.services = [
  { icon: "🅿️", title: "Free Parking", text: "150+ spaces with accessible bays at the main gate." },
  { icon: "📶", title: "Free Guest Wi-Fi", text: "Fast Wi-Fi across the courtyard and terrace." },
  { icon: "🏧", title: "24-Hour ATM", text: "Plus currency exchange at Cash & Send." },
  { icon: "♿", title: "Fully Accessible", text: "Step-free boardwalk, ramps and accessible restrooms." },
  { icon: "🚕", title: "Taxi & Route Stand", text: "JUTA taxis and route taxis at the main gate." },
  { icon: "🔌", title: "Phone Charging", text: "Free charging lockers at the Info Kiosk." },
  { icon: "🚻", title: "Restrooms & Baby Care", text: "Clean facilities beside the courtyard." },
  { icon: "🧳", title: "Luggage Hold", text: "Shop all day — we'll mind your bags." }
];

BW.credits = [
  ["hero-sunset.jpg", "Jamaica - Negril - 035.jpg"], ["hero-beach.jpg", "Jamaica - Negril - 032.jpg"],
  ["hero-cliffs.jpg", "Divers at Ricks Cafe in Negril - panoramio.jpg"], ["sea.jpg", "Atlantic ocean negril jamaica.jpg"],
  ["coast.jpg", "Bloody Bay - Royalton Negril (1).jpg"], ["bay.jpg", "Bloody Bay - Royalton Negril (3).jpg"],
  ["palms.jpg", "Jamaica - Negril - 010.jpg"], ["music.jpg", "Jamaica - Negril - 011.jpg"],
  ["market-art.jpg", "Jamaica - Negril - 026.jpg"], ["market-clothes.jpg", "Jamaica - Negril - 022.jpg"],
  ["beach-stalls.jpg", "Jamaica - Negril - 024.jpg"], ["shoreline.jpg", "Jamaica - Negril - 025.jpg"],
  ["shells.jpg", "Jamaica - Negril - 019.jpg"], ["conch.jpg", "Jamaica - Negril - 023.jpg"],
  ["starfish.jpg", "Jamaica - Negril - 020.jpg"], ["boats.jpg", "Jamaica - Negril - 033.jpg"],
  ["boat.jpg", "Jamaica - Negril - 027.jpg"], ["catamaran.jpg", "Jamaica - Negril - 029.jpg"],
  ["driftwood.jpg", "Jamaica - Negril - 031.jpg"], ["jerkhut.jpg", "Beer Tub Jerk Hut (8545593251).jpg"],
  ["house.jpg", "Jamaica - Negril - 001.jpg"], ["street.jpg", "Jamaica - Negril - 002.jpg"],
  ["cave.jpg", "Cave at Xtabi, Jamaica (external view - February 2007).jpg"], ["swimbar.jpg", "Couples Negril Jamaica (4332181321).jpg"]
];
