/* =====================================================================
   Everything you'd edit lives here: words, links, projects, colours.
   ===================================================================== */
const short = id => `https://www.youtube.com/shorts/${id}`;

window.SITE = {
  github: 'https://github.com/suprithkr88',
  brushes: 12,
  swarm: 42,
};

/* Tubes of paint. Each letter or stroke is loaded with three of these. */
window.PAINT = {
  canvas: '#F1F2F0', blue: '#1C2FD0', blueLight: '#3E63FF', blueDeep: '#101A86',
  yellow: '#FFC20E', yellowLight: '#FFDE45', orange: '#FF8A12',
  red: '#E5391B', redLight: '#FF6A3C', redDeep: '#A81C10',
  green: '#0B7F5C', rose: '#D22B66', violet: '#6432C4',
  white: '#FBFBF7', graphite: '#3A3A42',
};

/* id must match a picture made by tools/prepare_pictures.py and a video in media/ */
window.WORK = [
  { id: 'cafe', title: 'Cafe Management System', url: 'https://github.com/suprithkr88', text: 'Customers place orders; the owner manages bookings from an admin dashboard.' },
  { id: 'expiry', title: 'Smart Expiry Alert', url: 'https://github.com/suprithkr88', text: 'Track product expiry dates and get alerts before products expire.' },
  { id: 'medibridge', title: 'MediBridge', url: 'https://github.com/suprithkr88', text: 'A hackathon project exploring technology-based healthcare solutions.' },
  { id: 'notenest', title: 'NoteNest', url: 'https://github.com/suprithkr88', text: 'A concept for organising, accessing and sharing college notes and PDFs.' },
  { id: 'reporting', title: 'Problem Reporting Website', url: 'https://github.com/suprithkr88', text: 'Report real problems on a map, upload evidence and track them.' },
];
window.APPS = [];
window.STORY = [
  { year: '2026', title: 'Joined college', text: 'Government Engineering College, Hassan.' },
  { year: '2026', title: 'Started learning', text: 'C programming and web development.' },
  { year: '2026', title: 'Started building', text: 'Real-world projects.' },
  { year: 'Future', title: 'Software engineer', text: 'That is the goal.' },
];
