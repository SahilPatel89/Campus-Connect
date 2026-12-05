/**
 * Sample Campus Groups data for disconnected preview mode.
 * Mirrors the planned Supabase tables: groups, group_members, messages.
 */

export const CURRENT_STUDENT_USER = {
  id: 'stu-aarav',
  name: 'Aarav Sharma',
  initials: 'AS',
  department: 'B.Tech CSE · Year 3',
}

export const GROUP_CATEGORIES = [
  'All',
  'Study Pods',
  'Projects',
  'Clubs',
  'Research',
  'Campus Life',
]

export const GROUP_COVER_PRESETS = [
  {
    id: 'aurora-violet',
    label: 'Midnight Violet',
    gradient:
      'linear-gradient(135deg, rgba(139, 124, 246, 0.35) 0%, rgba(27, 36, 51, 0.95) 60%, rgba(16, 21, 34, 1) 100%)',
  },
  {
    id: 'aurora-cyan',
    label: 'Cyan Horizon',
    gradient:
      'linear-gradient(135deg, rgba(85, 184, 201, 0.32) 0%, rgba(20, 28, 43, 0.95) 60%, rgba(16, 21, 34, 1) 100%)',
  },
  {
    id: 'aurora-dusk',
    label: 'Dusk Spectrum',
    gradient:
      'linear-gradient(135deg, rgba(210, 139, 185, 0.28) 0%, rgba(139, 124, 246, 0.2) 48%, rgba(16, 21, 34, 1) 100%)',
  },
]

export const INITIAL_GROUPS = [
  {
    id: 'grp-systems-pod',
    name: 'CS301 Systems & OS Study Pod',
    description:
      'Collaborative exam prep, xv6 kernel lab debugging, and weekly whiteboard walkthroughs for CS301 students.',
    category: 'Study Pods',
    visibility: 'public',
    imageUrl: '',
    coverGradient: GROUP_COVER_PRESETS[0].gradient,
    popularScore: 96,
    recentActivityLabel: '4 mins ago',
    recentActivityOrder: 6,
    lastMessagePreview: 'Riya: Uploaded virtual memory paging trace notes for Lab 4.',
    unreadCount: 3,
    members: [
      {
        userId: 'stu-aarav',
        name: 'Aarav Sharma',
        initials: 'AS',
        department: 'B.Tech CSE · Year 3',
        role: 'admin',
        joinedAt: 'Oct 12, 2026',
      },
      {
        userId: 'stu-riya',
        name: 'Riya Kulkarni',
        initials: 'RK',
        department: 'B.Tech CSE · Year 3',
        role: 'member',
        joinedAt: 'Oct 14, 2026',
      },
      {
        userId: 'stu-kabir',
        name: 'Kabir Mehta',
        initials: 'KM',
        department: 'B.Tech CSE · Year 3',
        role: 'member',
        joinedAt: 'Oct 19, 2026',
      },
      {
        userId: 'stu-ananya',
        name: 'Ananya Rao',
        initials: 'AR',
        department: 'B.Tech AI · Year 3',
        role: 'member',
        joinedAt: 'Nov 02, 2026',
      },
    ],
  },
  {
    id: 'grp-aurora-design',
    name: 'Midnight Aurora UI/UX Builders',
    description:
      'Interface critique, Figma component architecture, and frontend prototyping sprints for campus web apps.',
    category: 'Projects',
    visibility: 'public',
    imageUrl: '',
    coverGradient: GROUP_COVER_PRESETS[1].gradient,
    popularScore: 89,
    recentActivityLabel: '22 mins ago',
    recentActivityOrder: 5,
    lastMessagePreview: 'Devansh: Sharing the slate card contrast tokens before Thursday jam.',
    unreadCount: 2,
    members: [
      {
        userId: 'stu-devansh',
        name: 'Devansh Patel',
        initials: 'DP',
        department: 'Design Guild · Year 4',
        role: 'admin',
        joinedAt: 'Sep 28, 2026',
      },
      {
        userId: 'stu-aarav',
        name: 'Aarav Sharma',
        initials: 'AS',
        department: 'B.Tech CSE · Year 3',
        role: 'member',
        joinedAt: 'Oct 05, 2026',
      },
      {
        userId: 'stu-meera',
        name: 'Meera Nair',
        initials: 'MN',
        department: 'Design · Year 2',
        role: 'member',
        joinedAt: 'Oct 21, 2026',
      },
    ],
  },
  {
    id: 'grp-ai-reading',
    name: 'LLM Systems & Inference Reading Group',
    description:
      'Bi-weekly paper deep dives on KV-cache quantization, speculative decoding, and evaluation harnesses.',
    category: 'Research',
    visibility: 'public',
    imageUrl: '',
    coverGradient: GROUP_COVER_PRESETS[2].gradient,
    popularScore: 92,
    recentActivityLabel: '1 hour ago',
    recentActivityOrder: 4,
    lastMessagePreview: 'Ananya: Next Wednesday paper PDF and slides link added.',
    unreadCount: 0,
    members: [
      {
        userId: 'stu-ananya',
        name: 'Ananya Rao',
        initials: 'AR',
        department: 'B.Tech AI · Year 3',
        role: 'admin',
        joinedAt: 'Sep 15, 2026',
      },
      {
        userId: 'stu-sana',
        name: 'Sana Siddiqui',
        initials: 'SS',
        department: 'ECE · Year 2',
        role: 'member',
        joinedAt: 'Oct 01, 2026',
      },
    ],
  },
  {
    id: 'grp-robotics-core',
    name: 'Autonomous Rover Firmware Team',
    description:
      'Private engineering coordination channel for ROS2 navigation stack, LiDAR calibration, and competition milestones.',
    category: 'Projects',
    visibility: 'private',
    imageUrl: '',
    coverGradient: GROUP_COVER_PRESETS[1].gradient,
    popularScore: 74,
    recentActivityLabel: '3 hours ago',
    recentActivityOrder: 3,
    lastMessagePreview: 'Arjun: Bench test telemetry for motor controller v3 looks clean.',
    unreadCount: 0,
    members: [
      {
        userId: 'stu-arjun',
        name: 'Arjun Verma',
        initials: 'AV',
        department: 'Mechanical · Year 3',
        role: 'admin',
        joinedAt: 'Sep 10, 2026',
      },
      {
        userId: 'stu-sana',
        name: 'Sana Siddiqui',
        initials: 'SS',
        department: 'ECE · Year 2',
        role: 'member',
        joinedAt: 'Sep 18, 2026',
      },
    ],
  },
  {
    id: 'grp-acm-chapter',
    name: 'ACM Competitive & Systems Guild',
    description:
      'Weekly ICPC problem-solving sessions, distributed systems colloquium prep, and mentorship pairings.',
    category: 'Clubs',
    visibility: 'public',
    imageUrl: '',
    coverGradient: GROUP_COVER_PRESETS[0].gradient,
    popularScore: 98,
    recentActivityLabel: 'Yesterday',
    recentActivityOrder: 2,
    lastMessagePreview: 'Kabir: Turing Hall B2 doors open at 17:15 for today’s colloquium.',
    unreadCount: 1,
    members: [
      {
        userId: 'stu-kabir',
        name: 'Kabir Mehta',
        initials: 'KM',
        department: 'B.Tech CSE · Year 3',
        role: 'admin',
        joinedAt: 'Aug 22, 2026',
      },
      {
        userId: 'stu-aarav',
        name: 'Aarav Sharma',
        initials: 'AS',
        department: 'B.Tech CSE · Year 3',
        role: 'member',
        joinedAt: 'Sep 01, 2026',
      },
      {
        userId: 'stu-riya',
        name: 'Riya Kulkarni',
        initials: 'RK',
        department: 'B.Tech CSE · Year 3',
        role: 'member',
        joinedAt: 'Sep 03, 2026',
      },
    ],
  },
  {
    id: 'grp-night-shuttle',
    name: 'Late Library & Night Shuttle Riders',
    description:
      'Coordinate group walks from Central Library Quiet Wing to Hostel Blocks and track late shuttle timings.',
    category: 'Campus Life',
    visibility: 'public',
    imageUrl: '',
    coverGradient: GROUP_COVER_PRESETS[2].gradient,
    popularScore: 81,
    recentActivityLabel: '2 days ago',
    recentActivityOrder: 1,
    lastMessagePreview: 'Meera: 23:30 shuttle departing from North Gate on schedule.',
    unreadCount: 0,
    members: [
      {
        userId: 'stu-meera',
        name: 'Meera Nair',
        initials: 'MN',
        department: 'Design · Year 2',
        role: 'admin',
        joinedAt: 'Nov 05, 2026',
      },
    ],
  },
]

export const INITIAL_GROUP_MESSAGES = {
  'grp-systems-pod': [
    {
      id: 'msg-1',
      groupId: 'grp-systems-pod',
      senderId: 'stu-kabir',
      senderName: 'Kabir Mehta',
      senderInitials: 'KM',
      content:
        'Anyone free at 18:00 in Library Wing 2 to trace the page-fault handler in Lab 4?',
      timestamp: '09:40',
      attachment: null,
    },
    {
      id: 'msg-2',
      groupId: 'grp-systems-pod',
      senderId: 'stu-aarav',
      senderName: 'Aarav Sharma',
      senderInitials: 'AS',
      content:
        'Yes! I’ll bring the QEMU gdbinit script so we can step through trapframe registers.',
      timestamp: '09:52',
      attachment: null,
    },
    {
      id: 'msg-3',
      groupId: 'grp-systems-pod',
      senderId: 'stu-riya',
      senderName: 'Riya Kulkarni',
      senderInitials: 'RK',
      content:
        'Uploaded virtual memory paging trace notes for Lab 4. Check section 3 for COW edge cases.',
      timestamp: '10:26',
      attachment: null,
    },
  ],
  'grp-aurora-design': [
    {
      id: 'msg-4',
      groupId: 'grp-aurora-design',
      senderId: 'stu-devansh',
      senderName: 'Devansh Patel',
      senderInitials: 'DP',
      content:
        'Sharing the slate card contrast tokens before Thursday jam. Keep border opacity subtle!',
      timestamp: '10:08',
      attachment: null,
    },
  ],
  'grp-ai-reading': [
    {
      id: 'msg-5',
      groupId: 'grp-ai-reading',
      senderId: 'stu-ananya',
      senderName: 'Ananya Rao',
      senderInitials: 'AR',
      content:
        'Next Wednesday paper PDF and slides link added to the syllabus doc.',
      timestamp: '09:15',
      attachment: null,
    },
  ],
  'grp-robotics-core': [
    {
      id: 'msg-6',
      groupId: 'grp-robotics-core',
      senderId: 'stu-arjun',
      senderName: 'Arjun Verma',
      senderInitials: 'AV',
      content:
        'Bench test telemetry for motor controller v3 looks clean under 4A load.',
      timestamp: '07:30',
      attachment: null,
    },
  ],
  'grp-acm-chapter': [
    {
      id: 'msg-7',
      groupId: 'grp-acm-chapter',
      senderId: 'stu-kabir',
      senderName: 'Kabir Mehta',
      senderInitials: 'KM',
      content:
        'Turing Hall B2 doors open at 17:15 for today’s Distributed Systems colloquium.',
      timestamp: 'Yesterday',
      attachment: null,
    },
  ],
  'grp-night-shuttle': [
    {
      id: 'msg-8',
      groupId: 'grp-night-shuttle',
      senderId: 'stu-meera',
      senderName: 'Meera Nair',
      senderInitials: 'MN',
      content: '23:30 shuttle departing from North Gate on schedule.',
      timestamp: '2 days ago',
      attachment: null,
    },
  ],
}
