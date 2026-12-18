// server/prisma/seed.ts
import bcrypt from "bcryptjs";
import { prisma } from "../src/db.js";

const DEMO_PASSWORD = "DemoPass123!";

async function seed(): Promise<void>{
	console.log("🌱 Seeding Issue-flow relational Database");

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

	//1. Seed default Admin and Member users
    const adminUser = await prisma.user.upsert({
    	where: { email: "admin@issueflow.dev" },
    	update: { name: "Platform Admin", role: "ADMIN", passwordHash },
    	create: {
    		email: "admin@issueflow.dev",
    		passwordHash,
    		name: "Platform Admin",
    		role: "ADMIN"    		
    	}
    });

    const memberUser = await prisma.user.upsert({
    	where: { email: "member@issueflow.dev"},
    	update: { name: "Platform Member", role: "MEMBER", passwordHash },
    	create: {
    		email: "member@issueflow.dev",
    		passwordHash,
    		name: "Platform Member",
    		role: "MEMBER"    		
    	}
    });

    //2. Seed sample Project
    const coreProject = await prisma.project.upsert({
    	where: { key: "CORE"},
    	update: {
    		name: "Core Incident Platform",
    		description: "Primary engineering incident and issue tracking workspace."
    	},
    	create: {
			name: "Core Incident Platform",
    		description: "Primary engineering incident and issue tracking workspace.",
    		key: "CORE"
       	}
    });

    //3. Seed sample issues linked to Project. Reporter and Assignee Id
    const seedIssues = [
    	{
    		id: "seed-issue-101",
    		title: "Database connection pool exhaustion under load",
    		description: "Audit pooled connections during burst traffic on /api/issues.",
    		priority: "HIGH" as const,
    		status: "IN_PROGRESS" as const,
    	    projectId: coreProject.id,
    	    reporterId: adminUser.id,
    	    assigneeId: memberUser.id
    	},
    	{
    		id: "seed-issue-102",
    		title: "Add role-based guards to project creation endpoints",
    		description: "Restrict workspace creation to ADMIN role holders.",
    		priority: "MEDIUM" as const,
    		status: "BACKLOG" as const,
    	    projectId: coreProject.id,
    	    reporterId: adminUser.id,
    	    assigneeId: null
    	},
    	{
    		id: "seed-issue-103",
    		title: "Investigate webhook consumer retry delay",
    		description: "Inspect queue backoff behavior on downstream 502 responses.",
    		priority: "URGENT" as const,
    		status: "IN_REVIEW" as const,
    	    projectId: coreProject.id,
    	    reporterId: memberUser.id,
    	    assigneeId: memberUser.id
    	}
    ]
    for (const item of seedIssues) {
    	await prisma.issue.upsert({
    		where: {id: item.id},
    		update: {
    			title: item.title,
    			description: item.description,
    			priority: item.priority,
    			status: item.status,
    	    	projectId: item.projectId,
    	    	reporterId: item.reporterId,
    	    	assigneeId: item.assigneeId
    		},
    		create: item
    	});
    }

    console.log("✅ Seed Complete...", {
    	adminEmail: adminUser.email,
    	memberEmail: memberUser.email,
    	projectKey: coreProject.key,
    	issuesCount: seedIssues.length
    });
}

seed()
    .catch((err) => {
    	console.error("❌ Seed Failed: ", err);
    	process.exitcode = 1;
    })
    .finally (async() => {
    	await prisma.$disconnect();
    });