// server/src/playground.ts

type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
type Status = 'BACKLOG' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';

interface Issue {
  id: string;
  title: string;
  description?: string; // Optional property (undefined allowed)
  priority: Priority;
  status: Status;
  createdAt: Date;
}

// Mock dataset adhering strictly to our Issue interface contract
const sampleIssues: Issue[] = [
  {
    id: 'ISSUE-101',
    title: 'Database connection pool exhaustion under load',
    description: 'Prisma connections leak during high concurrent traffic spikes.',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    createdAt: new Date(),
  },
  {
    id: 'ISSUE-102',
    title: 'Fix Tailwind CSS breakpoints on mobile Safari',
    description: 'Navigation collapses prematurely at 768px viewports.',
    priority: 'LOW',
    status: 'BACKLOG',
    createdAt: new Date(),
  },
];

function printIssueSummary(issues: Issue[]): void {
  console.log('🚀 [Issue-Flow]: Workspace Initialized Successfully!');
  console.log('--- Engineering Incident & Issue Tracker Summary ---');
  
  issues.forEach((issue) => {
    console.log(`[${issue.id}] (${issue.priority}) ${issue.title}`);
    console.log(`   ↳ Status: ${issue.status} | Created: ${issue.createdAt.toISOString()}`);
  });
}

// Execute function
printIssueSummary(sampleIssues);