import type { Category, DB, Order, Review, Service, User } from '../types'
import { DB_VERSION } from '../lib/storage'

export const DEMO_USER_ID = 'u-demo'
export const DEMO_EMAIL = 'demo@humanmarket.app'
export const DEMO_PASSWORD = 'demo1234'

export const CATEGORIES: Category[] = [
  { id: 'development', name: 'Development', icon: 'Code', blurb: 'Websites, apps and software built right.' },
  { id: 'design', name: 'Design', icon: 'Palette', blurb: 'Brands, interfaces and visuals that stand out.' },
  { id: 'education', name: 'Education', icon: 'GraduationCap', blurb: 'Tutors and teachers for every subject.' },
  { id: 'photography', name: 'Photography', icon: 'Camera', blurb: 'Portraits, products and stories in light.' },
  { id: 'music', name: 'Music', icon: 'Music', blurb: 'Production, lessons and live sound.' },
  { id: 'marketing', name: 'Marketing', icon: 'Megaphone', blurb: 'Growth, content and brand voice.' },
  { id: 'fitness', name: 'Fitness', icon: 'Dumbbell', blurb: 'Coaches who keep you moving.' },
  { id: 'business', name: 'Business', icon: 'Briefcase', blurb: 'Strategy, finance and pitch support.' },
  { id: 'lifestyle', name: 'Lifestyle', icon: 'Leaf', blurb: 'Home, wellbeing and everyday craft.' },
  { id: 'engineering', name: 'Engineering', icon: 'Wrench', blurb: 'CAD, prototyping and technical problem solving.' },
]

const DAY = 86_400_000
const ago = (days: number, hours = 0) => new Date(Date.now() - days * DAY - hours * 3_600_000).toISOString()

type P = [string, string]
const user = (
  n: number,
  name: string,
  category: string,
  headline: string,
  location: string,
  skills: string[],
  bio: string,
  hue: number,
  hired: number,
  portfolio: P[],
): User => ({
  id: `u${n}`,
  name,
  email: `u${n}@seed.humanmarket.app`,
  headline,
  bio,
  location,
  category,
  skills,
  hue,
  joined: ago(120 + n * 9),
  hired,
  portfolio: portfolio.map(([title, description], i) => ({ id: `u${n}-p${i}`, title, description })),
  seed: true,
})

const SEED_USERS: User[] = [
  user(1, 'Amara Okafor', 'development', 'Full-stack engineer building fast, accessible web apps', 'Lagos, Nigeria',
    ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    'Eight years shipping products for startups across three continents. I care about clean code, honest estimates and software people enjoy using.',
    88, 64, [['Fintech dashboard', 'Realtime analytics for a payments startup.'], ['Booking platform', 'Marketplace for local guides, 20k monthly users.']]),
  user(2, 'Lena Fischer', 'design', 'Brand and product designer with a love for restraint', 'Berlin, Germany',
    ['Branding', 'Figma', 'Logo design', 'Graphic design'],
    'I help young companies look like they mean it. Minimal systems, sharp typography, no decoration for its own sake.',
    290, 52, [['Oat & Co rebrand', 'Full identity for a Berlin food brand.'], ['Typeface specimen', 'Self-initiated type experiment.']]),
  user(3, 'Mateo Alvarez', 'photography', 'Portrait and travel photographer, natural light only', 'Mexico City, Mexico',
    ['Portraits', 'Photo editing', 'Lightroom', 'Travel photography'],
    'I photograph people the way they want to remember themselves: relaxed, honest and well lit.',
    28, 41, [['Faces of Oaxaca', 'Documentary portrait series.'], ['Founders', 'Headshots for 40 startup teams.']]),
  user(4, 'Yuki Tanaka', 'music', 'Producer and sound designer for games and film', 'Tokyo, Japan',
    ['Music production', 'Sound design', 'Mixing', 'Ableton'],
    'From ambient textures to punchy game audio. I deliver stems, loops and clear revision rounds.',
    200, 38, [['Indie game OST', 'Twelve tracks for a puzzle game.'], ['Short film score', 'Festival selection 2025.']]),
  user(5, 'Sofia Rossi', 'marketing', 'Growth marketer turning small brands into loved ones', 'Milan, Italy',
    ['SEO', 'Content strategy', 'Social media', 'Copywriting'],
    'Former in-house marketer at two scale-ups. I build simple plans that a small team can actually execute.',
    340, 57, [['Ceramics shop growth', 'Traffic x4 in six months.'], ['Newsletter launch', '0 to 12k subscribers organically.']]),
  user(6, 'Daniel Kim', 'education', 'Math and data-science tutor, patient and practical', 'Seoul, South Korea',
    ['Math tutoring', 'Python', 'Statistics', 'Data science'],
    'I teach by solving real problems. Students go from stuck to confident in a few sessions.',
    160, 73, [['Stats bootcamp', 'Evening course for 200 learners.'], ['Exam prep guide', 'Open-source study notes.']]),
  user(7, 'Priya Nair', 'business', 'Startup advisor: pitch decks, pricing and financial models', 'Bengaluru, India',
    ['Business plans', 'Pitch decks', 'Financial modeling', 'Strategy'],
    'I have helped founders raise over $30M in seed rounds. I make numbers and stories line up.',
    50, 29, [['Seed deck teardown', 'Rebuilt a 30-slide deck into 12.'], ['SaaS pricing model', 'Usage-based pricing for B2B tool.']]),
  user(8, 'Lucas Martin', 'fitness', 'Strength coach helping busy people move better', 'Lyon, France',
    ['Personal training', 'Mobility', 'Nutrition basics', 'Running'],
    'Short, effective programs for people with real schedules. No fads, just progress you can measure.',
    120, 46, [['Desk-worker reset', '6-week program, 300 participants.'], ['First marathon plan', '14 finishers, 0 injuries.']]),
  user(9, 'Hana Novak', 'lifestyle', 'Interior stylist and decluttering coach', 'Prague, Czechia',
    ['Interior styling', 'Decluttering', 'Home organizing', 'Gardening'],
    'Calm homes, fewer things, more light. I help you keep what matters and style what stays.',
    75, 24, [['Small flat, big feeling', '38 m2 apartment makeover.'], ['Balcony garden', 'Herb garden on a tiny balcony.']]),
  user(10, 'Omar Haddad', 'engineering', 'Mechanical engineer: CAD, prototyping and 3D printing', 'Dubai, UAE',
    ['CAD', '3D printing', 'Prototyping', 'SolidWorks'],
    'I turn sketches into parts you can hold. Fast iterations and manufacturing-friendly designs.',
    18, 33, [['Drone gimbal', 'Printed and tested prototype.'], ['Ergonomic mouse', 'Ten iterations to the final shape.']]),
  user(11, 'Elena Petrova', 'design', 'UI/UX designer for fintech and health apps', 'Tallinn, Estonia',
    ['UI design', 'UX research', 'Prototyping', 'Figma'],
    'Clear interfaces for complex products. I research, design and hand over specs developers love.',
    310, 48, [['Neo-bank app', 'End-to-end mobile redesign.'], ['Clinic booking flow', 'Conversion up 31%.']]),
  user(12, 'Noah Williams', 'development', 'Mobile developer: React Native and Swift', 'Toronto, Canada',
    ['React Native', 'Swift', 'Mobile apps', 'Firebase'],
    'I ship mobile apps from prototype to the App Store, with tests and a calm release process.',
    215, 37, [['Habit tracker', '120k downloads.'], ['Local events app', 'Cross-platform with offline mode.']]),
  user(13, 'Aiko Sato', 'education', 'Japanese language teacher and cultural guide', 'Kyoto, Japan',
    ['Japanese', 'Language teaching', 'Translation', 'Calligraphy'],
    'Conversation-first lessons with a bit of culture in every class. All levels welcome.',
    330, 61, [['JLPT N3 course', '92% pass rate.'], ['Calligraphy workshop', 'Monthly online sessions.']]),
  user(14, 'Carlos Mendes', 'music', 'Guitar teacher and session musician', 'Lisbon, Portugal',
    ['Guitar lessons', 'Music theory', 'Session recording', 'Songwriting'],
    'Twenty years on stage and in studios. I teach the songs you love and the theory behind them.',
    42, 35, [['Studio sessions', 'Played on 60+ released tracks.'], ['Beginner method', 'Short video course.']]),
]

const DEMO: User = {
  id: DEMO_USER_ID,
  name: 'Alex Demo',
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
  headline: 'Front-end developer exploring the market',
  bio: 'This is the demo account. Edit anything here: your changes are saved in your browser only.',
  location: 'Everywhere',
  category: 'development',
  skills: ['React', 'TypeScript', 'Web development'],
  hue: 76,
  joined: ago(30),
  hired: 3,
  portfolio: [{ id: 'demo-p0', title: 'Portfolio site', description: 'A fast personal site built with Vite.' }],
}

let sid = 0
const svc = (
  userN: number | string,
  title: string,
  description: string,
  category: string,
  price: number,
  deliveryDays: number,
  wants = '',
): Service => ({
  id: `s${++sid}`,
  userId: typeof userN === 'number' ? `u${userN}` : userN,
  title,
  description,
  category,
  price,
  deliveryDays,
  exchangeOpen: wants !== '',
  exchangeWants: wants,
  createdAt: ago(60 - sid),
})

function buildServices(): Service[] {
  sid = 0
  return [
    svc(1, 'Full-stack web app MVP', 'From idea to a deployed, tested MVP with auth and a database.', 'development', 480, 14, 'Graphic design, Branding'),
    svc(1, 'Code review and architecture audit', 'Honest review of your codebase with a prioritised fix list.', 'development', 90, 3),
    svc(2, 'Brand identity package', 'Logo, colours, typography and a one-page guideline.', 'design', 350, 10, 'Web development'),
    svc(2, 'Logo design with 3 concepts', 'Three directions, two revision rounds, all source files.', 'design', 120, 5),
    svc(3, 'Portrait session (1 hour)', 'Relaxed outdoor session with 15 retouched photos.', 'photography', 150, 5, 'A website for my portfolio'),
    svc(3, 'Photo retouching (10 images)', 'Natural, clean retouching with colour correction.', 'photography', 60, 2),
    svc(4, 'Original track for your project', 'A custom 2-3 minute track with stems and loops.', 'music', 250, 10),
    svc(4, 'Mixing and mastering (per song)', 'Radio-ready mix with two revisions.', 'music', 80, 4, 'Illustration'),
    svc(5, 'SEO audit and 90-day plan', 'Technical and content audit with a step-by-step roadmap.', 'marketing', 200, 7, 'Web development'),
    svc(5, 'Social media content calendar', 'A month of post ideas, captions and a posting schedule.', 'marketing', 110, 5),
    svc(6, '1:1 math tutoring (5 sessions)', 'School and university level, tailored to your goals.', 'education', 100, 7, 'Language lessons'),
    svc(6, 'Python for data analysis course', 'Live course with exercises on real datasets.', 'education', 180, 21),
    svc(7, 'Investor-ready pitch deck', 'Story, structure and slides that raise questions in the right places.', 'business', 300, 7, 'Brand design'),
    svc(7, 'Financial model for your startup', 'Three-year model with scenarios and unit economics.', 'business', 260, 10),
    svc(8, 'Personalised 8-week training plan', 'Plan built around your schedule and equipment.', 'fitness', 95, 3, 'Meal planning'),
    svc(8, 'Online mobility coaching (4 sessions)', 'Fix stiffness and move without pain.', 'fitness', 70, 14),
    svc(9, 'Room restyling consultation', 'A video call and a shopping-free restyling plan.', 'lifestyle', 85, 3, 'Photography'),
    svc(9, 'Whole-home decluttering plan', 'Room-by-room plan and weekly checklists.', 'lifestyle', 140, 7),
    svc(10, 'CAD modelling of your part', 'Production-ready 3D model with drawings.', 'engineering', 130, 5, 'Product photography'),
    svc(10, '3D printed prototype (small)', 'Printed in PLA or PETG and shipped worldwide.', 'engineering', 75, 6),
    svc(11, 'Mobile app UI kit', 'Complete UI kit with components and 15 key screens.', 'design', 420, 14, 'Front-end development'),
    svc(11, 'UX audit with actionable fixes', 'Heuristic review and a prioritised list of improvements.', 'design', 190, 6),
    svc(12, 'React Native app prototype', 'Clickable, installable prototype for iOS and Android.', 'development', 520, 18),
    svc(12, 'App Store release help', 'Screenshots, metadata, review prep and submission.', 'development', 110, 4, 'UI design'),
    svc(13, 'Japanese conversation lessons (4)', 'Relaxed online lessons focused on speaking.', 'education', 60, 14, 'Graphic design'),
    svc(13, 'Document translation JP/EN', 'Accurate translation up to 1,500 words.', 'education', 40, 2),
    svc(14, 'Guitar lessons: first month', 'Four lessons with a personal practice plan.', 'music', 80, 30, 'Video editing'),
    svc(14, 'Session guitar for your recording', 'Acoustic or electric parts recorded to your track.', 'music', 140, 5),
    svc(DEMO_USER_ID, 'Landing page in React', 'A fast, responsive one-page site, deployed on Netlify.', 'development', 240, 7, 'Graphic design'),
  ]
}

const REVIEW_TEXTS: Record<number, string[]> = {
  5: [
    'Exceeded my expectations. Fast, clear and a pleasure to work with.',
    'Exactly what I needed, delivered ahead of schedule. Highly recommended.',
    'Professional, thoughtful and kind. I would hire again without hesitation.',
    'Great communication and outstanding quality from start to finish.',
  ],
  4: [
    'Very good work and good communication. Small delay but worth the wait.',
    'Solid result, a couple of tweaks needed, handled quickly.',
  ],
}

function buildReviews(): Review[] {
  const ratings: number[][] = [
    [5, 5, 4, 5], [5, 4, 5], [5, 5, 5, 4], [4, 5, 5], [5, 5, 4, 4, 5], [5, 5, 5, 5, 4],
    [4, 5, 4], [5, 4, 5], [5, 5], [4, 4, 5], [5, 5, 5], [4, 5, 5, 4], [5, 5, 5, 5], [4, 5, 4, 5],
  ]
  const out: Review[] = []
  ratings.forEach((rs, i) => {
    const sellerN = i + 1
    rs.forEach((rating, j) => {
      let authorN = ((sellerN + j * 3) % 14) + 1
      if (authorN === sellerN) authorN = (authorN % 14) + 1 // never review yourself
      const pool = REVIEW_TEXTS[rating]
      out.push({
        id: `r-${sellerN}-${j}`,
        sellerId: `u${sellerN}`,
        authorId: `u${authorN}`,
        rating,
        text: pool[(sellerN + j) % pool.length],
        createdAt: ago(5 + sellerN * 3 + j * 11),
      })
    })
  })
  return out
}

export function buildSeed(): DB {
  const services = buildServices()
  const demoLanding = services.find((s) => s.userId === DEMO_USER_ID)!
  const uiKit = services.find((s) => s.title === 'Mobile app UI kit')!
  const translation = services.find((s) => s.title === 'Document translation JP/EN')!

  const orders: Order[] = [
    {
      id: 'o-demo-1', serviceId: demoLanding.id, serviceTitle: demoLanding.title,
      buyerId: 'u2', sellerId: DEMO_USER_ID, type: 'exchange', status: 'new', price: 0,
      note: 'Hi Alex! I need a landing page for my studio and can design your brand in return.',
      offeredSkill: 'Graphic design', createdAt: ago(0, 3), updatedAt: ago(0, 3),
    },
    {
      id: 'o-demo-2', serviceId: uiKit.id, serviceTitle: uiKit.title,
      buyerId: DEMO_USER_ID, sellerId: 'u11', type: 'paid', status: 'in_progress', price: uiKit.price,
      note: 'Looking for a clean kit for a habit-tracking app.', offeredSkill: '',
      createdAt: ago(6), updatedAt: ago(2),
    },
    {
      id: 'o-demo-3', serviceId: translation.id, serviceTitle: translation.title,
      buyerId: DEMO_USER_ID, sellerId: 'u13', type: 'paid', status: 'completed', price: translation.price,
      note: 'Please translate the attached product page.', offeredSkill: '',
      createdAt: ago(14), updatedAt: ago(9),
    },
  ]

  return {
    version: DB_VERSION,
    sessionUserId: null,
    users: [...SEED_USERS, DEMO],
    services,
    orders,
    messages: [
      { id: 'm1', fromId: 'u2', toId: DEMO_USER_ID, text: 'Hi Alex, I just sent you a skill exchange request. Happy to share my portfolio!', createdAt: ago(0, 3), read: false },
      { id: 'm2', fromId: 'u11', toId: DEMO_USER_ID, text: 'Thanks for the order! I will share the first draft of the UI kit on Friday.', createdAt: ago(2), read: false },
      { id: 'm3', fromId: DEMO_USER_ID, toId: 'u11', text: 'Great, looking forward to it.', createdAt: ago(1, 20), read: true },
    ],
    reviews: buildReviews(),
    notifications: [
      { id: 'n1', userId: DEMO_USER_ID, text: 'Lena Fischer proposed a skill exchange for "Landing page in React".', link: '/dashboard/orders', read: false, createdAt: ago(0, 3) },
      { id: 'n2', userId: DEMO_USER_ID, text: 'Elena Petrova started work on "Mobile app UI kit".', link: '/dashboard/orders', read: false, createdAt: ago(2) },
      { id: 'n3', userId: DEMO_USER_ID, text: 'Aiko Sato completed "Document translation JP/EN". Leave a review!', link: '/dashboard/orders', read: false, createdAt: ago(9) },
    ],
    activity: [
      { id: 'a1', userId: DEMO_USER_ID, text: 'Ordered "Document translation JP/EN"', createdAt: ago(14) },
      { id: 'a2', userId: DEMO_USER_ID, text: 'Ordered "Mobile app UI kit"', createdAt: ago(6) },
      { id: 'a3', userId: DEMO_USER_ID, text: 'Created service "Landing page in React"', createdAt: ago(20) },
      { id: 'a4', userId: DEMO_USER_ID, text: 'Joined Human Market', createdAt: ago(30) },
    ],
    favorites: { [DEMO_USER_ID]: ['u2', 'u6'] },
  }
}
