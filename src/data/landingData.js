export const HERO_METRICS = [
  { label: 'Active Students', value: '12,480', delta: '+8.4%', accent: 'violet' },
  { label: 'Verified Clubs', value: '148', delta: '24 events/wk', accent: 'cyan' },
  { label: 'Response Time', value: '1.8m', delta: 'Campus Desk', accent: 'pink' },
]

export const WEEKLY_ENGAGEMENT_DATA = [
  { day: 'Mon', events: 420, discussions: 290 },
  { day: 'Tue', events: 540, discussions: 360 },
  { day: 'Wed', events: 680, discussions: 470 },
  { day: 'Thu', events: 610, discussions: 520 },
  { day: 'Fri', events: 840, discussions: 630 },
  { day: 'Sat', events: 720, discussions: 490 },
  { day: 'Sun', events: 495, discussions: 380 },
]

export const CAMPUS_MODULES = [
  {
    id: 'events',
    tag: 'Live Feed',
    accent: 'violet',
    title: 'Event Radar & Instant RSVPs',
    description:
      'Discover hackathons, department seminars, and cultural nights in one curated feed with conflict-free calendar sync.',
    meta: '38 events this week',
  },
  {
    id: 'clubs',
    tag: 'Communities',
    accent: 'cyan',
    title: 'Student Organizations & Channels',
    description:
      'Manage club rosters, member roles, and project threads without juggling scattered chat apps.',
    meta: '148 active societies',
  },
  {
    id: 'alerts',
    tag: 'Verified',
    accent: 'violet',
    title: 'Academic & Campus Notices',
    description:
      'Receive department circulars, exam room changes, and deadline reminders tagged cleanly by cohort.',
    meta: 'Zero missed deadlines',
  },
  {
    id: 'analytics',
    tag: 'Insights',
    accent: 'cyan',
    title: 'Engagement & Attendance Telemetry',
    description:
      'Track event turnout, club participation trends, and resource utilization with calm, readable dashboards.',
    meta: 'Real-time reporting',
  },
  {
    id: 'mentorship',
    tag: 'Peer Network',
    accent: 'pink',
    title: 'Study Pods & Senior Mentors',
    description:
      'Connect with course peers and upper-year mentors by major, lab track, or shared electives.',
    meta: '310+ study pods',
  },
  {
    id: 'desk',
    tag: 'Support',
    accent: 'cyan',
    title: 'Unified Campus Helpdesk',
    description:
      'Submit IT, hostel, or registrar requests and follow transparent status updates from submission to resolution.',
    meta: '96.4% SLA resolution',
  },
]

export const UPCOMING_CAMPUS_EVENTS = [
  {
    id: 'ev-1',
    title: 'Distributed Systems Colloquium',
    org: 'ACM Student Chapter',
    time: 'Today · 17:30',
    venue: 'Turing Hall B2',
    capacity: '112 / 140',
    accent: 'violet',
  },
  {
    id: 'ev-2',
    title: 'Midnight Aurora UI/UX Jam',
    org: 'Design Guild',
    time: 'Thu · 19:00',
    venue: 'Innovation Studio',
    capacity: '64 / 80',
    accent: 'cyan',
  },
  {
    id: 'ev-3',
    title: 'Robotics Lab Open Demo',
    org: 'Mechatronics Lab',
    time: 'Sat · 14:00',
    venue: 'Engineering Block C',
    capacity: '48 / 60',
    accent: 'pink',
  },
]

export const WORKFLOW_PILLARS = [
  {
    step: '01',
    title: 'Single Identity, Every Campus Tool',
    description:
      'Students sign in once to access club portals, course boards, and event passes with role-aware permissions.',
  },
  {
    step: '02',
    title: 'Signal Over Noise',
    description:
      'Notices and event alerts are scoped to your department, clubs, and courses instead of flooding everyone.',
  },
  {
    step: '03',
    title: 'Built for Student Leaders & Admins',
    description:
      'Dedicated student and admin workspaces keep operations fast, auditable, and effortless to navigate.',
  },
]
