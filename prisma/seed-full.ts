/**
 * Full Database Seeding Script
 *
 * Creates comprehensive realistic data simulating 2-3 years of platform usage.
 * Covers all tables with Indian names and realistic business scenarios.
 *
 * Usage: npx ts-node prisma/seed-full.ts
 */

import { PrismaClient, UserRole, TeamMemberRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomElement<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ============================================================================
// INDIAN NAMES DATA
// ============================================================================

const indianFirstNames = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan',
  'Krishna', 'Ishaan', 'Shaurya', 'Atharva', 'Advik', 'Pranav', 'Advaith',
  'Aarush', 'Kabir', 'Ritvik', 'Anirudh', 'Dhruv', 'Arnav', 'Rudra', 'Vedant',
  'Ananya', 'Aanya', 'Aadhya', 'Diya', 'Saanvi', 'Myra', 'Ira', 'Anika',
  'Sara', 'Navya', 'Anvi', 'Ishita', 'Kiara', 'Prisha', 'Kavya', 'Riya',
  'Nisha', 'Meera', 'Pooja', 'Deepika', 'Sneha', 'Anita', 'Sunita', 'Rekha',
  'Rahul', 'Amit', 'Suresh', 'Ramesh', 'Ganesh', 'Mahesh', 'Rajesh', 'Naresh',
  'Karthik', 'Venkat', 'Srinivas', 'Harish', 'Sunil', 'Anil', 'Sanjay', 'Vijay',
  'Ravi', 'Prasad', 'Mohan', 'Gopal', 'Shyam', 'Balaji', 'Murali', 'Satish',
];

const indianLastNames = [
  'Sharma', 'Verma', 'Gupta', 'Singh', 'Kumar', 'Patel', 'Reddy', 'Rao',
  'Nair', 'Menon', 'Pillai', 'Iyer', 'Iyengar', 'Murthy', 'Shetty', 'Hegde',
  'Desai', 'Joshi', 'Kulkarni', 'Deshpande', 'Patil', 'Jadhav', 'Pawar', 'Shinde',
  'Agarwal', 'Bansal', 'Goel', 'Jain', 'Mittal', 'Rastogi', 'Saxena', 'Srivastava',
  'Bhatt', 'Pandey', 'Dubey', 'Tiwari', 'Mishra', 'Tripathi', 'Shukla', 'Dwivedi',
  'Naidu', 'Choudhury', 'Chatterjee', 'Banerjee', 'Mukherjee', 'Das', 'Ghosh', 'Sen',
];

function generateIndianName(): { firstName: string; lastName: string } {
  return {
    firstName: randomElement(indianFirstNames),
    lastName: randomElement(indianLastNames),
  };
}

// ============================================================================
// MAIN SEED FUNCTION
// ============================================================================

async function main() {
  console.log('🌱 Starting FULL database seeding...');
  console.log('This will create comprehensive data simulating 2-3 years of usage.\n');

  // ============================================================================
  // USERS
  // ============================================================================
  console.log('👥 Creating users...');

  const password = await hashPassword('password123');

  // Executive Users (as specified)
  const ceo = await prisma.user.upsert({
    where: { email: 'ceo@ecanarys.com' },
    update: { firstName: 'Sheshadri', lastName: 'Y S' },
    create: {
      email: 'ceo@ecanarys.com',
      password,
      firstName: 'Sheshadri',
      lastName: 'Y S',
      role: UserRole.CEO,
      isActive: true,
      lastLogin: randomDate(new Date('2024-01-01'), new Date()),
    },
  });

  const neeraj = await prisma.user.upsert({
    where: { email: 'neeraj.v@ecanarys.com' },
    update: { firstName: 'Neeraj', lastName: 'V', role: UserRole.LEAD },
    create: {
      email: 'neeraj.v@ecanarys.com',
      password,
      firstName: 'Neeraj',
      lastName: 'V',
      role: UserRole.LEAD,
      isActive: true,
      lastLogin: randomDate(new Date('2024-01-01'), new Date()),
    },
  });

  const coo = await prisma.user.upsert({
    where: { email: 'coo@ecanarys.com' },
    update: { firstName: 'Lakshmi', lastName: 'Narayana' },
    create: {
      email: 'coo@ecanarys.com',
      password,
      firstName: 'Lakshmi',
      lastName: 'Narayana',
      role: UserRole.COO,
      isActive: true,
      lastLogin: randomDate(new Date('2024-01-01'), new Date()),
    },
  });

  const cio = await prisma.user.upsert({
    where: { email: 'cio@ecanarys.com' },
    update: { firstName: 'Raghu', lastName: 'Pavan' },
    create: {
      email: 'cio@ecanarys.com',
      password,
      firstName: 'Raghu',
      lastName: 'Pavan',
      role: UserRole.CIO,
      isActive: true,
      lastLogin: randomDate(new Date('2024-01-01'), new Date()),
    },
  });

  const cto = await prisma.user.upsert({
    where: { email: 'cto@ecanarys.com' },
    update: { firstName: 'Mahesha', lastName: 'Pandit' },
    create: {
      email: 'cto@ecanarys.com',
      password,
      firstName: 'Mahesha',
      lastName: 'Pandit',
      role: UserRole.CTO,
      isActive: true,
      lastLogin: randomDate(new Date('2024-01-01'), new Date()),
    },
  });

  // Team Leads
  const teamLeadNames = [
    { firstName: 'Arun', lastName: 'Kumar', email: 'arun.kumar@ecanarys.com' },
    { firstName: 'Kavitha', lastName: 'Reddy', email: 'kavitha.reddy@ecanarys.com' },
    { firstName: 'Suresh', lastName: 'Nair', email: 'suresh.nair@ecanarys.com' },
    { firstName: 'Deepa', lastName: 'Sharma', email: 'deepa.sharma@ecanarys.com' },
    { firstName: 'Rajesh', lastName: 'Iyer', email: 'rajesh.iyer@ecanarys.com' },
    { firstName: 'Anitha', lastName: 'Murthy', email: 'anitha.murthy@ecanarys.com' },
  ];

  const teamLeads = [];
  for (const lead of teamLeadNames) {
    const user = await prisma.user.upsert({
      where: { email: lead.email },
      update: {},
      create: {
        email: lead.email,
        password,
        firstName: lead.firstName,
        lastName: lead.lastName,
        role: UserRole.TEAM_LEAD,
        isActive: true,
        lastLogin: randomDate(new Date('2024-01-01'), new Date()),
      },
    });
    teamLeads.push(user);
  }

  // Regular Members - name derived from email for consistency
  const memberData = [
    { firstName: 'Priya', lastName: 'Sharma', email: 'priya.sharma@ecanarys.com' },
    { firstName: 'Rahul', lastName: 'Verma', email: 'rahul.verma@ecanarys.com' },
    { firstName: 'Sneha', lastName: 'Patel', email: 'sneha.patel@ecanarys.com' },
    { firstName: 'Amit', lastName: 'Gupta', email: 'amit.gupta@ecanarys.com' },
    { firstName: 'Pooja', lastName: 'Singh', email: 'pooja.singh@ecanarys.com' },
    { firstName: 'Vikram', lastName: 'Reddy', email: 'vikram.reddy@ecanarys.com' },
    { firstName: 'Meera', lastName: 'Nair', email: 'meera.nair@ecanarys.com' },
    { firstName: 'Karthik', lastName: 'Rao', email: 'karthik.rao@ecanarys.com' },
    { firstName: 'Divya', lastName: 'Iyer', email: 'divya.iyer@ecanarys.com' },
    { firstName: 'Sanjay', lastName: 'Murthy', email: 'sanjay.murthy@ecanarys.com' },
    { firstName: 'Riya', lastName: 'Shetty', email: 'riya.shetty@ecanarys.com' },
    { firstName: 'Venkat', lastName: 'Hegde', email: 'venkat.hegde@ecanarys.com' },
    { firstName: 'Ananya', lastName: 'Desai', email: 'ananya.desai@ecanarys.com' },
    { firstName: 'Harish', lastName: 'Joshi', email: 'harish.joshi@ecanarys.com' },
    { firstName: 'Kavya', lastName: 'Kulkarni', email: 'kavya.kulkarni@ecanarys.com' },
    { firstName: 'Mohan', lastName: 'Patil', email: 'mohan.patil@ecanarys.com' },
    { firstName: 'Ishita', lastName: 'Jadhav', email: 'ishita.jadhav@ecanarys.com' },
    { firstName: 'Balaji', lastName: 'Pawar', email: 'balaji.pawar@ecanarys.com' },
    { firstName: 'Navya', lastName: 'Shinde', email: 'navya.shinde@ecanarys.com' },
    { firstName: 'Satish', lastName: 'Agarwal', email: 'satish.agarwal@ecanarys.com' },
    { firstName: 'Kiara', lastName: 'Bansal', email: 'kiara.bansal@ecanarys.com' },
    { firstName: 'Ganesh', lastName: 'Goel', email: 'ganesh.goel@ecanarys.com' },
    { firstName: 'Sara', lastName: 'Jain', email: 'sara.jain@ecanarys.com' },
    { firstName: 'Prasad', lastName: 'Mittal', email: 'prasad.mittal@ecanarys.com' },
    { firstName: 'Nisha', lastName: 'Rastogi', email: 'nisha.rastogi@ecanarys.com' },
    { firstName: 'Gopal', lastName: 'Saxena', email: 'gopal.saxena@ecanarys.com' },
    { firstName: 'Anvi', lastName: 'Bhatt', email: 'anvi.bhatt@ecanarys.com' },
    { firstName: 'Shyam', lastName: 'Pandey', email: 'shyam.pandey@ecanarys.com' },
    { firstName: 'Diya', lastName: 'Dubey', email: 'diya.dubey@ecanarys.com' },
    { firstName: 'Murali', lastName: 'Tiwari', email: 'murali.tiwari@ecanarys.com' },
  ];

  const members = [];
  for (const member of memberData) {
    const user = await prisma.user.upsert({
      where: { email: member.email },
      update: {},
      create: {
        email: member.email,
        password,
        firstName: member.firstName,
        lastName: member.lastName,
        role: UserRole.MEMBER,
        isActive: Math.random() > 0.1, // 90% active
        lastLogin: randomDate(new Date('2023-06-01'), new Date()),
      },
    });
    members.push(user);
  }

  // Viewers - name derived from email for consistency
  const viewerData = [
    { firstName: 'Viewer', lastName: 'One', email: 'viewer1@ecanarys.com' },
    { firstName: 'Viewer', lastName: 'Two', email: 'viewer2@ecanarys.com' },
    { firstName: 'Viewer', lastName: 'Three', email: 'viewer3@ecanarys.com' },
    { firstName: 'Stakeholder', lastName: 'User', email: 'stakeholder@ecanarys.com' },
    { firstName: 'Investor', lastName: 'User', email: 'investor@ecanarys.com' },
  ];

  const viewers = [];
  for (const viewer of viewerData) {
    const user = await prisma.user.upsert({
      where: { email: viewer.email },
      update: {},
      create: {
        email: viewer.email,
        password,
        firstName: viewer.firstName,
        lastName: viewer.lastName,
        role: UserRole.VIEWER,
        isActive: true,
        lastLogin: randomDate(new Date('2024-01-01'), new Date()),
      },
    });
    viewers.push(user);
  }

  const allUsers = [ceo, neeraj, coo, cio, cto, ...teamLeads, ...members, ...viewers];
  console.log(` Created ${allUsers.length} users`);

  // ============================================================================
  // VISIONS
  // ============================================================================
  console.log('\n🎯 Creating visions...');

  const visionsData = [
    {
      title: 'Digital Transformation 2025',
      description: 'Comprehensive digital transformation initiative to modernize all business processes, implement cloud-first strategy, and enhance customer experience through technology.',
      startYear: 2023,
      endYear: 2025,
      status: 'ACTIVE' as const,
      progress: 65,
    },
    {
      title: 'Customer Experience Excellence',
      description: 'Build world-class customer experience across all touchpoints, implementing AI-powered support, personalized journeys, and seamless omnichannel engagement.',
      startYear: 2024,
      endYear: 2026,
      status: 'ACTIVE' as const,
      progress: 35,
    },
    {
      title: 'Operational Excellence Program',
      description: 'Streamline operations, reduce costs by 30%, implement lean methodologies, and achieve operational excellence across all departments.',
      startYear: 2023,
      endYear: 2024,
      status: 'COMPLETED' as const,
      progress: 100,
    },
    {
      title: 'AI & Automation Initiative',
      description: 'Leverage artificial intelligence and automation to enhance productivity, enable data-driven decisions, and create intelligent business processes.',
      startYear: 2024,
      endYear: 2027,
      status: 'ACTIVE' as const,
      progress: 20,
    },
    {
      title: 'Sustainability & Green IT',
      description: 'Achieve carbon neutrality in IT operations, implement sustainable practices, and align technology initiatives with environmental goals.',
      startYear: 2024,
      endYear: 2028,
      status: 'DRAFT' as const,
      progress: 5,
    },
    {
      title: 'Talent Development Program',
      description: 'Build future-ready workforce through continuous learning, skill development, and career growth opportunities for all employees.',
      startYear: 2023,
      endYear: 2025,
      status: 'ACTIVE' as const,
      progress: 55,
    },
  ];

  const visions = [];
  for (const visionData of visionsData) {
    const vision = await prisma.vision.create({
      data: {
        ...visionData,
        createdById: randomElement([ceo.id, coo.id, cio.id, cto.id]),
        createdAt: randomDate(new Date('2023-01-01'), new Date('2024-01-01')),
      },
    });
    visions.push(vision);
  }
  console.log(` Created ${visions.length} visions`);

  // ============================================================================
  // VISION ITEMS
  // ============================================================================
  console.log('\n📋 Creating vision items...');

  const visionItemsData: Record<string, string[]> = {
    'Digital Transformation 2025': [
      'Cloud Migration Strategy',
      'Legacy System Modernization',
      'Data Platform Implementation',
      'DevOps & CI/CD Pipeline',
      'API-First Architecture',
      'Mobile-First Applications',
    ],
    'Customer Experience Excellence': [
      'Customer Journey Mapping',
      'AI-Powered Support System',
      'Personalization Engine',
      'Omnichannel Integration',
      'Customer Feedback Platform',
    ],
    'Operational Excellence Program': [
      'Process Optimization',
      'Cost Reduction Initiatives',
      'Quality Management System',
      'Lean Implementation',
    ],
    'AI & Automation Initiative': [
      'AI Center of Excellence',
      'RPA Implementation',
      'Predictive Analytics Platform',
      'Intelligent Document Processing',
      'Chatbot & Virtual Assistants',
    ],
    'Sustainability & Green IT': [
      'Carbon Footprint Assessment',
      'Green Data Center',
      'E-Waste Management',
      'Sustainable Procurement',
    ],
    'Talent Development Program': [
      'Learning Management System',
      'Technical Training Programs',
      'Leadership Development',
      'Career Pathing Framework',
    ],
  };

  const allVisionItems = [];
  for (const vision of visions) {
    const items = visionItemsData[vision.title] || [];
    for (let i = 0; i < items.length; i++) {
      const item = await prisma.visionItem.create({
        data: {
          visionId: vision.id,
          title: items[i],
          description: `Detailed implementation plan for ${items[i]} as part of ${vision.title}`,
          order: i + 1,
          progress: randomInt(0, 100),
        },
      });
      allVisionItems.push(item);
    }
  }
  console.log(` Created ${allVisionItems.length} vision items`);

  // ============================================================================
  // MILESTONES
  // ============================================================================
  console.log('\n🏆 Creating milestones...');

  const allMilestones = [];
  for (const vision of visions) {
    const yearSpan = vision.endYear - vision.startYear;
    for (let y = 0; y <= yearSpan; y++) {
      const year = vision.startYear + y;
      const isCompleted = year < 2024 || (year === 2024 && vision.status === 'COMPLETED');
      const isInProgress = year === 2024 && vision.status === 'ACTIVE';

      const milestone = await prisma.milestone.create({
        data: {
          visionId: vision.id,
          year,
          label: `Y${y + 1}`,
          title: `${vision.title} - Year ${y + 1} Objectives`,
          description: `Key objectives and deliverables for year ${year}`,
          targetDate: new Date(`${year}-12-31`),
          status: isCompleted ? 'COMPLETED' : isInProgress ? 'IN_PROGRESS' : 'NOT_STARTED',
          progress: isCompleted ? 100 : isInProgress ? randomInt(30, 70) : 0,
          order: y + 1,
        },
      });
      allMilestones.push(milestone);
    }
  }
  console.log(` Created ${allMilestones.length} milestones`);

  // ============================================================================
  // TEAMS
  // ============================================================================
  console.log('\n👥 Creating teams...');

  const teamsData = [
    { name: 'Engineering', color: '#3B82F6', description: 'Software development and engineering team' },
    { name: 'Product', color: '#8B5CF6', description: 'Product management and strategy team' },
    { name: 'DevOps', color: '#10B981', description: 'DevOps and infrastructure team' },
    { name: 'Data Science', color: '#F59E0B', description: 'Data science and analytics team' },
    { name: 'Quality Assurance', color: '#EF4444', description: 'QA and testing team' },
    { name: 'UX Design', color: '#EC4899', description: 'User experience and design team' },
    { name: 'Security', color: '#6366F1', description: 'Cybersecurity and compliance team' },
    { name: 'Support', color: '#14B8A6', description: 'Customer support and success team' },
  ];

  const teams = [];
  for (let i = 0; i < teamsData.length; i++) {
    const team = await prisma.team.create({
      data: {
        ...teamsData[i],
        visionId: visions[i % visions.length].id,
      },
    });
    teams.push(team);
  }

  // Create sub-teams for Engineering
  const engineeringTeam = teams.find(t => t.name === 'Engineering');
  const subTeamsData = [
    { name: 'Frontend Team', color: '#06B6D4', description: 'React/Vue frontend development' },
    { name: 'Backend Team', color: '#0EA5E9', description: 'Node.js/Java backend development' },
    { name: 'Mobile Team', color: '#8B5CF6', description: 'iOS and Android development' },
  ];

  for (const subTeamData of subTeamsData) {
    const subTeam = await prisma.team.create({
      data: {
        ...subTeamData,
        parentId: engineeringTeam?.id,
        visionId: visions[0].id,
      },
    });
    teams.push(subTeam);
  }

  console.log(` Created ${teams.length} teams`);

  // ============================================================================
  // TEAM MEMBERS
  // ============================================================================
  console.log('\n👤 Assigning team members...');

  let memberAssignments = 0;
  for (let i = 0; i < teams.length; i++) {
    const team = teams[i];
    const lead = teamLeads[i % teamLeads.length];

    // Assign team lead
    await prisma.teamMember.create({
      data: {
        teamId: team.id,
        userId: lead.id,
        role: TeamMemberRole.LEAD,
      },
    });
    memberAssignments++;

    // Assign 3-5 members to each team
    const memberCount = randomInt(3, 5);
    const teamMembers = members.slice(i * 3, i * 3 + memberCount);
    for (const member of teamMembers) {
      try {
        await prisma.teamMember.create({
          data: {
            teamId: team.id,
            userId: member.id,
            role: Math.random() > 0.7 ? TeamMemberRole.CONTRIBUTOR : TeamMemberRole.MEMBER,
          },
        });
        memberAssignments++;
      } catch (e) {
        // Skip duplicate assignments
      }
    }
  }
  console.log(` Created ${memberAssignments} team member assignments`);

  // ============================================================================
  // ACTIVITIES
  // ============================================================================
  console.log('\n📝 Creating activities...');

  const activityTitles = [
    'Setup development environment', 'Create project documentation', 'Design system architecture',
    'Implement user authentication', 'Build REST API endpoints', 'Create database schema',
    'Develop frontend components', 'Write unit tests', 'Perform code review',
    'Deploy to staging environment', 'Conduct security audit', 'Optimize performance',
    'Integrate third-party APIs', 'Create admin dashboard', 'Implement logging system',
    'Setup monitoring alerts', 'Configure CI/CD pipeline', 'Migrate legacy data',
    'Create user onboarding flow', 'Implement search functionality', 'Build reporting module',
    'Setup backup procedures', 'Document API specifications', 'Create training materials',
    'Perform load testing', 'Fix critical bugs', 'Enhance mobile responsiveness',
    'Implement caching layer', 'Setup error tracking', 'Create data validation',
  ];

  const statuses = ['NOT_STARTED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'] as const;
  const priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;

  const activities = [];
  for (const vision of visions) {
    const visionMilestones = allMilestones.filter(m => m.visionId === vision.id);
    const visionItems = allVisionItems.filter(vi => vi.visionId === vision.id);

    // Create 15-25 activities per vision
    const activityCount = randomInt(15, 25);
    for (let i = 0; i < activityCount; i++) {
      const milestone = randomElement(visionMilestones);
      const visionItem = visionItems.length > 0 ? randomElement(visionItems) : null;
      const team = randomElement(teams);
      const assignee = randomElement([...members, ...teamLeads]);

      const status = randomElement(statuses);
      const startDate = randomDate(new Date('2023-01-01'), new Date('2024-06-01'));
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + randomInt(7, 90));

      const activity = await prisma.activity.create({
        data: {
          visionId: vision.id,
          milestoneId: milestone?.id,
          visionItemId: visionItem?.id,
          teamId: team.id,
          assignedToId: assignee.id,
          title: randomElement(activityTitles) + ` - ${vision.title.slice(0, 20)}`,
          description: `Detailed task description for ${vision.title}. This activity is essential for achieving our strategic objectives.`,
          status,
          priority: randomElement(priorities),
          progress: status === 'COMPLETED' ? 100 : status === 'CANCELLED' ? 0 : randomInt(0, 90),
          startDate,
          endDate: status === 'COMPLETED' || status === 'CANCELLED' ? endDate : null,
          estimatedHours: randomInt(4, 80),
          actualHours: status === 'COMPLETED' ? randomInt(4, 100) : null,
          createdAt: startDate,
          updatedAt: randomDate(startDate, new Date()),
        },
      });
      activities.push(activity);
    }
  }
  console.log(` Created ${activities.length} activities`);

  // ============================================================================
  // REVIEWS
  // ============================================================================
  console.log('\n📊 Creating reviews...');

  const reviewPeriods = [
    'January 2023', 'February 2023', 'March 2023', 'Q1 2023',
    'April 2023', 'May 2023', 'June 2023', 'Q2 2023',
    'July 2023', 'August 2023', 'September 2023', 'Q3 2023',
    'October 2023', 'November 2023', 'December 2023', 'Q4 2023',
    'January 2024', 'February 2024', 'March 2024', 'Q1 2024',
    'April 2024', 'May 2024', 'June 2024', 'Q2 2024',
    'July 2024', 'August 2024', 'September 2024', 'Q3 2024',
    'October 2024', 'November 2024', 'December 2024',
  ];

  const reviewStatuses = ['DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED'] as const;

  const reviews = [];
  for (const vision of visions) {
    const visionMilestones = allMilestones.filter(m => m.visionId === vision.id);

    // Create monthly reviews
    for (let i = 0; i < randomInt(8, 15); i++) {
      const period = reviewPeriods[i % reviewPeriods.length];
      const milestone = visionMilestones.length > 0 ? randomElement(visionMilestones) : null;
      const team = randomElement(teams);

      const review = await prisma.review.create({
        data: {
          visionId: vision.id,
          milestoneId: milestone?.id,
          teamId: team.id,
          title: `${period} Review - ${vision.title}`,
          reviewDate: new Date(period.includes('Q') ? `${period.slice(-4)}-${(reviewPeriods.indexOf(period) % 12) + 1}-15` : `${period} 15, 2024`),
          period,
          summary: `Monthly progress review for ${vision.title}. Key achievements and challenges discussed.`,
          status: randomElement(reviewStatuses),
          accomplishments: `- Completed ${randomInt(3, 8)} activities\n- Achieved ${randomInt(60, 95)}% of monthly targets\n- Resolved ${randomInt(2, 5)} blockers`,
          versionControl: `v${randomInt(1, 5)}.${randomInt(0, 9)}`,
        },
      });
      reviews.push(review);

      // Add review features
      const featureCount = randomInt(3, 6);
      for (let f = 0; f < featureCount; f++) {
        await prisma.reviewFeature.create({
          data: {
            reviewId: review.id,
            title: `Feature ${f + 1}: ${randomElement(['API Integration', 'UI Enhancement', 'Performance Fix', 'Security Update', 'New Module', 'Bug Fix'])}`,
            description: 'Detailed feature description with implementation notes.',
            status: randomElement(['PLANNED', 'IN_DEVELOPMENT', 'COMPLETED', 'DEFERRED']),
            order: f + 1,
          },
        });
      }
    }
  }
  console.log(` Created ${reviews.length} reviews`);

  // ============================================================================
  // CHALLENGES
  // ============================================================================
  console.log('\n⚠️ Creating challenges...');

  const challengeTitles = [
    'Resource allocation constraints', 'Technical debt accumulation', 'Integration complexity',
    'Timeline pressure', 'Budget limitations', 'Skill gap in team', 'Vendor dependency',
    'Legacy system constraints', 'Data quality issues', 'Performance bottlenecks',
    'Security vulnerabilities', 'Compliance requirements', 'Communication gaps',
    'Scope creep', 'Third-party API limitations', 'Infrastructure scalability',
  ];

  const challengeStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'DEFERRED'] as const;
  const severities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;

  const challenges = [];
  for (const vision of visions) {
    const challengeCount = randomInt(5, 12);
    for (let i = 0; i < challengeCount; i++) {
      const status = randomElement(challengeStatuses);
      const identifiedDate = randomDate(new Date('2023-01-01'), new Date('2024-10-01'));

      const challenge = await prisma.challenge.create({
        data: {
          visionId: vision.id,
          reviewId: reviews.length > 0 ? randomElement(reviews.filter(r => r.visionId === vision.id))?.id : null,
          title: randomElement(challengeTitles),
          description: 'Detailed challenge description with context and background information.',
          severity: randomElement(severities),
          status,
          impact: 'This challenge impacts project timeline and resource allocation significantly.',
          mitigation: 'Proposed mitigation strategy includes additional resources and process improvements.',
          identifiedDate,
          resolvedDate: status === 'RESOLVED' || status === 'CLOSED' ? randomDate(identifiedDate, new Date()) : null,
        },
      });
      challenges.push(challenge);
    }
  }
  console.log(` Created ${challenges.length} challenges`);

  // ============================================================================
  // RISKS
  // ============================================================================
  console.log('\n🎲 Creating risks...');

  const riskTitles = [
    'Technology obsolescence risk', 'Key personnel departure', 'Budget overrun',
    'Regulatory changes', 'Market competition', 'Data breach potential',
    'Vendor lock-in', 'Integration failure', 'Performance degradation',
    'Scope expansion', 'Quality compromise', 'Timeline delay',
  ];

  const riskCategories = ['TECHNICAL', 'OPERATIONAL', 'FINANCIAL', 'STRATEGIC', 'COMPLIANCE', 'EXTERNAL'] as const;
  const riskProbabilities = ['VERY_LOW', 'LOW', 'MEDIUM', 'HIGH', 'VERY_HIGH'] as const;
  const riskStatuses = ['IDENTIFIED', 'ASSESSED', 'MITIGATED', 'MONITORING', 'CLOSED', 'OCCURRED'] as const;

  const risks = [];
  for (const vision of visions) {
    const riskCount = randomInt(4, 10);
    for (let i = 0; i < riskCount; i++) {
      const risk = await prisma.risk.create({
        data: {
          visionId: vision.id,
          title: randomElement(riskTitles),
          description: 'Comprehensive risk description with potential impact analysis.',
          category: randomElement(riskCategories),
          severity: randomElement(severities),
          probability: randomElement(riskProbabilities),
          impact: 'Potential impact on project success and organizational goals.',
          mitigation: 'Risk mitigation strategy and preventive measures.',
          contingency: 'Contingency plan if risk materializes.',
          status: randomElement(riskStatuses),
          ownerId: randomElement([...teamLeads, cto, cio]).id,
          identifiedDate: randomDate(new Date('2023-01-01'), new Date('2024-10-01')),
          reviewDate: randomDate(new Date('2024-01-01'), new Date('2024-12-31')),
        },
      });
      risks.push(risk);
    }
  }
  console.log(` Created ${risks.length} risks`);

  // ============================================================================
  // FISHBONE DIAGRAMS
  // ============================================================================
  console.log('\n🐟 Creating fishbone diagrams...');

  const fishboneProblems = [
    'Delayed project delivery',
    'Customer satisfaction decline',
    'High employee turnover',
    'Quality issues in production',
    'Budget overruns',
  ];

  const fishboneCategories = [
    { name: 'Man', color: '#3B82F6' },
    { name: 'Machine', color: '#10B981' },
    { name: 'Method', color: '#F59E0B' },
    { name: 'Material', color: '#EF4444' },
    { name: 'Measurement', color: '#8B5CF6' },
    { name: 'Mother Nature', color: '#EC4899' },
  ];

  const fishboneDiagrams = [];
  for (let i = 0; i < 5; i++) {
    const review = reviews[i % reviews.length];

    const diagram = await prisma.fishboneDiagram.create({
      data: {
        reviewId: review?.id,
        title: `Root Cause Analysis - ${fishboneProblems[i]}`,
        problem: fishboneProblems[i],
      },
    });
    fishboneDiagrams.push(diagram);

    // Create categories and items
    for (let c = 0; c < fishboneCategories.length; c++) {
      const category = await prisma.fishboneCategory.create({
        data: {
          fishboneDiagramId: diagram.id,
          name: fishboneCategories[c].name,
          color: fishboneCategories[c].color,
          order: c + 1,
        },
      });

      // Add 2-4 items per category
      const itemCount = randomInt(2, 4);
      for (let item = 0; item < itemCount; item++) {
        await prisma.fishboneItem.create({
          data: {
            categoryId: category.id,
            cause: `Root cause ${item + 1} related to ${fishboneCategories[c].name}`,
            subCause: Math.random() > 0.5 ? `Sub-cause detail for further analysis` : null,
            order: item + 1,
          },
        });
      }
    }
  }
  console.log(` Created ${fishboneDiagrams.length} fishbone diagrams`);

  // ============================================================================
  // COMMENTS
  // ============================================================================
  console.log('\n💬 Creating comments...');

  const commentTexts = [
    'Great progress on this task!',
    'We need to discuss this in the next standup.',
    'Blocked by external dependency. @team please review.',
    'Updated the implementation based on feedback.',
    'This is a critical issue that needs immediate attention.',
    'Good work! Ready for code review.',
    'Need clarification on the requirements.',
    'Testing completed successfully.',
    'Documentation updated.',
    'Merged to main branch.',
  ];

  let commentCount = 0;
  // Comments on activities
  for (const activity of activities.slice(0, 50)) {
    const numComments = randomInt(1, 4);
    for (let i = 0; i < numComments; i++) {
      await prisma.comment.create({
        data: {
          content: randomElement(commentTexts),
          userId: randomElement(allUsers).id,
          activityId: activity.id,
          createdAt: randomDate(new Date('2023-06-01'), new Date()),
        },
      });
      commentCount++;
    }
  }

  // Comments on challenges
  for (const challenge of challenges.slice(0, 20)) {
    const numComments = randomInt(1, 3);
    for (let i = 0; i < numComments; i++) {
      await prisma.comment.create({
        data: {
          content: randomElement(commentTexts),
          userId: randomElement(allUsers).id,
          challengeId: challenge.id,
          createdAt: randomDate(new Date('2023-06-01'), new Date()),
        },
      });
      commentCount++;
    }
  }

  // Comments on risks
  for (const risk of risks.slice(0, 15)) {
    const numComments = randomInt(1, 2);
    for (let i = 0; i < numComments; i++) {
      await prisma.comment.create({
        data: {
          content: randomElement(commentTexts),
          userId: randomElement(allUsers).id,
          riskId: risk.id,
          createdAt: randomDate(new Date('2023-06-01'), new Date()),
        },
      });
      commentCount++;
    }
  }
  console.log(` Created ${commentCount} comments`);

  // ============================================================================
  // NOTIFICATIONS
  // ============================================================================
  console.log('\n🔔 Creating notifications...');

  const notificationTypes = ['MENTION', 'ASSIGNMENT', 'COMMENT', 'REVIEW_DUE', 'MILESTONE_ACHIEVED', 'RISK_ALERT', 'CHALLENGE_UPDATE', 'ACTIVITY_COMPLETED', 'SYSTEM'] as const;

  let notificationCount = 0;
  for (const user of allUsers.slice(0, 30)) {
    const numNotifications = randomInt(5, 15);
    for (let i = 0; i < numNotifications; i++) {
      const type = randomElement(notificationTypes);
      const isRead = Math.random() > 0.4;
      const createdAt = randomDate(new Date('2024-01-01'), new Date());

      await prisma.notification.create({
        data: {
          userId: user.id,
          type,
          title: `${type.replace('_', ' ')} Notification`,
          message: `You have a new ${type.toLowerCase().replace('_', ' ')} notification.`,
          actionUrl: '/dashboard',
          isRead,
          readAt: isRead ? randomDate(createdAt, new Date()) : null,
          createdAt,
        },
      });
      notificationCount++;
    }
  }
  console.log(` Created ${notificationCount} notifications`);

  // ============================================================================
  // METRICS
  // ============================================================================
  console.log('\n📈 Creating metrics...');

  const metricCategories = ['PROGRESS', 'PERFORMANCE', 'QUALITY', 'EFFICIENCY', 'TEAM_VELOCITY'] as const;
  const periods = [
    '2023-01', '2023-02', '2023-03', '2023-04', '2023-05', '2023-06',
    '2023-07', '2023-08', '2023-09', '2023-10', '2023-11', '2023-12',
    '2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06',
    '2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12',
  ];

  let metricCount = 0;
  for (const vision of visions) {
    for (const period of periods) {
      for (const category of metricCategories) {
        await prisma.metric.create({
          data: {
            visionId: vision.id,
            name: `${category} Metric`,
            description: `Monthly ${category.toLowerCase()} tracking`,
            category,
            value: randomInt(50, 100),
            unit: '%',
            target: 90,
            period,
            recordedAt: new Date(`${period}-15`),
          },
        });
        metricCount++;
      }
    }
  }
  console.log(` Created ${metricCount} metrics`);

  // ============================================================================
  // AUDIT LOGS
  // ============================================================================
  console.log('\n📜 Creating audit logs...');

  const auditActions = ['CREATE', 'UPDATE', 'DELETE', 'VIEW', 'LOGIN', 'LOGOUT'] as const;
  const entityTypes = ['Vision', 'Activity', 'Team', 'Review', 'Challenge', 'Risk', 'User'];

  let auditCount = 0;
  for (let i = 0; i < 500; i++) {
    const user = randomElement(allUsers);
    const action = randomElement(auditActions);

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action,
        entityType: randomElement(entityTypes),
        entityId: `entity-${randomInt(1, 1000)}`,
        changes: action === 'UPDATE' ? { before: { status: 'OLD' }, after: { status: 'NEW' } } : undefined,
        createdAt: randomDate(new Date('2023-01-01'), new Date()),
      },
    });
    auditCount++;
  }
  console.log(` Created ${auditCount} audit logs`);

  // ============================================================================
  // SUMMARY
  // ============================================================================
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 SEEDING COMPLETE - SUMMARY');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Users:          ${allUsers.length}`);
  console.log(`Visions:        ${visions.length}`);
  console.log(`Vision Items:   ${allVisionItems.length}`);
  console.log(`Milestones:     ${allMilestones.length}`);
  console.log(`Teams:          ${teams.length}`);
  console.log(`Activities:     ${activities.length}`);
  console.log(`Reviews:        ${reviews.length}`);
  console.log(`Challenges:     ${challenges.length}`);
  console.log(`Risks:          ${risks.length}`);
  console.log(`Fishbones:      ${fishboneDiagrams.length}`);
  console.log(`Comments:       ${commentCount}`);
  console.log(`Notifications:  ${notificationCount}`);
  console.log(`Metrics:        ${metricCount}`);
  console.log(`Audit Logs:     ${auditCount}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n Default password for all users: password123');
  console.log(' Executive logins: ceo@ecanarys.com, coo@ecanarys.com, cio@ecanarys.com, cto@ecanarys.com');
  console.log('\n✨ Full database seeding completed successfully!\n');
}

/**
 * Execute seed function
 */
main()
  .catch((error) => {
    console.error(' Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
