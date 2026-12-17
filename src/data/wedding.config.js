/**
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║  wedding.config.js — THE ONLY FILE YOU NEED TO EDIT                  ║
 * ║  Names, dates, venues, texts, photos, music and colours live here.  ║
 * ║  Photos / music go in /public/media. Run `npm run dev` to preview.   ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 *
 * Every visible text has { bn, en }. Write numbers in Bengali digits inside `bn`
 * strings (০১২৩৪৫৬৭৮৯); machine values (ISO dates, phone numbers, lat/lng) stay ASCII.
 */

export default {
  /* ───────────────────────────── Site / sharing ───────────────────────────── */
  site: {
    // Final public URL (needed for WhatsApp / Facebook link previews). Its path ("/ClaWeddin/")
    // becomes the build's base path automatically; use a root URL for a custom domain.
    url: 'https://trishaadio.github.io/ClaWeddin/',
    defaultLang: 'bn', // 'bn' | 'en'
    noindex: true, // true = hide from search engines (recommended for private invitations)
    title: {
      bn: 'অর্ণব ও ঋতুপর্ণার শুভ বিবাহ · নিমন্ত্রণ পত্র',
      en: 'Arnab & Rituparna · Wedding Invitation',
    },
    description: {
      bn: 'রবিবার, ৭ ফেব্রুয়ারি ২০২৭ · শুভম ব্যাঙ্কোয়েট হল, কলকাতা। সপরিবারে আপনার সাদর আমন্ত্রণ।',
      en: 'Sunday, 7 February 2027 · Shubham Banquet Hall, Kolkata. You and your family are warmly invited.',
    },
    ogImage: '/media/og-image.jpg', // 1200×630, generate with `npm run og`
    pwa: true, // service worker + manifest for fast repeat visits / offline invitation
    credit: { bn: 'ভালোবাসা দিয়ে তৈরি', en: 'Made with' },
  },

  /* ───────────────────────────── Theme (colours) ─────────────────────────────
   * "Sabeki Daker Saaj": shola-white base, alta/maroon main, jori-gold accent (60/30/10).
   * Gold is decorative / large text only. Body text uses ink or maroon on light, shola on dark.
   */
  theme: {
    mode: 'light', // 'light' (default) | 'night' | 'auto' (follow the phone's dark mode)
    palette: {
      shola: '#FFF8EC',
      milk: '#FFFDF7',
      alta: '#B3122C',
      maroon: '#5A0F1E',
      night: '#2A0A12',
      jori: '#C9A24B',
      rangta: '#E8D08A',
      'old-gold': '#8A6A1F',
      rupo: '#D9D6CE',
      genda: '#F2B632',
      leaf: '#2F5D3A',
      ink: '#1A0F14',
      foil: 'linear-gradient(110deg,#8A6A1F,#E8C766 30%,#FFF1B8 50%,#C9A24B 70%,#7A5A14)',
    },
  },

  /* ───────────────────────────── Religion header ───────────────────────────── */
  religion: {
    // 'hindu' | 'muslim' | 'other' — only changes the small icon above the header text.
    preset: 'hindu',
    header: { bn: 'শ্রী শ্রী দুর্গা সহায়', en: 'Sri Sri Durga Sahay' },
    // Examples: { bn: 'ওঁ শ্রী গণেশায় নমঃ' } or for Muslim weddings { bn: 'বিসমিল্লাহির রাহমানির রাহিম' }
  },

  timezone: { name: 'Asia/Kolkata', offset: '+05:30' },

  /* Bengali calendar used when an event has no manual `bengaliDate`.
   * 'surya-siddhanta' (traditional West Bengal panjika) | 'lahiri' | 'bangladesh' */
  bengaliCalendar: 'surya-siddhanta',

  /* ───────────────────────────── Couple ───────────────────────────── */
  couple: {
    groom: {
      label: { bn: 'পাত্র', en: 'The Groom' },
      name: { bn: 'অর্ণব সেনগুপ্ত', en: 'Arnab Sengupta' },
      firstName: { bn: 'অর্ণব', en: 'Arnab' },
      profession: { bn: 'সফটওয়্যার ইঞ্জিনিয়ার, কলকাতা', en: 'Software Engineer, Kolkata' },
      parents: {
        bn: 'শ্রী অমিত সেনগুপ্ত ও শ্রীমতী মঞ্জুলিকা সেনগুপ্তের কনিষ্ঠ পুত্র',
        en: 'Younger son of Sri Amit Sengupta & Srimati Manjulika Sengupta',
      },
      address: {
        bn: '১২/এ, রাসবিহারী অ্যাভিনিউ, কলকাতা ৭০০০২৯',
        en: '12/A, Rashbehari Avenue, Kolkata 700029',
      },
      bio: {
        bn: 'গান আর ভ্রমণ যার নেশা, আর বইয়ের তাকে লুকিয়ে থাকা এক শান্ত মনের মানুষ।',
        en: 'Hooked on music and travel, a quiet soul who is happiest hiding among his bookshelves.',
      },
      photo: { src: '/media/groom.jpg', alt: { bn: 'পাত্র অর্ণব সেনগুপ্তের ছবি', en: 'Portrait of the groom, Arnab Sengupta' } },
    },
    bride: {
      label: { bn: 'পাত্রী', en: 'The Bride' },
      name: { bn: 'ঋতুপর্ণা দত্ত', en: 'Rituparna Dutta' },
      firstName: { bn: 'ঋতুপর্ণা', en: 'Rituparna' },
      profession: { bn: 'এমবিবিএস চিকিৎসক, কলকাতা', en: 'MBBS Doctor, Kolkata' },
      parents: {
        bn: 'শ্রী সুব্রত দত্ত ও শ্রীমতী ইন্দ্রাণী দত্তের জ্যেষ্ঠা কন্যা',
        en: 'Elder daughter of Sri Subrata Dutta & Srimati Indrani Dutta',
      },
      address: {
        bn: '৪৫, গড়িয়াহাট রোড, কলকাতা ৭০০০১৯',
        en: '45, Gariahat Road, Kolkata 700019',
      },
      bio: {
        bn: 'রবীন্দ্রসংগীত আর রান্নাঘরের এক্সপেরিমেন্টে যার সবচেয়ে বেশি আনন্দ।',
        en: 'Finds her greatest joy in Rabindrasangeet and in experiments in the kitchen.',
      },
      photo: { src: '/media/bride.jpg', alt: { bn: 'পাত্রী ঋতুপর্ণা দত্তের ছবি', en: 'Portrait of the bride, Rituparna Dutta' } },
    },
    // Short monogram in the top bar
    monogram: { bn: 'অ · ঋ', en: 'A · R' },
  },

  /* ───────────────────────────── Invitation card ───────────────────────────── */
  invitation: {
    salutation: { bn: 'সবিনয় নিবেদন,', en: 'With humble regards,' },
    // One entry per line, exactly as it should break on the card.
    lines: {
      bn: [
        'আগামী ২৫শে মাঘ ১৪৩৩ বঙ্গাব্দ, ইংরেজি ৭ই ফেব্রুয়ারি ২০২৭, রবিবার,',
        'আমাদের স্নেহের অর্ণব ও ঋতুপর্ণার শুভ বিবাহ উপলক্ষে',
        'আপনার সপরিবারে উপস্থিত থেকে নবদম্পতিকে আশীর্বাদ করলে',
        'আমরা অত্যন্ত আনন্দিত ও কৃতজ্ঞ থাকব।',
      ],
      en: [
        'On Sunday, the 25th of Magh 1433 Bangabda (7 February 2027),',
        'on the auspicious occasion of the wedding of our beloved Arnab and Rituparna,',
        'we would be overjoyed and grateful if you and your family',
        'would grace the day and bless the newlyweds.',
      ],
    },
    hostsLabel: { bn: 'বিনীত নিবেদক', en: 'With warm regards' },
    hosts: [
      { bn: 'শ্রী অমিত সেনগুপ্ত ও শ্রীমতী মঞ্জুলিকা সেনগুপ্ত', en: 'Sri Amit Sengupta & Srimati Manjulika Sengupta' },
      { bn: 'শ্রী সুব্রত দত্ত ও শ্রীমতী ইন্দ্রাণী দত্ত', en: 'Sri Subrata Dutta & Srimati Indrani Dutta' },
    ],
    rsvpLine: {
      bn: 'আপনার উপস্থিতির কথা জানালে আয়োজনে বড় সুবিধা হয়।',
      en: 'Kindly let us know if you can join us. It helps us plan.',
    },
    // Pre-rendered card files (generate with `npm run card`). Missing/stale files fall back to on-device rendering.
    image: '/media/invitation-card.jpg',
    pdf: '/media/invitation-card.pdf',
    shareMessage: {
      bn: '💐 শুভ বিবাহের নিমন্ত্রণ 💐\nঅর্ণব ও ঋতুপর্ণার বিয়েতে আপনাকে সপরিবারে সাদর আমন্ত্রণ।\nরবিবার, ৭ ফেব্রুয়ারি ২০২৭, সন্ধ্যা ৭:৩০\nশুভম ব্যাঙ্কোয়েট হল, কলকাতা\nবিস্তারিত দেখুন: {url}',
      en: '💐 Wedding invitation 💐\nYou and your family are warmly invited to the wedding of Arnab & Rituparna.\nSunday, 7 February 2027, 7:30 PM\nShubham Banquet Hall, Kolkata\nDetails: {url}',
    },
  },

  closingLine: {
    bn: 'আপনাদের আশীর্বাদ ও উপস্থিতিই আমাদের সবচেয়ে বড় উপহার।',
    en: 'Your blessings and presence are the greatest gift to us.',
  },
  families: { bn: 'সেনগুপ্ত পরিবার ও দত্ত পরিবার', en: 'The Sengupta & Dutta families' },

  /* ───────────────────────────── Our story ───────────────────────────── */
  story: [
    { date: { bn: '২০২২, জানুয়ারি', en: 'January 2022' }, text: { bn: 'এক বন্ধুর বিয়েতে প্রথম দেখা', en: 'First met at a friend’s wedding' } },
    { date: { bn: '২০২৩, অক্টোবর', en: 'October 2023' }, text: { bn: 'পুজোর প্যান্ডেলে প্রথম প্রস্তাব', en: 'The first proposal, at a Durga Puja pandal' } },
    { date: { bn: '২০২৬, জুলাই', en: 'July 2026' }, text: { bn: 'দুই পরিবারের আশীর্বাদ ও পাকা কথা', en: 'Blessings of both families and the formal engagement (paka kotha)' } },
    { date: { bn: '২০২৭, ফেব্রুয়ারি', en: 'February 2027' }, text: { bn: 'শুভ বিবাহ', en: 'The wedding' } },
  ],

  /* ───────────────────────────── Venues ─────────────────────────────
   * Directions use lat/lng. `placeUrl` (optional) is the "Share → Copy link" URL from Google Maps.
   */
  venues: [
    {
      id: 'shubham',
      name: { bn: 'শুভম ব্যাঙ্কোয়েট হল', en: 'Shubham Banquet Hall' },
      address: { bn: '৮৮, লেক গার্ডেনস রোড, কলকাতা ৭০০০৪৫', en: '88, Lake Gardens Road, Kolkata 700045' },
      lat: 22.5, // TODO: placeholder — replace with the real coordinates
      lng: 88.36, // TODO: placeholder — replace with the real coordinates
      placeUrl: '', // TODO (optional): Google Maps place link
      landmark: {
        bn: 'লেক গার্ডেনস মেট্রো/বাস স্ট্যান্ডের কাছে, সুইমিং পুলের উল্টো দিকে',
        en: 'Near the Lake Gardens metro/bus stand, opposite the swimming pool',
      },
      parking: {
        bn: 'নিচতলায় ১২০টি গাড়ির পার্কিং, ভ্যালেট সার্ভিস আছে',
        en: 'Parking for 120 cars on the ground floor, valet service available',
      },
      transport: {
        bn: 'নেতাজি মেট্রো স্টেশন (প্রায় ২ কিমি), বিমানবন্দর থেকে প্রায় ২২ কিমি',
        en: 'Netaji metro station (about 2 km); about 22 km from the airport',
      },
      phone: '+919000000001',
    },
    {
      id: 'bride-home',
      name: { bn: 'বধূর বাড়ি', en: 'The bride’s home' },
      address: { bn: '৪৫, গড়িয়াহাট রোড, কলকাতা ৭০০০১৯', en: '45, Gariahat Road, Kolkata 700019' },
      lat: 22.5176, // TODO: approximate — replace with the real coordinates
      lng: 88.3667, // TODO: approximate — replace with the real coordinates
    },
    {
      id: 'grand-angan',
      name: { bn: 'দ্য গ্র্যান্ড অঙ্গন', en: 'The Grand Angan' },
      address: { bn: 'সল্টলেক, কলকাতা', en: 'Salt Lake, Kolkata' }, // TODO: full street address
      lat: 22.5867, // TODO: approximate — replace with the real coordinates
      lng: 88.4171, // TODO: approximate — replace with the real coordinates
    },
  ],
  // Google Maps Embed API key (optional). Empty = keyless embed URL.
  mapsEmbedApiKey: '',

  /* ───────────────────────────── Events ─────────────────────────────
   * `start`/`end` drive the countdown, "Next up" badge, calendar files and JSON-LD.
   * `bengaliDate` is a manual override. Remove it to compute from `bengaliCalendar`.
   * NOTE: the computed Bengali dates differ from these overrides by 1–2 days, see README.
   */
  events: [
    {
      id: 'gaye-holud',
      icon: 'haldi',
      title: { bn: 'গায়ে হলুদ', en: 'Gaye Holud' },
      subtitle: { bn: 'হলুদ ছোঁয়ার সকাল', en: 'The turmeric ceremony' },
      start: '2027-02-06T10:30:00+05:30',
      end: '2027-02-06T13:30:00+05:30', // TODO: confirm end time
      dateText: { bn: 'শনিবার, ৬ ফেব্রুয়ারি ২০২৭', en: 'Saturday, 6 February 2027' },
      bengaliDate: { bn: '২৪শে মাঘ ১৪৩৩', en: '24 Magh 1433' },
      timeText: { bn: 'সকাল ১০:৩০', en: '10:30 AM' },
      venueId: 'bride-home',
      venueText: { bn: 'বধূর বাড়ি, ৪৫ গড়িয়াহাট রোড', en: 'The bride’s home, 45 Gariahat Road' },
      dressCode: { bn: 'হলুদ বা সাদা', en: 'Yellow or white' },
      // TODO: replace the placeholder note
      note: { bn: 'হলুদ, হাসি আর শঙ্খধ্বনিতে দিনের শুরু।', en: 'A morning of turmeric, laughter and conch shells.' },
    },
    {
      id: 'biye',
      main: true, // the countdown targets this event
      icon: 'topor',
      title: { bn: 'শুভ বিবাহ', en: 'The Wedding' },
      subtitle: { bn: 'সাত পাক, শুভদৃষ্টি, সিঁদুরদান', en: 'Saat paak, shubhodrishti, sindoor daan' },
      start: '2027-02-07T19:30:00+05:30',
      end: '2027-02-07T23:30:00+05:30', // TODO: confirm end time (ends the "ceremony in progress" state)
      dateText: { bn: 'রবিবার, ৭ ফেব্রুয়ারি ২০২৭', en: 'Sunday, 7 February 2027' },
      bengaliDate: { bn: '২৫শে মাঘ ১৪৩৩', en: '25 Magh 1433' },
      timeText: { bn: 'সন্ধ্যা ৭:৩০', en: '7:30 PM' },
      lagnaText: { bn: 'লগ্ন সন্ধ্যা ৭:৪২', en: 'Lagna (auspicious moment) 7:42 PM' },
      venueId: 'shubham',
      venueText: { bn: 'শুভম ব্যাঙ্কোয়েট হল', en: 'Shubham Banquet Hall' },
      dressCode: { bn: 'লাল, মেরুন বা সোনালি, চেনা বিয়ের সাজ', en: 'Red, maroon or gold, classic wedding finery' },
      // TODO: replace the placeholder note
      note: { bn: 'সানাইয়ের সুরে, লগ্ন মেনে চার হাত এক হবে।', en: 'To the sound of the shehnai, two lives become one at the auspicious hour.' },
    },
    {
      id: 'bou-bhat',
      icon: 'bhat',
      title: { bn: 'বউভাত / রিসেপশন', en: 'Bou Bhat / Reception' },
      subtitle: { bn: 'নতুন বউয়ের হাতে প্রথম অন্ন', en: 'The new bride serves her first meal' },
      start: '2027-02-08T19:00:00+05:30',
      end: '2027-02-08T23:00:00+05:30', // TODO: confirm end time
      dateText: { bn: 'সোমবার, ৮ ফেব্রুয়ারি ২০২৭', en: 'Monday, 8 February 2027' },
      bengaliDate: { bn: '২৬শে মাঘ ১৪৩৩', en: '26 Magh 1433' },
      timeText: { bn: 'সন্ধ্যা ৭:০০', en: '7:00 PM' },
      venueId: 'grand-angan',
      venueText: { bn: 'দ্য গ্র্যান্ড অঙ্গন, সল্টলেক', en: 'The Grand Angan, Salt Lake' },
      dressCode: { bn: 'ফর্মাল বা ঐতিহ্যবাহী', en: 'Formal or traditional' },
      // TODO: replace the placeholder note
      note: { bn: 'নতুন বউকে আশীর্বাদ আর জমিয়ে খাওয়াদাওয়ার সন্ধ্যা।', en: 'An evening of blessings for the new bride, and a proper feast.' },
    },
  ],

  /* ───────────────────────────── Countdown ───────────────────────────── */
  countdown: {
    target: '2027-02-07T19:30:00+05:30',
    // Screen readers hear the remaining time at most this often (seconds).
    announceEverySeconds: 60,
  },

  /* ───────────────────────────── Contacts / RSVP ───────────────────────────── */
  contacts: [
    { side: { bn: 'বরপক্ষ', en: 'Groom’s family' }, name: { bn: 'অমিত সেনগুপ্ত', en: 'Amit Sengupta' }, phone: '+919000000002' },
    { side: { bn: 'কন্যাপক্ষ', en: 'Bride’s family' }, name: { bn: 'সুব্রত দত্ত', en: 'Subrata Dutta' }, phone: '+919000000003' },
  ],

  rsvp: {
    whatsapp: '+919000000004',
    /* Backend for the RSVP form:
     *  'whatsapp'    → no backend, the form opens WhatsApp with a pre-filled message (default)
     *  'apps-script' → Google Sheets via an Apps Script web app (endpoint = /exec URL)
     *  'formspree'   → endpoint = https://formspree.io/f/XXXXXXX
     *  'netlify'     → Netlify Forms (deploy on Netlify; endpoint unused)
     *  'supabase'    → endpoint = https://PROJECT.supabase.co, plus supabaseAnonKey + supabaseTable
     * See README → "RSVP backends".
     */
    provider: 'whatsapp', // TODO: choose a backend
    endpoint: '',
    supabaseAnonKey: '',
    supabaseTable: 'rsvp',
    maxGuests: 10,
    deadline: null, // TODO (optional): e.g. { bn: '৩১শে জানুয়ারির মধ্যে', en: 'by 31 January' }
  },

  /* ───────────────────────────── Gallery ─────────────────────────────
   * Put JPEG/PNG files in /public/media. Responsive AVIF/WebP + blur placeholders
   * are generated automatically on `npm run dev` / `npm run build`.
   */
  gallery: [
    { src: '/media/pre-wedding-01.jpg', alt: { bn: 'প্রাক্-বিবাহ মুহূর্ত ১', en: 'Pre-wedding moment 1' } },
    { src: '/media/pre-wedding-02.jpg', alt: { bn: 'প্রাক্-বিবাহ মুহূর্ত ২', en: 'Pre-wedding moment 2' } },
    { src: '/media/pre-wedding-03.jpg', alt: { bn: 'প্রাক্-বিবাহ মুহূর্ত ৩', en: 'Pre-wedding moment 3' } },
    { src: '/media/pre-wedding-04.jpg', alt: { bn: 'প্রাক্-বিবাহ মুহূর্ত ৪', en: 'Pre-wedding moment 4' } },
    { src: '/media/pre-wedding-05.jpg', alt: { bn: 'প্রাক্-বিবাহ মুহূর্ত ৫', en: 'Pre-wedding moment 5' } },
    { src: '/media/pre-wedding-06.jpg', alt: { bn: 'প্রাক্-বিবাহ মুহূর্ত ৬', en: 'Pre-wedding moment 6' } },
    { src: '/media/pre-wedding-07.jpg', alt: { bn: 'প্রাক্-বিবাহ মুহূর্ত ৭', en: 'Pre-wedding moment 7' } },
    { src: '/media/pre-wedding-08.jpg', alt: { bn: 'প্রাক্-বিবাহ মুহূর্ত ৮', en: 'Pre-wedding moment 8' } },
  ],

  /* ───────────────────────────── Music ───────────────────────────── */
  music: {
    src: '/media/shehnai-instrumental.mp3', // TODO: replace the placeholder track
    title: { bn: 'সানাই', en: 'Shehnai' },
    volume: 0.5,
  },

  /* ───────────────────────────── Guest personalisation ─────────────────────────────
   * Share links like  https://your-site/?guest=মৌসুমী
   */
  guest: {
    param: 'guest',
    greeting: { bn: 'প্রিয় {name}, আপনাকে সাদর আমন্ত্রণ।', en: 'Dear {name}, you are warmly invited.' },
  },

  /* ───────────────────────────── Interface text ─────────────────────────────
   * Headings, buttons and messages. {placeholders} are filled in automatically.
   */
  ui: {
    skip: { bn: 'মূল অংশে যান', en: 'Skip to content' },
    lang: { bn: 'বাংলা', en: 'EN' },
    langLabel: { bn: 'ভাষা বেছে নিন', en: 'Choose language' },
    musicPlay: { bn: 'সানাই চালু করুন', en: 'Play shehnai' },
    musicPause: { bn: 'সানাই বন্ধ করুন', en: 'Pause shehnai' },
    musicError: { bn: 'সঙ্গীত চালানো যায়নি', en: 'Couldn’t play the music' },
    themeNight: { bn: 'রাতের সাজ', en: 'Night theme' },
    themeDay: { bn: 'দিনের সাজ', en: 'Day theme' },
    pillLabel: { bn: 'বিয়ের কাউন্টডাউনে যান', en: 'Go to the countdown' },

    gate: {
      title: { bn: 'শুভ বিবাহ', en: 'Shubho Bibaho' },
      subtitle: { bn: 'নিমন্ত্রণ পত্র', en: 'A wedding invitation' },
      open: { bn: 'খুলুন', en: 'Open' },
      hint: { bn: 'দরজা খুলতে আলতো ছুঁয়ে দিন', en: 'Tap to open' },
      withMusic: { bn: 'সানাইয়ের সুরে খুলুন', en: 'Open with shehnai' },
    },
    hero: {
      eyebrow: { bn: 'শুভ বিবাহ', en: 'Together with their families' },
      and: { bn: 'ও', en: '&' },
      scroll: { bn: 'স্ক্রল করুন', en: 'Scroll' },
    },
    card: {
      eyebrow: { bn: 'নিমন্ত্রণ পত্র', en: 'The invitation' },
      heading: { bn: 'সাদর আমন্ত্রণ', en: 'You are cordially invited' },
      eventsLabel: { bn: 'অনুষ্ঠানসূচি', en: 'Ceremonies' },
      download: { bn: 'কার্ড ডাউনলোড', en: 'Download card' },
      pdf: { bn: 'পিডিএফ', en: 'PDF' },
      share: { bn: 'হোয়াটসঅ্যাপে পাঠান', en: 'Share on WhatsApp' },
      shareNative: { bn: 'শেয়ার করুন', en: 'Share' },
      preparing: { bn: 'কার্ড তৈরি হচ্ছে…', en: 'Preparing your card…' },
      error: { bn: 'দুঃখিত, কার্ডটি তৈরি করা গেল না।', en: 'Sorry, the card could not be created.' },
      saveHint: { bn: 'ছবিটি চেপে ধরে সেভ করুন', en: 'Long-press the image to save it' },
      close: { bn: 'বন্ধ করুন', en: 'Close' },
      scrollHint: { bn: 'স্ক্রল করলে কার্ড খুলবে', en: 'Keep scrolling to open the card' },
    },
    countdown: {
      eyebrow: { bn: 'শুভক্ষণের অপেক্ষায়', en: 'Counting down to the auspicious hour' },
      heading: { bn: 'বিয়ের আর বাকি', en: 'Until the wedding' },
      days: { bn: 'দিন', en: 'days' },
      hours: { bn: 'ঘণ্টা', en: 'hours' },
      minutes: { bn: 'মিনিট', en: 'minutes' },
      seconds: { bn: 'সেকেন্ড', en: 'seconds' },
      during: { bn: 'শুভ বিবাহ চলছে', en: 'The wedding is under way' },
      duringSub: { bn: 'যেখানেই থাকুন, আশীর্বাদ পাঠান', en: 'Wherever you are, send your blessings' },
      after: { bn: 'শুভ বিবাহ সম্পন্ন হয়েছে — আপনাদের আশীর্বাদ চাই', en: 'We are married — we seek your blessings' },
      addToCalendar: { bn: 'ক্যালেন্ডারে যোগ করুন', en: 'Add to calendar' },
      google: { bn: 'Google ক্যালেন্ডার', en: 'Google Calendar' },
      ics: { bn: 'Apple / Outlook (.ics)', en: 'Apple / Outlook (.ics)' },
      allEvents: { bn: 'সব অনুষ্ঠান (.ics)', en: 'All ceremonies (.ics)' },
      srPrefix: { bn: 'বিয়ের বাকি', en: 'Time until the wedding' },
    },
    couple: {
      eyebrow: { bn: 'পাত্র ও পাত্রী', en: 'The bride & groom' },
      heading: { bn: 'শুভদৃষ্টি', en: 'Shubhodrishti' },
      lede: { bn: 'দুই পরিবার, দুই মন, এক নতুন পথচলা।', en: 'Two families, two hearts, one new journey.' },
    },
    story: {
      eyebrow: { bn: 'আমাদের গল্প', en: 'Our story' },
      heading: { bn: 'প্রথম দেখা থেকে সাত পাক', en: 'From first glance to saat paak' },
    },
    events: {
      eyebrow: { bn: 'অনুষ্ঠানসূচি', en: 'Ceremonies' },
      heading: { bn: 'তিন দিনের উৎসব', en: 'Three days of celebration' },
      date: { bn: 'তারিখ', en: 'Date' },
      time: { bn: 'সময়', en: 'Time' },
      venue: { bn: 'স্থান', en: 'Venue' },
      dress: { bn: 'সাজপোশাক', en: 'Dress code' },
      nextUp: { bn: 'পরবর্তী অনুষ্ঠান', en: 'Next up' },
      live: { bn: 'এখন চলছে', en: 'Happening now' },
      done: { bn: 'সম্পন্ন', en: 'Concluded' },
      directions: { bn: 'পথনির্দেশ', en: 'Get directions' },
    },
    venue: {
      eyebrow: { bn: 'অনুষ্ঠানস্থল', en: 'Venues' },
      heading: { bn: 'কোথায় আসবেন', en: 'Finding your way' },
      tabsLabel: { bn: 'অনুষ্ঠান অনুযায়ী স্থান', en: 'Venue for each ceremony' },
      showMap: { bn: 'ম্যাপ দেখুন', en: 'Show map' },
      mapTitle: { bn: 'ম্যাপ: {name}', en: 'Map: {name}' },
      openMaps: { bn: 'Google Maps-এ খুলুন', en: 'Open in Google Maps' },
      directions: { bn: 'পথনির্দেশ', en: 'Directions' },
      copy: { bn: 'ঠিকানা কপি করুন', en: 'Copy address' },
      copied: { bn: 'ঠিকানা কপি হয়েছে', en: 'Address copied' },
      call: { bn: 'ভেন্যুতে ফোন করুন', en: 'Call the venue' },
      landmark: { bn: 'চেনার উপায়', en: 'Landmark' },
      parking: { bn: 'পার্কিং', en: 'Parking' },
      transport: { bn: 'যাতায়াত', en: 'Getting there' },
    },
    gallery: {
      eyebrow: { bn: 'স্মৃতির পাতা', en: 'Moments' },
      heading: { bn: 'বিয়ের আগের কিছু মুহূর্ত', en: 'A few moments before the big day' },
      open: { bn: 'ছবিটি বড় করে দেখুন', en: 'Open photo' },
      close: { bn: 'বন্ধ করুন', en: 'Close' },
      prev: { bn: 'আগের ছবি', en: 'Previous photo' },
      next: { bn: 'পরের ছবি', en: 'Next photo' },
      dialog: { bn: 'ছবির অ্যালবাম', en: 'Photo viewer' },
    },
    rsvp: {
      eyebrow: { bn: 'উত্তর দিন', en: 'RSVP' },
      heading: { bn: 'আপনার উপস্থিতি জানান', en: 'Will you join us?' },
      name: { bn: 'আপনার নাম', en: 'Your name' },
      namePlaceholder: { bn: 'যেমন: মৌসুমী রায়', en: 'e.g. Mousumi Roy' },
      attending: { bn: 'আপনি কি আসছেন?', en: 'Will you attend?' },
      yes: { bn: 'হ্যাঁ, অবশ্যই আসছি', en: 'Yes, with joy' },
      no: { bn: 'দুঃখিত, আসতে পারছি না', en: 'Sorry, I can’t make it' },
      guests: { bn: 'অতিথির সংখ্যা (আপনাকে নিয়ে)', en: 'Number of guests (including you)' },
      fewer: { bn: 'একজন কম', en: 'One fewer guest' },
      more: { bn: 'একজন বেশি', en: 'One more guest' },
      message: { bn: 'শুভেচ্ছা বার্তা (ঐচ্ছিক)', en: 'A message for the couple (optional)' },
      messagePlaceholder: { bn: 'নবদম্পতির জন্য দু-লাইন…', en: 'A line or two for the couple…' },
      submit: { bn: 'পাঠিয়ে দিন', en: 'Send RSVP' },
      submitWhatsapp: { bn: 'হোয়াটসঅ্যাপে পাঠান', en: 'Send via WhatsApp' },
      sending: { bn: 'পাঠানো হচ্ছে…', en: 'Sending…' },
      or: { bn: 'অথবা', en: 'or' },
      whatsapp: { bn: 'WhatsApp এ জানান', en: 'Tell us on WhatsApp' },
      errName: { bn: 'অনুগ্রহ করে আপনার নাম লিখুন', en: 'Please enter your name' },
      errAttending: { bn: 'অনুগ্রহ করে একটি উত্তর বেছে নিন', en: 'Please choose an option' },
      errGuests: { bn: 'অতিথির সংখ্যা ১ থেকে {max}-এর মধ্যে দিন', en: 'Please enter between 1 and {max} guests' },
      errMessage: { bn: 'বার্তাটি ৫০০ অক্ষরের মধ্যে রাখুন', en: 'Please keep the message under 500 characters' },
      success: { bn: 'ধন্যবাদ! আপনার উত্তর আমরা পেয়েছি।', en: 'Thank you! We have received your RSVP.' },
      successNo: { bn: 'আপনার শুভেচ্ছার জন্য ধন্যবাদ। আপনাকে মিস করব।', en: 'Thank you for your wishes. We will miss you.' },
      successWhatsapp: { bn: 'WhatsApp খুলছে, বার্তাটি পাঠিয়ে দিন।', en: 'WhatsApp is opening, just tap send.' },
      error: { bn: 'দুঃখিত, পাঠানো যায়নি। অনুগ্রহ করে WhatsApp এ জানান।', en: 'Sorry, that didn’t go through. Please tell us on WhatsApp.' },
      waIntro: { bn: 'নমস্কার 🙏 অর্ণব ও ঋতুপর্ণার বিয়ের নিমন্ত্রণের উত্তর:', en: 'Hello 🙏 RSVP for Arnab & Rituparna’s wedding:' },
      waName: { bn: 'নাম', en: 'Name' },
      waAttending: { bn: 'উপস্থিতি', en: 'Attending' },
      waGuests: { bn: 'অতিথি', en: 'Guests' },
      waMessage: { bn: 'বার্তা', en: 'Message' },
    },
    footer: {
      contacts: { bn: 'যোগাযোগ', en: 'Contact' },
      call: { bn: 'ফোন করুন', en: 'Call' },
      backToTop: { bn: 'উপরে ফিরুন', en: 'Back to top' },
    },
  },
};
