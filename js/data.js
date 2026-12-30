/* Zorvaris shared data: palettes, fonts, layouts, themes, industries */
(function () {
  const ZV = (window.ZV = window.ZV || {});

  ZV.palettes = {
    cobalt: { name: 'Cobalt', a: '#2447e0', bg: '#f5f6fb', ink: '#10142a', sf: '#ffffff', da: '#7f97ff', dbg: '#0c1022', dink: '#eef0fa', dsf: '#161b36' },
    ember: { name: 'Ember', a: '#d9501f', bg: '#faf6f0', ink: '#1e1511', sf: '#ffffff', da: '#ff7d4d', dbg: '#16110e', dink: '#f7eee7', dsf: '#231a15' },
    sage: { name: 'Sage', a: '#55745a', bg: '#f4f2ea', ink: '#222a23', sf: '#fffdf7', da: '#a3c2a0', dbg: '#151a16', dink: '#ecf0e6', dsf: '#1f2620' },
    tomato: { name: 'Tomato', a: '#cf2f2a', bg: '#fbf5ec', ink: '#201411', sf: '#ffffff', da: '#ff645c', dbg: '#150e0c', dink: '#f9eee8', dsf: '#221613' },
    ink: { name: 'Ink', a: '#141414', bg: '#ffffff', ink: '#141414', sf: '#f3f3f0', da: '#f3f3f0', dbg: '#0d0d0d', dink: '#f3f3f0', dsf: '#1b1b1b' },
    teal: { name: 'Teal', a: '#0d7a80', bg: '#f0f6f5', ink: '#0f2326', sf: '#ffffff', da: '#56c6cc', dbg: '#0a1618', dink: '#e6f3f2', dsf: '#12262a' },
    gold: { name: 'Gold', a: '#a87b22', bg: '#f8f5ed', ink: '#1b1a16', sf: '#ffffff', da: '#dcb45c', dbg: '#0f131b', dink: '#f2ecdf', dsf: '#19202c' },
    signal: { name: 'Signal', a: '#d81e30', bg: '#f4f4f2', ink: '#131313', sf: '#ffffff', da: '#ff4d5e', dbg: '#101010', dink: '#f2f2f0', dsf: '#1c1c1c' },
    forest: { name: 'Forest', a: '#1f5a3c', bg: '#f3f0e6', ink: '#17231b', sf: '#fffdf6', da: '#7fc79c', dbg: '#0e1711', dink: '#e9f0e6', dsf: '#17241b' },
    volt: { name: 'Volt', a: '#b5e61d', bg: '#f3f4ee', ink: '#121410', sf: '#ffffff', da: '#c6f432', dbg: '#0c0e0a', dink: '#f1f4e8', dsf: '#191c14' },
    plum: { name: 'Plum', a: '#8a3862', bg: '#faf3f3', ink: '#2a1620', sf: '#ffffff', da: '#e08bb4', dbg: '#170d12', dink: '#f7e9ee', dsf: '#24151c' },
    blaze: { name: 'Blaze', a: '#ff5a1f', bg: '#ffffff', ink: '#1c0f3a', sf: '#f3eefb', da: '#ff7a45', dbg: '#1c0f3a', dink: '#faf5ff', dsf: '#2b1b52' },
    sand: { name: 'Sand', a: '#946c3c', bg: '#f3efe7', ink: '#221e18', sf: '#fffdf8', da: '#d6b182', dbg: '#161513', dink: '#efe9df', dsf: '#22201c' },
  };

  ZV.fonts = {
    modern: { name: 'Modern', d: "'Satoshi', 'Inter', sans-serif", b: "'Satoshi', 'Inter', sans-serif", w: 700, ls: '-0.02em' },
    bold: { name: 'Bold', d: "'Clash Display', 'Satoshi', sans-serif", b: "'Satoshi', 'Inter', sans-serif", w: 600, ls: '-0.01em' },
    editorial: { name: 'Editorial', d: "'Zodiak', Georgia, serif", b: "'Satoshi', 'Inter', sans-serif", w: 700, ls: '-0.01em' },
    friendly: { name: 'Friendly', d: "'Chillax', 'Satoshi', sans-serif", b: "'Satoshi', 'Inter', sans-serif", w: 600, ls: '-0.01em' },
    classic: { name: 'Classic', d: "'Boska', Georgia, serif", b: "'Satoshi', 'Inter', sans-serif", w: 700, ls: '-0.015em' },
    sharp: { name: 'Sharp', d: "'Cabinet Grotesk', 'Satoshi', sans-serif", b: "'Satoshi', 'Inter', sans-serif", w: 800, ls: '-0.025em' },
  };

  ZV.layouts = {
    store: { name: 'Storefront', note: 'Full-width campaign photo with products you can add to a cart', kind: 'store' },
    lookbook: { name: 'Lookbook', note: 'Fashion-style headline with offset photos', kind: 'store' },
    product: { name: 'Product', note: 'One product, front and centre, with options', kind: 'store' },
    booker: { name: 'Booking', note: 'A live calendar beside the headline', kind: 'booking' },
    classes: { name: 'Timetable', note: 'Daily schedule with spots left', kind: 'booking' },
    table: { name: 'Reserve', note: 'Full photo with a reservation bar', kind: 'booking' },
    split: { name: 'Split', note: 'Words left, photo right' },
    cover: { name: 'Cover', note: 'Full-width photo behind the headline' },
    editorial: { name: 'Editorial', note: 'Centred headline, wide photo below' },
    bold: { name: 'Banner', note: 'Oversized headline on a colour block' },
    minimal: { name: 'Minimal', note: 'Type first, lots of space' },
    stack: { name: 'Card', note: 'Photo card overlapping a colour panel' },
  };

  ZV.themes = [
    { id: 'parade', name: 'Parade', layout: 'store', palette: 'cobalt', font: 'bold', radius: 'soft', dark: false, industry: 'retail', on: ['store'], tags: ['store', 'retail'], blurb: 'A proper shopfront. Big photo, products right behind it, cart that works.' },
    { id: 'stillwater', name: 'Stillwater', layout: 'booker', palette: 'sage', font: 'friendly', radius: 'round', dark: false, industry: 'clinic', on: ['booking'], tags: ['booking', 'wellness'], blurb: 'The calendar is the first thing people see. Pick a time, done.' },
    { id: 'atelier', name: 'Atelier', layout: 'lookbook', palette: 'ink', font: 'sharp', radius: 'sharp', dark: false, industry: 'fashion', on: ['store'], tags: ['store', 'retail'], blurb: 'Oversized type and offset photos for clothing worth looking at.' },
    { id: 'tempo', name: 'Tempo', layout: 'classes', palette: 'volt', font: 'sharp', radius: 'sharp', dark: true, industry: 'fitness', on: ['booking'], tags: ['booking', 'wellness'], blurb: 'Today\'s classes, who is coaching and how many spots are left.' },
    { id: 'kettle', name: 'Kettle', layout: 'product', palette: 'blaze', font: 'bold', radius: 'round', dark: false, industry: 'coffee', on: ['store'], tags: ['store', 'food'], blurb: 'One great product, loud colour and a subscribe button.' },
    { id: 'supper', name: 'Supper', layout: 'table', palette: 'tomato', font: 'editorial', radius: 'sharp', dark: true, industry: 'restaurant', on: ['booking'], tags: ['booking', 'food'], blurb: 'The room, the food and a table for two at seven.' },
    { id: 'chairside', name: 'Chairside', layout: 'booker', palette: 'plum', font: 'classic', radius: 'soft', dark: true, industry: 'salon', on: ['booking', 'store'], tags: ['booking', 'store', 'beauty'], blurb: 'Book the chair, then sell the shampoo.' },
    { id: 'depot', name: 'Depot', layout: 'store', palette: 'signal', font: 'sharp', radius: 'sharp', dark: true, industry: 'auto', on: ['store', 'booking'], tags: ['store', 'booking', 'auto'], blurb: 'Parts on the shelf and bays on the calendar, in one site.' },
    { id: 'atlas', name: 'Atlas', layout: 'split', palette: 'cobalt', font: 'modern', radius: 'soft', dark: false, industry: 'professional', tags: ['professional', 'services'], blurb: 'Calm and exact. Made for firms that sell trust.' },
    { id: 'ember', name: 'Ember', layout: 'cover', palette: 'ember', font: 'bold', radius: 'sharp', dark: false, industry: 'trades', tags: ['trades', 'services'], blurb: 'Big photo, big headline, phone number up top.' },
    { id: 'linen', name: 'Linen', layout: 'editorial', palette: 'sage', font: 'editorial', radius: 'soft', dark: false, industry: 'salon', on: ['booking'], tags: ['booking', 'beauty', 'wellness'], blurb: 'Soft serif type with room to breathe.' },
    { id: 'marquee', name: 'Marquee', layout: 'bold', palette: 'tomato', font: 'sharp', radius: 'sharp', dark: false, industry: 'restaurant', tags: ['food', 'retail'], blurb: 'A loud headline for places with a line out the door.' },
    { id: 'mono', name: 'Mono', layout: 'minimal', palette: 'ink', font: 'modern', radius: 'sharp', dark: false, industry: 'retail', on: ['store'], tags: ['store', 'retail', 'professional'], blurb: 'Black, white and your products. Nothing else.' },
    { id: 'harbor', name: 'Harbor', layout: 'stack', palette: 'teal', font: 'friendly', radius: 'round', dark: false, industry: 'fitness', on: ['booking'], tags: ['booking', 'wellness', 'services'], blurb: 'Rounded and friendly, with booking front and centre.' },
    { id: 'keystone', name: 'Keystone', layout: 'split', palette: 'gold', font: 'classic', radius: 'soft', dark: true, industry: 'realestate', tags: ['professional', 'realestate'], blurb: 'Dark navy and gold for listings that deserve a frame.' },
    { id: 'torque', name: 'Torque', layout: 'cover', palette: 'signal', font: 'sharp', radius: 'sharp', dark: true, industry: 'auto', tags: ['trades', 'auto'], blurb: 'Shop-floor contrast with a red you cannot miss.' },
    { id: 'orchard', name: 'Orchard', layout: 'editorial', palette: 'forest', font: 'classic', radius: 'soft', dark: false, industry: 'restaurant', tags: ['food', 'wellness'], blurb: 'Deep green and a classic serif for menus worth reading.' },
    { id: 'pixel', name: 'Pixel', layout: 'bold', palette: 'volt', font: 'bold', radius: 'round', dark: true, industry: 'professional', tags: ['professional', 'services'], blurb: 'Dark, sharp and a little electric.' },
    { id: 'bloom', name: 'Bloom', layout: 'stack', palette: 'plum', font: 'editorial', radius: 'round', dark: false, industry: 'salon', on: ['booking'], tags: ['booking', 'beauty', 'retail'], blurb: 'Warm plum tones and a soft card layout.' },
    { id: 'granite', name: 'Granite', layout: 'minimal', palette: 'sand', font: 'sharp', radius: 'sharp', dark: true, industry: 'trades', tags: ['trades', 'realestate'], blurb: 'Stone neutrals for builders who let the work talk.' },
  ];

  ZV.tagLabels = { store: 'Online stores', booking: 'Booking', trades: 'Trades', food: 'Food', beauty: 'Beauty', retail: 'Retail', professional: 'Professional', wellness: 'Wellness', services: 'Services', realestate: 'Real estate', auto: 'Auto' };

  ZV.industries = {
    fashion: {
      label: 'Clothing', name: 'Alder Row Clothing', short: 'Alder Row', domain: 'alderrow.ca',
      eyebrow: 'Winter collection', h1: 'Everyday clothes built for long winters.', svc: 'Shop by category',
      sub: 'Heavy cotton, proper wool and hardware that lasts. Cut in small runs and sent out within two days.',
      cta: 'Shop the collection', cta2: 'Browse categories', phone: '(705) 555-0184',
      services: [
        { t: 'Outerwear', d: 'Washed canvas and denim jackets with room for a sweater.', p: 'From $148' },
        { t: 'Knits and sweats', d: 'Heavyweight cotton that keeps its shape.', p: 'From $78' },
        { t: 'Footwear', d: 'Plain leather sneakers you can resole.', p: 'From $135' },
        { t: 'Bags', d: 'Waxed canvas totes for groceries or a weekend.', p: 'From $64' },
      ],
      about: 'We make a small collection twice a year and restock the pieces people keep wearing. Every item lists its fabric weight and fit so you can order the right size once.',
      reviews: ['The jacket fits exactly like the size guide said it would.', 'Second winter in the same sweatshirt and it still looks new.'],
      products: [{ t: 'Heavy crewneck', p: 78 }, { t: 'Washed chore jacket', p: 148 }, { t: 'Canvas tote', p: 64 }, { t: 'Court sneaker', p: 135 }], pics: true, sizes: ['S', 'M', 'L', 'XL'],
      big: ['Made for', 'the cold walk.'], book: [{ t: 'Styling session', m: '45 min', p: 'Free' }, { t: 'Alterations', m: '20 min', p: '$25' }, { t: 'Private shopping', m: '60 min', p: 'Free' }],
      hours: 'Mon to Sat, 10:00 to 6:00',
    },
    coffee: {
      label: 'Coffee', name: 'Night Shift Coffee Roasters', short: 'Night Shift', domain: 'nightshiftcoffee.ca',
      eyebrow: 'Roasted Tuesday, shipped Wednesday', h1: 'Coffee for people who mean it.', svc: 'How we roast',
      sub: 'Dark chocolate, burnt orange and a long finish. Roasted in small batches and mailed the next day.',
      cta: 'Shop coffee', cta2: 'How we roast', phone: '(705) 555-0131',
      services: [
        { t: 'Small batches', d: 'Twelve kilos at a time, tasted before anything is bagged.', p: 'From $21' },
        { t: 'Subscriptions', d: 'Every one, two or four weeks. Skip whenever you like.', p: 'Save 10%' },
        { t: 'Wholesale', d: 'Beans, training and grinder setup for cafes and offices.', p: 'By quote' },
        { t: 'Tasting nights', d: 'Four coffees, one long table, every second Thursday.', p: '$18' },
      ],
      about: 'Night Shift started with a second-hand roaster and a day job. We still roast in the evenings, and we still print the roast date on every bag.',
      reviews: ['The first subscription I have never thought about cancelling.', 'Arrived two days after it was roasted. You can taste it.'],
      products: [{ t: 'Overtime Espresso', p: 22 }, { t: 'Last Call Decaf', p: 21 }, { t: 'Glass dripper set', p: 54 }, { t: 'Stoneware cup', p: 26 }], pics: true, sizes: ['Whole bean', 'Ground'],
      big: ['Stay up.', 'Drink better.'], book: [{ t: 'Tasting night', m: '90 min', p: '$18' }, { t: 'Brewing class', m: '60 min', p: '$35' }, { t: 'Wholesale call', m: '20 min', p: 'Free' }],
      hours: 'Mon to Sat, 7:00 to 4:00',
    },
    clinic: {
      label: 'Clinic', name: 'Riverbend Physio and Massage', short: 'Riverbend', domain: 'riverbendphysio.ca',
      eyebrow: 'Physiotherapy and massage', h1: 'Feel better by the end of the week.', svc: 'Treatments',
      sub: 'One-to-one treatment with the same therapist each visit. Evening appointments and direct billing.',
      cta: 'Book an appointment', cta2: 'See treatments', phone: '(705) 555-0172',
      services: [
        { t: 'Physiotherapy', d: 'Assessment, hands-on treatment and a plan you can follow at home.', p: '$110' },
        { t: 'Massage therapy', d: 'Registered therapists, 45 to 90 minutes.', p: 'From $95' },
        { t: 'Sports injuries', d: 'Get back on the ice or the trail without guessing.', p: '$110' },
        { t: 'Desk pain', d: 'Necks, shoulders and lower backs that sit all day.', p: '$110' },
      ],
      about: 'Riverbend is a four-room clinic. Appointments start on time, notes follow you between therapists, and we tell you when you no longer need us.',
      reviews: ['Booked at 11 at night, seen the next afternoon.', 'Three visits and I was sleeping through again.'],
      products: [{ t: 'Gift card', p: 100 }, { t: 'Massage package', p: 425 }, { t: 'Home exercise plan', p: 60 }, { t: 'Virtual visit', p: 80 }], pics: false,
      big: ['Move well.', 'Sleep well.'], book: [{ t: 'Physiotherapy', m: '45 min', p: '$110' }, { t: 'Massage', m: '60 min', p: '$115' }, { t: 'First assessment', m: '60 min', p: '$130' }],
      hours: 'Mon to Sat, 8:00 to 8:00',
    },
    trades: {
      label: 'Trades', name: 'Birch & Level Renovations', short: 'Birch & Level', domain: 'birchandlevel.ca',
      eyebrow: 'Kitchens, baths and basements', h1: 'Renovations finished on the day we promised.',
      sub: 'Licensed, insured and local. One crew from the first measurement to the last coat of paint.',
      cta: 'Get a free estimate', cta2: 'See recent work', phone: '(705) 555-0142',
      services: [
        { t: 'Kitchen remodels', d: 'Cabinets, counters, tile and lighting, managed by one lead carpenter.', p: 'From $18,000' },
        { t: 'Bathroom updates', d: 'Tub-to-shower conversions, heated floors and proper waterproofing.', p: 'From $9,500' },
        { t: 'Basement finishing', d: 'Framing, insulation, drywall and flooring with permits handled.', p: 'From $24,000' },
        { t: 'Repairs and small jobs', d: 'Doors, trim, drywall patches and the list you keep putting off.', p: '$95 / hour' },
      ],
      about: 'We are a small crew of carpenters and tilers. You get a written scope, a fixed price and a schedule, and we send a photo update at the end of every working day.',
      reviews: ['Showed up when they said they would and left the house cleaner than they found it.', 'The quote matched the final bill to the dollar.'],
      products: [{"t": "Gift card", "p": 100}, {"t": "Site visit", "p": 95}, {"t": "Design consult", "p": 150}, {"t": "Maintenance plan", "p": 240}], pics: false,
      big: ["Built right.", "On time."], book: [{"t": "Estimate visit", "m": "45 min", "p": "Free"}, {"t": "Design consult", "m": "60 min", "p": "$150"}, {"t": "Small repair", "m": "2 hours", "p": "$190"}],
      hours: 'Mon to Fri, 7:30 to 5:00',
    },
    restaurant: {
      label: 'Restaurant', name: 'Juniper Street Kitchen', short: 'Juniper Street', domain: 'juniperstreet.ca',
      eyebrow: 'Open for lunch and dinner', h1: 'Fresh pasta, made every morning on Juniper Street.',
      sub: 'A forty-seat room, a short menu that changes with the market, and a patio when the weather allows.',
      cta: 'Book a table', cta2: 'View the menu', phone: '(705) 555-0178',
      services: [
        { t: 'Lunch', d: 'Two courses and coffee, served from 11:30 to 2:30.', p: '$24' },
        { t: 'Dinner', d: 'Hand-rolled pasta, a daily fish and a wood-grilled main.', p: 'Mains from $26' },
        { t: 'Private dinners', d: 'The back room seats sixteen with a set menu.', p: '$75 per guest' },
        { t: 'Catering', d: 'Trays of pasta, salads and focaccia for the office.', p: 'From $16 per person' },
      ],
      about: 'We opened with one pasta roller and a borrowed oven. The menu is still short on purpose: a few dishes, cooked well, with produce from growers we know by name.',
      reviews: ['The cacio e pepe is the reason we keep coming back.', 'Booked online at 4, sat down at 6. Easy.'],
      products: [{"t": "Fresh pasta kit", "p": 24}, {"t": "House tomato sauce", "p": 11}, {"t": "Rosemary focaccia", "p": 9}, {"t": "Olive oil, 500 ml", "p": 22}], pics: true,
      big: ["Come hungry.", "Stay late."], book: [{"t": "Dinner table", "m": "2 hours", "p": "Free"}, {"t": "Patio table", "m": "2 hours", "p": "Free"}, {"t": "Private dinner", "m": "3 hours", "p": "$75 pp"}],
      hours: 'Tue to Sun, 11:30 to 9:30',
    },
    salon: {
      label: 'Salon', name: 'Fern & Foil Hair Studio', short: 'Fern & Foil', domain: 'fernandfoil.ca',
      eyebrow: 'Cuts, colour and care', h1: 'Hair that still looks good three weeks later.',
      sub: 'A quiet four-chair studio. Every visit starts with a consultation, and every colour is mixed for you.',
      cta: 'Book an appointment', cta2: 'See services', phone: '(705) 555-0115',
      services: [
        { t: 'Cut and style', d: 'Wash, cut and blow-dry with a stylist who listens first.', p: '$65' },
        { t: 'Full colour', d: 'Root to tip colour with a gloss finish.', p: 'From $120' },
        { t: 'Balayage', d: 'Hand-painted highlights that grow out softly.', p: 'From $190' },
        { t: 'Treatments', d: 'Bond repair and deep conditioning for tired hair.', p: '$40' },
      ],
      about: 'Fern & Foil is owner-run. We book longer appointments than most salons so nobody is rushed, and we only stock products we use ourselves.',
      reviews: ['First colourist who asked how I actually style my hair at home.', 'Calm room, good coffee, great cut.'],
      products: [{"t": "Repair shampoo", "p": 34}, {"t": "Overnight mask", "p": 42}, {"t": "Boar bristle brush", "p": 38}, {"t": "Shine oil", "p": 29}], pics: true,
      big: ["Good hair,", "for weeks."], book: [{"t": "Cut and style", "m": "60 min", "p": "$65"}, {"t": "Full colour", "m": "2 hours", "p": "$120"}, {"t": "Balayage", "m": "3 hours", "p": "$190"}],
      hours: 'Tue to Sat, 9:00 to 6:00',
    },
    retail: {
      label: 'Shop', name: 'Tamarack Goods', short: 'Tamarack', domain: 'tamarackgoods.ca',
      eyebrow: 'Homeware made to last', h1: 'Useful things for the home, chosen one at a time.',
      sub: 'Ceramics, linen and candles from small Canadian makers. In store downtown and shipped across the country.',
      cta: 'Shop new arrivals', cta2: 'Visit the store', phone: '(705) 555-0163',
      services: [
        { t: 'Ceramics', d: 'Mugs, bowls and planters thrown in small batches.', p: 'From $28' },
        { t: 'Linen', d: 'Stonewashed tea towels, napkins and throws.', p: 'From $18' },
        { t: 'Candles', d: 'Soy wax, cotton wicks and scents that stay subtle.', p: '$32' },
        { t: 'Gift wrapping', d: 'Paper, twine and a handwritten card.', p: '$6' },
      ],
      about: 'Tamarack started as a market stall. We still meet every maker we stock, and we only bring in pieces we would keep in our own kitchens.',
      reviews: ['Ordered Tuesday, wrapped and on my doorstep Thursday.', 'The mugs are even better in person.'],
      products: [{"t": "Speckled mug", "p": 28}, {"t": "Linen tea towel", "p": 18}, {"t": "Cedar candle", "p": 32}, {"t": "Stoneware planter", "p": 45}], pics: true,
      big: ["Useful things,", "well made."], book: [{"t": "Pottery night", "m": "2 hours", "p": "$48"}, {"t": "Gift consult", "m": "30 min", "p": "Free"}, {"t": "Private shopping", "m": "60 min", "p": "Free"}],
      hours: 'Mon to Sat, 10:00 to 6:00',
    },
    professional: {
      label: 'Professional', name: 'Marlowe & Finch Accounting', short: 'Marlowe & Finch', domain: 'marlowefinch.ca',
      eyebrow: 'Chartered professional accountants', h1: 'Clear books and no surprises at tax time.',
      sub: 'Bookkeeping, payroll and year-end filing for owner-run businesses, with one accountant who knows your file.',
      cta: 'Book a consultation', cta2: 'Our services', phone: '(705) 555-0190',
      services: [
        { t: 'Bookkeeping', d: 'Monthly reconciliations and reports you can read in five minutes.', p: 'From $350 / month' },
        { t: 'Corporate tax', d: 'Year-end statements and T2 filing, planned months ahead.', p: 'From $1,400' },
        { t: 'Payroll', d: 'Pay runs, remittances and T4s for teams of any size.', p: 'From $90 / month' },
        { t: 'Advisory', d: 'Cash-flow planning and a second opinion before big decisions.', p: '$180 / hour' },
      ],
      about: 'We work with trades, clinics and shops that have outgrown a shoebox of receipts. You get a fixed monthly fee and a reply within one business day.',
      reviews: ['They found deductions my last accountant missed for three years.', 'I finally understand my own numbers.'],
      products: [{"t": "Tax checklist", "p": 0}, {"t": "Starter package", "p": 350}, {"t": "Payroll setup", "p": 180}, {"t": "Strategy session", "p": 180}], pics: false,
      big: ["Clear books.", "Calm April."], book: [{"t": "Intro call", "m": "20 min", "p": "Free"}, {"t": "Tax planning", "m": "60 min", "p": "$180"}, {"t": "Payroll setup", "m": "45 min", "p": "$180"}],
      hours: 'Mon to Fri, 8:30 to 5:00',
    },
    fitness: {
      label: 'Fitness', name: 'Northlight Strength Studio', short: 'Northlight', domain: 'northlightstudio.ca',
      eyebrow: 'Small-group strength training', h1: 'Get stronger with a coach who knows your name.',
      sub: 'Classes capped at eight people, programmed in six-week blocks, with a free first session.',
      cta: 'Book a free class', cta2: 'See the schedule', phone: '(705) 555-0127',
      services: [
        { t: 'Small-group classes', d: 'Barbell and kettlebell sessions, eight people at most.', p: '$149 / month' },
        { t: 'Personal training', d: 'One-to-one coaching built around your goals and schedule.', p: '$75 / session' },
        { t: 'Foundations', d: 'Four intro sessions that teach the lifts safely.', p: '$120' },
        { t: 'Mobility', d: 'A slower hour for hips, shoulders and backs.', p: '$20 drop-in' },
      ],
      about: 'Northlight is a coach-owned studio. We keep classes small so every lift is watched, and we track your numbers so you can see the progress.',
      reviews: ['I deadlifted my body weight after ten weeks. I am 58.', 'No mirrors, no ego, great coaching.'],
      products: [{"t": "Studio tee", "p": 35}, {"t": "Lifting straps", "p": 22}, {"t": "Steel bottle", "p": 30}, {"t": "16 kg kettlebell", "p": 89}], pics: true,
      big: ["Lift heavy.", "Live longer."], book: [{"t": "Strength", "m": "60 min", "p": "Free trial"}, {"t": "Kettlebells", "m": "45 min", "p": "$20"}, {"t": "Mobility", "m": "60 min", "p": "$20"}],
      hours: 'Mon to Sat, 6:00 to 8:00',
    },
    realestate: {
      label: 'Real estate', name: 'Calder Row Realty', short: 'Calder Row', domain: 'calderrow.ca',
      eyebrow: 'Buying and selling homes', h1: 'Local agents who walk every street they sell on.',
      sub: 'Honest pricing advice, professional photography and a plan for showings before the sign goes up.',
      cta: 'Get a home valuation', cta2: 'Browse listings', phone: '(705) 555-0109',
      services: [
        { t: 'Selling', d: 'Pricing, staging advice, photography and negotiation.', p: 'Free valuation' },
        { t: 'Buying', d: 'Private showings and a straight answer on what a home is worth.', p: 'No fee to buyers' },
        { t: 'Investment property', d: 'Rental numbers checked before you make an offer.', p: 'By consultation' },
        { t: 'Relocation', d: 'Neighbourhood tours and school information for newcomers.', p: 'By consultation' },
      ],
      about: 'Calder Row is an independent brokerage. Our agents live in the neighbourhoods they list, and each one takes on a limited number of clients at a time.',
      reviews: ['Sold in nine days after another agent had it listed for three months.', 'They talked us out of the wrong house. Grateful.'],
      products: [{"t": "Seller guide", "p": 0}, {"t": "Buyer guide", "p": 0}, {"t": "Market report", "p": 0}, {"t": "Home valuation", "p": 0}], pics: false,
      big: ["Find the", "right street."], book: [{"t": "Home valuation", "m": "45 min", "p": "Free"}, {"t": "Private showing", "m": "30 min", "p": "Free"}, {"t": "Buyer call", "m": "20 min", "p": "Free"}],
      hours: 'Every day, 9:00 to 7:00',
    },
    auto: {
      label: 'Auto', name: 'Ironwood Auto Service', short: 'Ironwood Auto', domain: 'ironwoodauto.ca',
      eyebrow: 'Repairs and maintenance', h1: 'Straight answers about your car, and the photos to prove it.',
      sub: 'Licensed technicians, written estimates before any work starts, and a text when your keys are ready.',
      cta: 'Book a service', cta2: 'What we fix', phone: '(705) 555-0156',
      services: [
        { t: 'Oil and filter', d: 'Synthetic oil, new filter and a 30-point check.', p: '$89' },
        { t: 'Brakes', d: 'Pads, rotors and fluid with parts shown before replacement.', p: 'From $280 per axle' },
        { t: 'Tires', d: 'Seasonal changeover, balancing and storage.', p: 'From $60' },
        { t: 'Diagnostics', d: 'Warning lights traced to the cause, with a written report.', p: '$120' },
      ],
      about: 'Ironwood is a family shop with four bays. We photograph worn parts, explain what can wait, and never start work without your approval.',
      reviews: ['They told me the repair could wait six months. Nobody does that.', 'Text updates with pictures. Brilliant.'],
      products: [{"t": "Winter tire", "p": 189}, {"t": "Wiper blades, pair", "p": 42}, {"t": "Detailing kit", "p": 36}, {"t": "Floor mats, set of 4", "p": 119}], pics: true,
      big: ["Fixed right,", "first time."], book: [{"t": "Oil and filter", "m": "45 min", "p": "$89"}, {"t": "Tire changeover", "m": "60 min", "p": "$60"}, {"t": "Diagnostics", "m": "90 min", "p": "$120"}],
      hours: 'Mon to Fri, 8:00 to 5:30',
    },
  };

  ZV.industries = Object.fromEntries(['retail', 'fashion', 'coffee', 'restaurant', 'salon', 'clinic', 'fitness', 'auto', 'trades', 'professional', 'realestate'].map((k) => [k, ZV.industries[k]]));

  ZV.sections = [
    { id: 'services', name: 'Services', on: true },
    { id: 'about', name: 'About', on: true },
    { id: 'gallery', name: 'Photo gallery', on: false },
    { id: 'reviews', name: 'Reviews', on: true },
    { id: 'pricing', name: 'Price list', on: false },
    { id: 'booking', name: 'Online booking', on: false },
    { id: 'store', name: 'Online store', on: false },
    { id: 'blog', name: 'News and blog', on: false },
    { id: 'faq', name: 'Questions', on: false },
    { id: 'contact', name: 'Contact and hours', on: true },
  ];

  ZV.extras = [
    { id: 'announce', name: 'Announcement bar', on: false },
    { id: 'callbar', name: 'Tap-to-call bar on phones', on: false },
    { id: 'chat', name: 'Chat bubble', on: false },
    { id: 'social', name: 'Social links', on: true },
  ];

  ZV.defaultState = function () {
    const t = ZV.themes[0];
    return {
      theme: t.id, layout: t.layout, palette: t.palette, accent: null, font: t.font, radius: t.radius, dark: t.dark,
      industry: t.industry, name: '', domain: '',
      sections: Object.fromEntries(ZV.sections.map((s) => [s.id, s.on || (t.on || []).includes(s.id)])),
      extras: Object.fromEntries(ZV.extras.map((s) => [s.id, s.on])),
      mailboxes: 5, page: 'home', device: 'desktop', view: 'site',
    };
  };

  ZV.applyTheme = function (state, id) {
    const t = ZV.themes.find((x) => x.id === id) || ZV.themes[0];
    ['store', 'booking'].forEach((k) => { if (state.sections) state.sections[k] = (t.on || []).includes(k); });
    Object.assign(state, { theme: t.id, layout: t.layout, palette: t.palette, accent: null, font: t.font, radius: t.radius, dark: t.dark });
    return state;
  };

  /* What the site is mainly for, and a design that suits each trade */
  ZV.goals = { sell: 'Sell products', book: 'Take bookings', call: 'Get calls and leads' };
  const MATCH = {
    sell: { fashion: 'atelier', coffee: 'kettle', auto: 'depot', '*': 'parade' },
    book: { clinic: 'stillwater', salon: 'chairside', fitness: 'tempo', restaurant: 'supper', '*': 'stillwater' },
    call: { trades: 'ember', professional: 'atlas', realestate: 'keystone', auto: 'torque', restaurant: 'marquee', salon: 'linen', clinic: 'harbor', fitness: 'pixel', '*': 'granite' },
  };
  const NATURAL = { retail: 'sell', fashion: 'sell', coffee: 'sell', auto: 'sell', clinic: 'book', salon: 'book', fitness: 'book', restaurant: 'book' };
  ZV.matchTheme = (industry, goal) => { const m = MATCH[goal || NATURAL[industry] || 'call']; return m[industry] || m['*']; };
  ZV.goalOf = (s) => { const k = (ZV.layouts[s.layout] || {}).kind; return k === 'store' ? 'sell' : k === 'booking' ? 'book' : s.sections.store ? 'sell' : s.sections.booking ? 'book' : 'call'; };

  /* Compact, hash-safe encoding of a design so it can travel between pages */
  ZV.encode = function (s) {
    const on = (o) => Object.keys(o).filter((k) => o[k]).join('.');
    const p = { t: s.theme, l: s.layout, p: s.palette, f: s.font, r: s.radius, d: s.dark ? 1 : 0, i: s.industry, s: on(s.sections), x: on(s.extras), m: s.mailboxes };
    if (s.accent) p.a = s.accent.replace('#', '');
    if (s.name) p.n = s.name;
    if (s.domain) p.w = s.domain;
    return Object.entries(p).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  };

  ZV.decode = function (hash) {
    const s = ZV.defaultState();
    const q = new URLSearchParams((hash || '').replace(/^#/, ''));
    if (!q.toString()) return s;
    if (q.get('t')) { ZV.applyTheme(s, q.get('t')); s.industry = ZV.themes.find((x) => x.id === s.theme).industry; }
    if (ZV.layouts[q.get('l')]) s.layout = q.get('l');
    if (ZV.palettes[q.get('p')]) s.palette = q.get('p');
    if (ZV.fonts[q.get('f')]) s.font = q.get('f');
    if (['sharp', 'soft', 'round'].includes(q.get('r'))) s.radius = q.get('r');
    if (q.has('d')) s.dark = q.get('d') === '1';
    if (ZV.industries[q.get('i')]) s.industry = q.get('i');
    if (/^[0-9a-f]{6}$/i.test(q.get('a') || '')) s.accent = '#' + q.get('a');
    if (q.has('s')) { const on = q.get('s').split('.'); Object.keys(s.sections).forEach((k) => (s.sections[k] = on.includes(k))); }
    if (q.has('x')) { const on = q.get('x').split('.'); Object.keys(s.extras).forEach((k) => (s.extras[k] = on.includes(k))); }
    if (q.get('m')) s.mailboxes = Math.max(1, Math.min(300, parseInt(q.get('m'), 10) || 5));
    if (q.get('n')) s.name = q.get('n').slice(0, 60);
    if (q.get('w')) s.domain = q.get('w').slice(0, 60);
    return s;
  };

  ZV.slug = function (name) {
    return (name || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '').slice(0, 28);
  };
})();
