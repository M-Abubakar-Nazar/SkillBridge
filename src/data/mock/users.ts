import type { User } from '@/types';

export const mockUsers: User[] = [
  {
    id: 'user-alex',
    displayName: 'Alex Morgan',
    email: 'alex.morgan@example.edu',
    bio: 'Design student who enjoys turning early ideas into clear, useful interfaces.',
    university: 'Northstar University',
    major: 'Interaction Design',
    yearOfStudy: 3,
    skillsToTeach: ['skill-figma', 'skill-prototyping'],
    skillsToLearn: ['skill-photography', 'skill-public-speaking'],
  },
  {
    id: 'user-maya',
    displayName: 'Maya Chen',
    email: 'maya.chen@example.edu',
    bio: 'Photographer and visual storyteller; always happy to share a few practical tips.',
    university: 'Northstar University',
    major: 'Media Studies',
    yearOfStudy: 2,
    skillsToTeach: ['skill-photography', 'skill-lightroom'],
    skillsToLearn: ['skill-figma', 'skill-public-speaking'],
  },
  {
    id: 'user-jordan',
    displayName: 'Jordan Lee',
    email: 'jordan.lee@example.edu',
    bio: 'Computer science student learning to make software easier for people to use.',
    university: 'Riverside College',
    major: 'Computer Science',
    yearOfStudy: 4,
    skillsToTeach: ['skill-javascript', 'skill-web-accessibility'],
    skillsToLearn: ['skill-prototyping'],
  },
];
