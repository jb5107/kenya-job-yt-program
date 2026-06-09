import { db, usersTable, companiesTable, jobsTable, profilesTable } from "@workspace/db";
import crypto from "crypto";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "kenyajobs_salt").digest("hex");
}

const companies = [
  { name: "Safaricom PLC", industry: "Technology", county: "Nairobi", description: "Kenya's largest telecommunications company, home of M-Pesa. We connect millions of Kenyans and power the digital economy.", websiteUrl: "https://safaricom.co.ke", employeeCount: "1000+", kraPin: "A000111222Z" },
  { name: "KCB Group", industry: "Finance", county: "Nairobi", description: "The largest bank in East Africa, serving customers in 7 countries with innovative banking solutions.", websiteUrl: "https://kcbgroup.com", employeeCount: "1000+", kraPin: "A000222333Z" },
  { name: "Equity Bank Kenya", industry: "Finance", county: "Nairobi", description: "A leading financial services provider in Africa, committed to financial inclusion and customer empowerment.", websiteUrl: "https://equitybankgroup.com", employeeCount: "1000+", kraPin: "A000333444Z" },
  { name: "Kenya Power", industry: "Engineering", county: "Nairobi", description: "National electricity distribution company serving 9+ million customers across Kenya.", websiteUrl: "https://kplc.co.ke", employeeCount: "1000+", kraPin: "A000444555Z" },
  { name: "Nairobi Hospital", industry: "Healthcare", county: "Nairobi", description: "The premier private hospital in East Africa providing world-class healthcare services.", websiteUrl: "https://nairobihospital.org", employeeCount: "501-1000", kraPin: "A000555666Z" },
  { name: "Nation Media Group", industry: "Media", county: "Nairobi", description: "East Africa's leading media house, operating newspapers, TV, radio and digital platforms.", websiteUrl: "https://nationmedia.com", employeeCount: "501-1000", kraPin: "A000666777Z" },
  { name: "Kenya Airways", industry: "Hospitality", county: "Nairobi", description: "The Pride of Africa — Kenya's flag carrier airline connecting the continent to the world.", websiteUrl: "https://kenya-airways.com", employeeCount: "1000+", kraPin: "A000777888Z" },
  { name: "UN Kenya (UNON)", industry: "NGO", county: "Nairobi", description: "The United Nations Office at Nairobi, the UN headquarters in Africa driving sustainable development.", websiteUrl: "https://unon.org", employeeCount: "501-1000", kraPin: "A000888999Z" },
  { name: "Kenya Revenue Authority", industry: "Government", county: "Nairobi", description: "The national revenue collection authority responsible for collecting government revenue and facilitating trade.", websiteUrl: "https://kra.go.ke", employeeCount: "1000+", kraPin: "A000999000Z" },
  { name: "Strathmore University", industry: "Education", county: "Nairobi", description: "A leading university in East Africa delivering excellent academic programmes and research.", websiteUrl: "https://strathmore.edu", employeeCount: "201-500", kraPin: "A001000111Z" },
  { name: "Twiga Foods", industry: "Agriculture", county: "Nairobi", description: "Africa's largest B2B food distribution platform, connecting farmers directly to vendors.", websiteUrl: "https://twiga.com", employeeCount: "201-500", kraPin: "A001111222Z" },
  { name: "Aga Khan Hospital Mombasa", industry: "Healthcare", county: "Mombasa", description: "A world-class health institution in Mombasa providing quality healthcare on the Kenyan coast.", websiteUrl: "https://agakhanhospitals.org", employeeCount: "201-500", kraPin: "A001222333Z" },
  { name: "USAID Kenya", industry: "NGO", county: "Nairobi", description: "The United States Agency for International Development driving development programs across Kenya.", websiteUrl: "https://usaid.gov", employeeCount: "201-500", kraPin: "A001333444Z" },
  { name: "Deloitte Kenya", industry: "Finance", county: "Nairobi", description: "One of the Big Four professional services firms, providing audit, consulting, tax and advisory services.", websiteUrl: "https://deloitte.com/ke", employeeCount: "201-500", kraPin: "A001444555Z" },
  { name: "WWF Kenya", industry: "NGO", county: "Nairobi", description: "World Wide Fund for Nature Kenya program focusing on conservation of biodiversity and natural resources.", websiteUrl: "https://wwfkenya.org", employeeCount: "51-200", kraPin: "A001555666Z" },
];

const jobSeed = [
  // Safaricom
  { companyIdx: 0, title: "Senior Software Engineer – M-Pesa", county: "Nairobi", category: "ict", jobType: "full-time", experienceLevel: "senior", salaryMin: 180000, salaryMax: 280000, description: "Join the team that built M-Pesa, the world's leading mobile money platform. You will design and build scalable microservices powering transactions for 30+ million customers.\n\nResponsibilities:\n• Design and develop high-performance APIs and backend systems\n• Lead technical reviews and mentor junior engineers\n• Collaborate with product teams to deliver features at scale\n• Drive adoption of best practices in testing, security and DevOps", requirements: "• BSc in Computer Science or related field\n• 5+ years backend development experience (Java, Kotlin, or Go)\n• Experience with microservices, Kubernetes, and cloud platforms\n• Strong problem-solving and communication skills", isFeatured: true },
  { companyIdx: 0, title: "Data Scientist – Analytics & AI", county: "Nairobi", category: "ict", jobType: "full-time", experienceLevel: "mid", salaryMin: 150000, salaryMax: 220000, description: "Work at the forefront of AI-driven insights for Kenya's largest tech company. You will build ML models that predict customer behaviour, detect fraud, and personalise services.", requirements: "• MSc/BSc in Data Science, Statistics or Mathematics\n• 3+ years experience in ML/AI (Python, TensorFlow, scikit-learn)\n• Experience with big data tools (Spark, Hadoop) is a plus\n• Strong statistical analysis and data visualisation skills" },
  { companyIdx: 0, title: "Network Security Engineer", county: "Nairobi", category: "ict", jobType: "full-time", experienceLevel: "senior", salaryMin: 160000, salaryMax: 240000, description: "Protect the infrastructure of Kenya's largest telecom network. You will lead security assessments, incident response, and implement security best practices across our data centres.", requirements: "• BSc in Computer Science or Cybersecurity\n• CISSP, CEH or CISM certification\n• 5+ years network security experience\n• Expertise in SIEM, IDS/IPS, firewalls and penetration testing" },
  // KCB
  { companyIdx: 1, title: "Relationship Manager – Corporate Banking", county: "Nairobi", category: "finance", jobType: "full-time", experienceLevel: "mid", salaryMin: 120000, salaryMax: 180000, description: "Manage and grow a portfolio of corporate clients, providing tailored financial solutions. You will be responsible for business development, account management and cross-selling products.", requirements: "• Bachelor's degree in Finance, Business or Economics\n• CPA(K) or ACCA qualification preferred\n• 4+ years experience in corporate or commercial banking\n• Strong relationship management and negotiation skills" },
  { companyIdx: 1, title: "Risk & Compliance Analyst", county: "Nairobi", category: "finance", jobType: "full-time", experienceLevel: "entry", salaryMin: 80000, salaryMax: 120000, description: "Support the risk management framework across KCB Group operations. You will conduct risk assessments, monitor compliance with CBK regulations, and prepare management reports.", requirements: "• BSc in Finance, Law or Economics\n• Knowledge of CBK/CMA regulations\n• 1-2 years experience in banking compliance or audit\n• Strong analytical and report writing skills" },
  // Equity Bank
  { companyIdx: 2, title: "Branch Manager – Kisumu", county: "Kisumu", category: "finance", jobType: "full-time", experienceLevel: "senior", salaryMin: 140000, salaryMax: 200000, description: "Lead the Kisumu branch to achieve business targets while delivering exceptional customer service. You will manage a team of 20+ staff, drive growth, and ensure regulatory compliance.", requirements: "• BSc in Business Administration or Finance\n• 6+ years banking experience with 2+ years in management\n• CPA(K) qualification is an advantage\n• Strong leadership and people management skills", isFeatured: true },
  { companyIdx: 2, title: "IT Support Specialist", county: "Nairobi", category: "ict", jobType: "full-time", experienceLevel: "entry", salaryMin: 60000, salaryMax: 90000, description: "Provide first and second-line IT support across Equity Bank branches. Resolve hardware, software and network issues, and maintain IT asset inventory.", requirements: "• Diploma or BSc in IT or Computer Science\n• ITIL Foundation certification preferred\n• 1-2 years helpdesk or IT support experience\n• Strong troubleshooting and customer service skills" },
  // Kenya Power
  { companyIdx: 3, title: "Electrical Engineer – Distribution Network", county: "Nakuru", category: "engineering", jobType: "full-time", experienceLevel: "mid", salaryMin: 110000, salaryMax: 160000, description: "Design and oversee maintenance of the distribution network in the Rift Valley region. You will manage power outage response, load management, and network expansion projects.", requirements: "• BSc in Electrical Engineering\n• Registered with Engineers Board of Kenya (EBK)\n• 3+ years experience in power distribution\n• Knowledge of HV/MV/LV systems and AutoCAD" },
  { companyIdx: 3, title: "HSE Officer – Field Operations", county: "Mombasa", category: "engineering", jobType: "full-time", experienceLevel: "mid", salaryMin: 80000, salaryMax: 120000, description: "Implement and monitor Health, Safety and Environment programmes for Kenya Power field operations in the coastal region. Conduct site inspections, training, and incident investigations.", requirements: "• BSc in Environmental Engineering or Occupational Health\n• NEBOSH or IOSH certification\n• 3+ years HSE experience in energy or utilities\n• Knowledge of OSHA regulations and ISO 45001" },
  // Nairobi Hospital
  { companyIdx: 4, title: "Consultant Physician – Internal Medicine", county: "Nairobi", category: "medical", jobType: "full-time", experienceLevel: "executive", salaryMin: 300000, salaryMax: 500000, description: "Join our distinguished team of specialists at Nairobi Hospital. You will manage a caseload of complex internal medicine patients, supervise residents, and contribute to clinical research.", requirements: "• MBChB and MMed in Internal Medicine\n• Registered with Kenya Medical Practitioners & Dentists Council\n• 5+ years post-MMed clinical experience\n• Fellowship in cardiology, gastroenterology or nephrology is a plus", isFeatured: true },
  { companyIdx: 4, title: "Registered Nurse – ICU", county: "Nairobi", category: "medical", jobType: "full-time", experienceLevel: "mid", salaryMin: 70000, salaryMax: 110000, description: "Provide specialised intensive care nursing to critically ill patients at Nairobi Hospital's state-of-the-art ICU. You will monitor patient vitals, administer medications, and collaborate with the multidisciplinary team.", requirements: "• BSc Nursing or Diploma in Nursing\n• Registered with NCK (Nursing Council of Kenya)\n• 3+ years ICU or critical care nursing experience\n• BLS and ACLS certification required" },
  // Nation Media
  { companyIdx: 5, title: "Digital Marketing Manager", county: "Nairobi", category: "sales", jobType: "full-time", experienceLevel: "senior", salaryMin: 140000, salaryMax: 200000, description: "Lead Nation Media Group's digital marketing strategy across all platforms. You will manage campaigns, grow our digital audience, and drive revenue through innovative digital products.", requirements: "• BSc in Marketing, Communications or Business\n• 5+ years digital marketing experience\n• Proficiency in Google Analytics, SEO/SEM, social media ads\n• Track record of growing digital audiences at scale" },
  { companyIdx: 5, title: "Investigative Journalist – Business & Finance", county: "Nairobi", category: "sales", jobType: "full-time", experienceLevel: "mid", salaryMin: 80000, salaryMax: 130000, description: "Join the nation's most respected newsroom to produce impactful investigative journalism on business, finance and economic affairs. Your stories will drive public discourse and accountability.", requirements: "• BSc in Journalism or Mass Communication\n• 4+ years journalism experience with proven investigative work\n• Deep understanding of Kenya's financial sector\n• Strong writing, research and source-building skills" },
  // Kenya Airways
  { companyIdx: 6, title: "Customer Experience Specialist", county: "Nairobi", category: "hospitality", jobType: "full-time", experienceLevel: "entry", salaryMin: 55000, salaryMax: 80000, description: "Deliver exceptional customer service to passengers at JKIA and across Kenya Airways touchpoints. Handle check-in, boarding, disruption management, and VIP services.", requirements: "• Diploma or BSc in Hospitality, Tourism or Business\n• Excellent communication skills in English and Kiswahili\n• 1-2 years customer service experience (aviation preferred)\n• Ability to work shifts including nights and weekends" },
  // UN Kenya
  { companyIdx: 7, title: "Programme Officer – Climate Change", county: "Nairobi", category: "ngo", jobType: "full-time", experienceLevel: "mid", salaryMin: 180000, salaryMax: 260000, description: "Support UNEP's climate change programme implementation in Africa. You will develop partnerships, coordinate field projects, and prepare reports for intergovernmental processes.", requirements: "• Masters in Environmental Science, International Relations or Climate Policy\n• 5+ years experience in UN system or INGO\n• Excellent knowledge of UNFCCC processes\n• Fluency in English and French is an advantage", isFeatured: true },
  { companyIdx: 7, title: "Human Resources Associate", county: "Nairobi", category: "hr", jobType: "contract", experienceLevel: "entry", salaryMin: 120000, salaryMax: 160000, description: "Support the Human Resources Management Section at UNON. Tasks include recruitment coordination, contract administration, HR data management, and staff onboarding.", requirements: "• BSc in Human Resources or Business Administration\n• Knowledge of IPSAS or UN HR rules is a plus\n• 2+ years HR generalist experience\n• Proficiency in SAP HR or Oracle HCM preferred" },
  // KRA
  { companyIdx: 8, title: "Senior Revenue Officer – Customs & Border Control", county: "Mombasa", category: "government", jobType: "full-time", experienceLevel: "mid", salaryMin: 95000, salaryMax: 140000, description: "Enforce customs regulations at the Port of Mombasa and border points. You will conduct cargo examinations, verify declarations, investigate smuggling and facilitate legitimate trade.", requirements: "• BSc in Customs Administration, Law or Business\n• 4+ years experience in customs or border control\n• Knowledge of EAC Customs Management Act\n• Valid security clearance required" },
  // Strathmore University
  { companyIdx: 9, title: "Lecturer – Information Technology", county: "Nairobi", category: "education", jobType: "full-time", experienceLevel: "mid", salaryMin: 100000, salaryMax: 150000, description: "Teach undergraduate and postgraduate IT courses at Strathmore's @iLabAfrica. Contribute to research, curriculum development, and industry partnerships.", requirements: "• Masters or PhD in Computer Science or IT\n• 3+ years industry or academic teaching experience\n• Research publications are an advantage\n• Passion for mentoring and educating the next generation of tech leaders" },
  // Twiga Foods
  { companyIdx: 10, title: "Agri-Business Development Manager", county: "Nairobi", category: "agriculture", jobType: "full-time", experienceLevel: "mid", salaryMin: 120000, salaryMax: 180000, description: "Drive Twiga's farmer partnership programmes in Western and Nyanza regions. You will recruit and onboard smallholder farmers, negotiate supply agreements, and ensure quality produce flows to our platform.", requirements: "• BSc in Agricultural Economics, Agribusiness or Business\n• 4+ years experience in agri-business, supply chain or rural development\n• Strong network with farmer cooperatives is an advantage\n• Willingness to travel extensively to farming regions", isFeatured: true },
  { companyIdx: 10, title: "Logistics & Route Optimisation Analyst", county: "Nairobi", category: "ict", jobType: "full-time", experienceLevel: "entry", salaryMin: 70000, salaryMax: 100000, description: "Use data and technology to optimise last-mile delivery routes for Twiga's fleet of 1,000+ vehicles across Kenya. Build models that reduce cost, time and fuel consumption.", requirements: "• BSc in Logistics, Operations Research or Computer Science\n• Proficiency in Python, SQL, and GIS tools\n• 1-2 years experience in logistics analytics preferred\n• Passion for using data to solve real supply chain problems" },
  // Aga Khan Hospital Mombasa
  { companyIdx: 11, title: "Pharmacist – Retail & In-patient Services", county: "Mombasa", category: "medical", jobType: "full-time", experienceLevel: "entry", salaryMin: 80000, salaryMax: 120000, description: "Dispense medications, counsel patients, and ensure drug safety at Aga Khan Hospital Mombasa. You will collaborate with clinical teams on pharmacotherapy reviews and contribute to quality improvement.", requirements: "• BPharm degree\n• Registered with the Pharmacy and Poisons Board of Kenya\n• 1-2 years hospital pharmacy experience preferred\n• Strong attention to detail and patient communication skills" },
  // USAID
  { companyIdx: 12, title: "Health Systems Strengthening Specialist", county: "Nairobi", category: "ngo", jobType: "contract", experienceLevel: "senior", salaryMin: 250000, salaryMax: 350000, description: "Lead USAID Kenya's health systems strengthening portfolio, supporting the government's Big Four Agenda for universal health coverage. Design, implement and evaluate interventions.", requirements: "• Masters in Public Health, Health Policy or related field\n• 7+ years experience in international development/global health\n• Experience working with MoH Kenya or county health systems\n• USAID experience strongly preferred" },
  // Deloitte
  { companyIdx: 13, title: "Audit Associate – Financial Services", county: "Nairobi", category: "finance", jobType: "full-time", experienceLevel: "entry", salaryMin: 70000, salaryMax: 100000, description: "Begin your professional career at one of the Big Four. You will participate in audit engagements for leading financial services clients, develop technical skills, and pursue your CPA qualification.", requirements: "• BSc in Finance, Accounting or Business\n• KASNEB (CPA Part I or II) enrolled or completed\n• Strong analytical and teamwork skills\n• Eagerness to learn in a fast-paced professional environment" },
  // WWF
  { companyIdx: 14, title: "Conservation Programme Officer – Marine", county: "Mombasa", category: "ngo", jobType: "full-time", experienceLevel: "mid", salaryMin: 100000, salaryMax: 150000, description: "Implement WWF Kenya's marine conservation programmes along the East African coast. Work with fishing communities, government agencies and tourism operators to protect critical marine ecosystems.", requirements: "• BSc in Marine Biology, Environmental Science or related field\n• 3+ years experience in marine/coastal conservation\n• Experience working with coastal communities and county governments\n• Scuba diving certification (PADI Divemaster or higher) preferred" },
];

async function seed() {
  console.log("🌱 Seeding KenyaJobs database...\n");

  // Create a shared employer user for all companies
  console.log("Creating demo employer accounts...");
  const employerUsers: number[] = [];

  for (let i = 0; i < companies.length; i++) {
    const company = companies[i];
    const email = `hr@${company.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.co.ke`;
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
    let userId: number;

    if (existing.length > 0) {
      userId = existing[0].id;
      console.log(`  ✓ Employer for ${company.name} already exists`);
    } else {
      const [user] = await db.insert(usersTable).values({
        email,
        passwordHash: hashPassword("demo123456"),
        fullName: `${company.name} HR Team`,
        role: "employer",
        status: "active",
      }).returning();
      userId = user.id;
      console.log(`  + Created employer: ${email}`);
    }
    employerUsers.push(userId);
  }

  // Create companies
  console.log("\nCreating company profiles...");
  const companyIds: number[] = [];

  for (let i = 0; i < companies.length; i++) {
    const c = companies[i];
    const existing = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, employerUsers[i]));
    let companyId: number;

    if (existing.length > 0) {
      companyId = existing[0].id;
      console.log(`  ✓ Company ${c.name} already exists`);
    } else {
      const [company] = await db.insert(companiesTable).values({
        name: c.name,
        ownerId: employerUsers[i],
        industry: c.industry,
        county: c.county,
        description: c.description,
        websiteUrl: c.websiteUrl,
        employeeCount: c.employeeCount,
        kraPin: c.kraPin,
        isVerified: true,
      }).returning();
      companyId = company.id;
      console.log(`  + Created company: ${c.name}`);
    }
    companyIds.push(companyId);
  }

  // Create jobs
  console.log("\nCreating job listings...");
  let created = 0;
  let skipped = 0;

  for (const job of jobSeed) {
    const companyId = companyIds[job.companyIdx];
    const existing = await db.select().from(jobsTable).where(and(eq(jobsTable.title, job.title), eq(jobsTable.companyId, companyId)));
    if (existing.length > 0) {
      skipped++;
      continue;
    }
    await db.insert(jobsTable).values({
      title: job.title,
      companyId,
      county: job.county,
      category: job.category,
      jobType: job.jobType as any,
      experienceLevel: job.experienceLevel as any,
      description: job.description,
      requirements: job.requirements,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      isFeatured: job.isFeatured || false,
      status: "published",
      applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    });
    created++;
    console.log(`  + ${job.title} @ ${companies[job.companyIdx].name}`);
  }

  // Create demo seeker
  const seekerEmail = "jobseeker@demo.co.ke";
  const existingSeeker = await db.select().from(usersTable).where(eq(usersTable.email, seekerEmail));
  if (existingSeeker.length === 0) {
    const [seeker] = await db.insert(usersTable).values({
      email: seekerEmail,
      passwordHash: hashPassword("demo123456"),
      fullName: "Demo Job Seeker",
      phone: "+254712345678",
      role: "seeker",
      status: "active",
    }).returning();
    await db.insert(profilesTable).values({
      userId: seeker.id,
      headline: "Software Engineer | 4 years experience",
      summary: "Passionate software engineer with experience in full-stack development. Seeking opportunities in Nairobi's tech ecosystem.",
      county: "Nairobi",
      location: "Westlands, Nairobi",
      skills: ["JavaScript", "TypeScript", "React", "Node.js", "Python", "SQL"],
      experienceYears: 4,
      educationLevel: "Bachelor's",
    });
    console.log("\n  + Created demo seeker: jobseeker@demo.co.ke / demo123456");
  }

  // Create demo admin
  const adminEmail = "admin@kenyajobs.co.ke";
  const existingAdmin = await db.select().from(usersTable).where(eq(usersTable.email, adminEmail));
  if (existingAdmin.length === 0) {
    await db.insert(usersTable).values({
      email: adminEmail,
      passwordHash: hashPassword("admin123456"),
      fullName: "KenyaJobs Admin",
      role: "admin",
      status: "active",
    });
    console.log("  + Created admin: admin@kenyajobs.co.ke / admin123456");
  }

  console.log(`\n✅ Seed complete! Created ${created} jobs (${skipped} skipped — already exist)`);
  console.log("\n📋 Demo Accounts:");
  console.log("  👤 Seeker:   jobseeker@demo.co.ke / demo123456");
  console.log("  🏢 Employer: hr@safaricomplc.co.ke / demo123456");
  console.log("  ⚙️  Admin:    admin@kenyajobs.co.ke / admin123456");
  process.exit(0);
}

import { eq, and } from "drizzle-orm";
seed().catch(err => { console.error(err); process.exit(1); });
