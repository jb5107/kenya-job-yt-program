// KenyaJobs LocalStorage Datastore
// Simulates a backend database for fully client-side interactivity.

const CATEGORIES = [
  { id: 1, name: "ICT & Technology", slug: "ict", iconName: "Monitor" },
  { id: 2, name: "Finance & Banking", slug: "finance", iconName: "DollarSign" },
  { id: 3, name: "Engineering", slug: "engineering", iconName: "Settings" },
  { id: 4, name: "Healthcare & Medical", slug: "medical", iconName: "Heart" },
  { id: 5, name: "Government & Public Sector", slug: "government", iconName: "Building2" },
  { id: 6, name: "NGO & Non-Profit", slug: "ngo", iconName: "Globe" },
  { id: 7, name: "Sales & Marketing", slug: "sales", iconName: "TrendingUp" },
  { id: 8, name: "Education & Training", slug: "education", iconName: "BookOpen" },
  { id: 9, name: "Agriculture", slug: "agriculture", iconName: "Leaf" },
  { id: 10, name: "Hospitality & Tourism", slug: "hospitality", iconName: "Coffee" },
  { id: 11, name: "Legal & Compliance", slug: "legal", iconName: "Scale" },
  { id: 12, name: "Human Resources", slug: "hr", iconName: "Users" },
];

const COUNTIES = [
  "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Nyeri", "Meru", "Machakos", "Kisii", "Thika",
  "Baringo", "Bomet", "Bungoma", "Busia", "Elgeyo-Marakwet", "Embu", "Garissa", "Homa Bay", "Isiolo",
  "Kajiado", "Kakamega", "Kericho", "Kiambu", "Kilifi", "Kirinyaga", "Kitui", "Kwale", "Laikipia", 
  "Lamu", "Makueni", "Mandera", "Marsabit", "Migori", "Murang'a", "Nandi", "Narok", "Nyamira", 
  "Nyandarua", "Samburu", "Siaya", "Taita-Taveta", "Tana River", "Tharaka-Nithi", "Trans Nzoia", 
  "Turkana", "Uasin Gishu", "Vihiga", "Wajir", "West Pokot"
];

// Simple hash function for client-side password hashing
function hashPassword(password) {
  let hash = 0;
  const str = password + "kenyajobs_salt";
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash.toString(16);
}

// Initial Mock Data
const INITIAL_COMPANIES = [
  { id: 1, ownerId: 2, name: "Safaricom PLC", industry: "Technology", county: "Nairobi", description: "Kenya's largest telecommunications company, home of M-Pesa. We connect millions of Kenyans and power the digital economy.", websiteUrl: "https://safaricom.co.ke", employeeCount: "1000+", kraPin: "A000111222Z", isVerified: true },
  { id: 2, ownerId: 102, name: "KCB Group", industry: "Finance", county: "Nairobi", description: "The largest bank in East Africa, serving customers in 7 countries with innovative banking solutions.", websiteUrl: "https://kcbgroup.com", employeeCount: "1000+", kraPin: "A000222333Z", isVerified: true },
  { id: 3, ownerId: 103, name: "Equity Bank Kenya", industry: "Finance", county: "Nairobi", description: "A leading financial services provider in Africa, committed to financial inclusion and customer empowerment.", websiteUrl: "https://equitybankgroup.com", employeeCount: "1000+", kraPin: "A000333444Z", isVerified: true },
  { id: 4, ownerId: 104, name: "Kenya Power", industry: "Engineering", county: "Nairobi", description: "National electricity distribution company serving 9+ million customers across Kenya.", websiteUrl: "https://kplc.co.ke", employeeCount: "1000+", kraPin: "A000444555Z", isVerified: true },
  { id: 5, ownerId: 105, name: "Nairobi Hospital", industry: "Healthcare", county: "Nairobi", description: "The premier private hospital in East Africa providing world-class healthcare services.", websiteUrl: "https://nairobihospital.org", employeeCount: "501-1000", kraPin: "A000555666Z", isVerified: true },
  { id: 6, ownerId: 106, name: "Nation Media Group", industry: "Media", county: "Nairobi", description: "East Africa's leading media house, operating newspapers, TV, radio and digital platforms.", websiteUrl: "https://nationmedia.com", employeeCount: "501-1000", kraPin: "A000666777Z", isVerified: true },
  { id: 7, ownerId: 107, name: "Kenya Airways", industry: "Hospitality", county: "Nairobi", description: "The Pride of Africa — Kenya's flag carrier airline connecting the continent to the world.", websiteUrl: "https://kenya-airways.com", employeeCount: "1000+", kraPin: "A000777888Z", isVerified: true },
  { id: 8, ownerId: 108, name: "UN Kenya (UNON)", industry: "NGO", county: "Nairobi", description: "The United Nations Office at Nairobi, the UN headquarters in Africa driving sustainable development.", websiteUrl: "https://unon.org", employeeCount: "501-1000", kraPin: "A000888999Z", isVerified: true },
  { id: 9, ownerId: 109, name: "Kenya Revenue Authority", industry: "Government", county: "Nairobi", description: "The national revenue collection authority responsible for collecting government revenue and facilitating trade.", websiteUrl: "https://kra.go.ke", employeeCount: "1000+", kraPin: "A000999000Z", isVerified: true },
  { id: 10, ownerId: 110, name: "Strathmore University", industry: "Education", county: "Nairobi", description: "A leading university in East Africa delivering excellent academic programmes and research.", websiteUrl: "https://strathmore.edu", employeeCount: "201-500", kraPin: "A001000111Z", isVerified: true },
  { id: 11, ownerId: 111, name: "Twiga Foods", industry: "Agriculture", county: "Nairobi", description: "Africa's largest B2B food distribution platform, connecting farmers directly to vendors.", websiteUrl: "https://twiga.com", employeeCount: "201-500", kraPin: "A001111222Z", isVerified: true }
];

const INITIAL_JOBS = [
  { id: 1, companyId: 1, title: "Senior Software Engineer – M-Pesa", county: "Nairobi", category: "ict", jobType: "full-time", experienceLevel: "senior", salaryMin: 180000, salaryMax: 280000, description: "Join the team that built M-Pesa, the world's leading mobile money platform. You will design and build scalable microservices powering transactions for 30+ million customers.\n\nResponsibilities:\n• Design and develop high-performance APIs and backend systems\n• Lead technical reviews and mentor junior engineers\n• Collaborate with product teams to deliver features at scale\n• Drive adoption of best practices in testing, security and DevOps", requirements: "• BSc in Computer Science or related field\n• 5+ years backend development experience (Java, Kotlin, or Go)\n• Experience with microservices, Kubernetes, and cloud platforms\n• Strong problem-solving and communication skills", isFeatured: true, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-01" },
  { id: 2, companyId: 1, title: "Data Scientist – Analytics & AI", county: "Nairobi", category: "ict", jobType: "full-time", experienceLevel: "mid", salaryMin: 150000, salaryMax: 220000, description: "Work at the forefront of AI-driven insights for Kenya's largest tech company. You will build ML models that predict customer behaviour, detect fraud, and personalise services.", requirements: "• MSc/BSc in Data Science, Statistics or Mathematics\n• 3+ years experience in ML/AI (Python, TensorFlow, scikit-learn)\n• Experience with big data tools (Spark, Hadoop) is a plus\n• Strong statistical analysis and data visualisation skills", isFeatured: false, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-02" },
  { id: 3, companyId: 1, title: "Network Security Engineer", county: "Nairobi", category: "ict", jobType: "full-time", experienceLevel: "senior", salaryMin: 160000, salaryMax: 240000, description: "Protect the infrastructure of Kenya's largest telecom network. You will lead security assessments, incident response, and implement security best practices across our data centres.", requirements: "• BSc in Computer Science or Cybersecurity\n• CISSP, CEH or CISM certification\n• 5+ years network security experience\n• Expertise in SIEM, IDS/IPS, firewalls and penetration testing", isFeatured: false, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-03" },
  { id: 4, companyId: 2, title: "Relationship Manager – Corporate Banking", county: "Nairobi", category: "finance", jobType: "full-time", experienceLevel: "mid", salaryMin: 120000, salaryMax: 180000, description: "Manage and grow a portfolio of corporate clients, providing tailored financial solutions. You will be responsible for business development, account management and cross-selling products.", requirements: "• Bachelor's degree in Finance, Business or Economics\n• CPA(K) or ACCA qualification preferred\n• 4+ years experience in corporate or commercial banking\n• Strong relationship management and negotiation skills", isFeatured: false, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-04" },
  { id: 5, companyId: 2, title: "Risk & Compliance Analyst", county: "Nairobi", category: "finance", jobType: "full-time", experienceLevel: "entry", salaryMin: 80000, salaryMax: 120000, description: "Support the risk management framework across KCB Group operations. You will conduct risk assessments, monitor compliance with CBK regulations, and prepare management reports.", requirements: "• BSc in Finance, Law or Economics\n• Knowledge of CBK/CMA regulations\n• 1-2 years experience in banking compliance or audit\n• Strong analytical and report writing skills", isFeatured: false, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-05" },
  { id: 6, companyId: 3, title: "Branch Manager – Kisumu", county: "Kisumu", category: "finance", jobType: "full-time", experienceLevel: "senior", salaryMin: 140000, salaryMax: 200000, description: "Lead the Kisumu branch to achieve business targets while delivering exceptional customer service. You will manage a team of 20+ staff, drive growth, and ensure regulatory compliance.", requirements: "• BSc in Business Administration or Finance\n• 6+ years banking experience with 2+ years in management\n• CPA(K) qualification is an advantage\n• Strong leadership and people management skills", isFeatured: true, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-06" },
  { id: 7, companyId: 3, title: "IT Support Specialist", county: "Nairobi", category: "ict", jobType: "full-time", experienceLevel: "entry", salaryMin: 60000, salaryMax: 90000, description: "Provide first and second-line IT support across Equity Bank branches. Resolve hardware, software and network issues, and maintain IT asset inventory.", requirements: "• Diploma or BSc in IT or Computer Science\n• ITIL Foundation certification preferred\n• 1-2 years helpdesk or IT support experience\n• Strong troubleshooting and customer service skills", isFeatured: false, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-07" },
  { id: 8, companyId: 4, title: "Electrical Engineer – Distribution", county: "Nakuru", category: "engineering", jobType: "full-time", experienceLevel: "mid", salaryMin: 110000, salaryMax: 160000, description: "Design and oversee maintenance of the distribution network in the Rift Valley region. You will manage power outage response, load management, and network expansion projects.", requirements: "• BSc in Electrical Engineering\n• Registered with Engineers Board of Kenya (EBK)\n• 3+ years experience in power distribution\n• Knowledge of HV/MV/LV systems and AutoCAD", isFeatured: false, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-08" },
  { id: 9, companyId: 5, title: "Consultant Physician – Internal Medicine", county: "Nairobi", category: "medical", jobType: "full-time", experienceLevel: "executive", salaryMin: 300000, salaryMax: 500000, description: "Join our distinguished team of specialists at Nairobi Hospital. You will manage a caseload of complex internal medicine patients, supervise residents, and contribute to clinical research.", requirements: "• MBChB and MMed in Internal Medicine\n• Registered with Kenya Medical Practitioners & Dentists Council\n• 5+ years post-MMed clinical experience\n• Fellowship in cardiology, gastroenterology or nephrology is a plus", isFeatured: true, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-09" },
  { id: 10, companyId: 5, title: "Registered Nurse – ICU", county: "Nairobi", category: "medical", jobType: "full-time", experienceLevel: "mid", salaryMin: 70000, salaryMax: 110000, description: "Provide specialised intensive care nursing to critically ill patients at Nairobi Hospital's state-of-the-art ICU. You will monitor patient vitals, administer medications, and collaborate with the multidisciplinary team.", requirements: "• BSc Nursing or Diploma in Nursing\n• Registered with NCK (Nursing Council of Kenya)\n• 3+ years ICU or critical care nursing experience\n• BLS and ACLS certification required", isFeatured: false, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-10" },
  { id: 11, companyId: 6, title: "Digital Marketing Manager", county: "Nairobi", category: "sales", jobType: "full-time", experienceLevel: "senior", salaryMin: 140000, salaryMax: 200000, description: "Lead Nation Media Group's digital marketing strategy across all platforms. You will manage campaigns, grow our digital audience, and drive revenue through innovative digital products.", requirements: "• BSc in Marketing, Communications or Business\n• 5+ years digital marketing experience\n• Proficiency in Google Analytics, SEO/SEM, social media ads\n• Track record of growing digital audiences at scale", isFeatured: false, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-11" },
  { id: 12, companyId: 8, title: "Programme Officer – Climate Change", county: "Nairobi", category: "ngo", jobType: "full-time", experienceLevel: "mid", salaryMin: 180000, salaryMax: 260000, description: "Support UNEP's climate change programme implementation in Africa. You will develop partnerships, coordinate field projects, and prepare reports for intergovernmental processes.", requirements: "• Masters in Environmental Science, International Relations or Climate Policy\n• 5+ years experience in UN system or INGO\n• Excellent knowledge of UNFCCC processes\n• Fluency in English and French is an advantage", isFeatured: true, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-12" },
  { id: 13, companyId: 11, title: "Agri-Business Development Manager", county: "Nairobi", category: "agriculture", jobType: "full-time", experienceLevel: "mid", salaryMin: 120000, salaryMax: 180000, description: "Drive Twiga's farmer partnership programmes in Western and Nyanza regions. You will recruit and onboard smallholder farmers, negotiate supply agreements, and ensure quality produce flows to our platform.", requirements: "• BSc in Agricultural Economics, Agribusiness or Business\n• 4+ years experience in agri-business, supply chain or rural development\n• Strong network with farmer cooperatives is an advantage\n• Willingness to travel extensively to farming regions", isFeatured: true, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-13" },
  { id: 14, companyId: 11, title: "Logistics Analyst", county: "Nairobi", category: "ict", jobType: "full-time", experienceLevel: "entry", salaryMin: 70000, salaryMax: 100000, description: "Use data and technology to optimise last-mile delivery routes for Twiga's fleet of 1,000+ vehicles across Kenya. Build models that reduce cost, time and fuel consumption.", requirements: "• BSc in Logistics, Operations Research or Computer Science\n• Proficiency in Python, SQL, and GIS tools\n• 1-2 years experience in logistics analytics preferred", isFeatured: false, status: "published", applicationDeadline: "2026-07-09", createdAt: "2026-06-14" },
];

const INITIAL_USERS = [
  { id: 1, email: "jobseeker@demo.co.ke", fullName: "Demo Job Seeker", role: "seeker", status: "active", passwordHash: hashPassword("demo123456") },
  { id: 2, email: "hr@safaricomplc.co.ke", fullName: "Safaricom HR Team", role: "employer", status: "active", passwordHash: hashPassword("demo123456") },
  { id: 3, email: "admin@kenyajobs.co.ke", fullName: "KenyaJobs Admin", role: "admin", status: "active", passwordHash: hashPassword("admin123456") }
];

const INITIAL_PROFILES = [
  {
    userId: 1,
    headline: "Software Engineer | 4 years experience",
    summary: "Passionate software engineer with experience in full-stack development. Seeking opportunities in Nairobi's tech ecosystem.",
    county: "Nairobi",
    location: "Westlands, Nairobi",
    skills: "JavaScript, TypeScript, React, Node.js, Python, SQL",
    experienceYears: 4,
    educationLevel: "Bachelor's"
  }
];

// Store Interface Manager
const Store = {
  // DB Initialization
  init() {
    if (!localStorage.getItem("kj_users")) {
      localStorage.setItem("kj_users", JSON.stringify(INITIAL_USERS));
    }
    if (!localStorage.getItem("kj_companies")) {
      localStorage.setItem("kj_companies", JSON.stringify(INITIAL_COMPANIES));
    }
    if (!localStorage.getItem("kj_jobs")) {
      localStorage.setItem("kj_jobs", JSON.stringify(INITIAL_JOBS));
    }
    if (!localStorage.getItem("kj_profiles")) {
      localStorage.setItem("kj_profiles", JSON.stringify(INITIAL_PROFILES));
    }
    if (!localStorage.getItem("kj_applications")) {
      localStorage.setItem("kj_applications", JSON.stringify([]));
    }
    if (!localStorage.getItem("kj_saved_jobs")) {
      localStorage.setItem("kj_saved_jobs", JSON.stringify({}));
    }
  },

  // Auth Operations
  login(email, password) {
    this.init();
    const users = JSON.parse(localStorage.getItem("kj_users") || "[]");
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) return { success: false, message: "User not found" };
    if (user.status === "suspended") return { success: false, message: "Your account is suspended. Contact support." };
    
    if (user.passwordHash === hashPassword(password)) {
      localStorage.setItem("kj_current_user", JSON.stringify(user));
      return { success: true, user };
    }
    return { success: false, message: "Incorrect password" };
  },

  register(fullName, email, password, role) {
    this.init();
    const users = JSON.parse(localStorage.getItem("kj_users") || "[]");
    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (existing) return { success: false, message: "Email is already registered" };
    
    const userId = Date.now();
    const newUser = {
      id: userId,
      email,
      fullName,
      role,
      status: "active",
      passwordHash: hashPassword(password)
    };
    
    users.push(newUser);
    localStorage.setItem("kj_users", JSON.stringify(users));
    
    // Create side profile or company stub
    if (role === "seeker") {
      const profiles = JSON.parse(localStorage.getItem("kj_profiles") || "[]");
      profiles.push({
        userId: userId,
        headline: "",
        summary: "",
        county: "",
        location: "",
        skills: "",
        experienceYears: 0,
        educationLevel: ""
      });
      localStorage.setItem("kj_profiles", JSON.stringify(profiles));
    } else if (role === "employer") {
      const companies = JSON.parse(localStorage.getItem("kj_companies") || "[]");
      companies.push({
        id: Date.now() + 1,
        ownerId: userId,
        name: `${fullName}'s Company`,
        industry: "",
        county: "",
        description: "",
        websiteUrl: "",
        employeeCount: "",
        kraPin: "",
        isVerified: false
      });
      localStorage.setItem("kj_companies", JSON.stringify(companies));
    }
    
    localStorage.setItem("kj_current_user", JSON.stringify(newUser));
    return { success: true, user: newUser };
  },

  logout() {
    localStorage.removeItem("kj_current_user");
  },

  getCurrentUser() {
    const userStr = localStorage.getItem("kj_current_user");
    return userStr ? JSON.parse(userStr) : null;
  },

  // User Seekers Profile
  getSeekerProfile(userId) {
    this.init();
    const profiles = JSON.parse(localStorage.getItem("kj_profiles") || "[]");
    return profiles.find(p => p.userId === userId) || null;
  },

  updateSeekerProfile(userId, data) {
    this.init();
    const profiles = JSON.parse(localStorage.getItem("kj_profiles") || "[]");
    const idx = profiles.findIndex(p => p.userId === userId);
    const updated = { userId, ...data };
    
    if (idx !== -1) {
      profiles[idx] = updated;
    } else {
      profiles.push(updated);
    }
    localStorage.setItem("kj_profiles", JSON.stringify(profiles));
    
    // Update display name in user object
    if (data.fullName) {
      const users = JSON.parse(localStorage.getItem("kj_users") || "[]");
      const uIdx = users.findIndex(u => u.id === userId);
      if (uIdx !== -1) {
        users[uIdx].fullName = data.fullName;
        localStorage.setItem("kj_users", JSON.stringify(users));
        
        // Also update current active user session if it is them
        const curr = this.getCurrentUser();
        if (curr && curr.id === userId) {
          curr.fullName = data.fullName;
          localStorage.setItem("kj_current_user", JSON.stringify(curr));
        }
      }
    }
    return { success: true };
  },

  // Company Profile
  getCompanyByOwner(ownerId) {
    this.init();
    const companies = JSON.parse(localStorage.getItem("kj_companies") || "[]");
    return companies.find(c => c.ownerId === ownerId) || null;
  },

  getCompany(companyId) {
    this.init();
    const companies = JSON.parse(localStorage.getItem("kj_companies") || "[]");
    return companies.find(c => c.id === companyId) || null;
  },

  updateCompany(ownerId, data) {
    this.init();
    const companies = JSON.parse(localStorage.getItem("kj_companies") || "[]");
    const idx = companies.findIndex(c => c.ownerId === ownerId);
    
    if (idx !== -1) {
      companies[idx] = { ...companies[idx], ...data };
      localStorage.setItem("kj_companies", JSON.stringify(companies));
      return { success: true, company: companies[idx] };
    }
    
    const newCompany = {
      id: Date.now(),
      ownerId,
      ...data,
      isVerified: false
    };
    companies.push(newCompany);
    localStorage.setItem("kj_companies", JSON.stringify(companies));
    return { success: true, company: newCompany };
  },

  // Jobs CRUD
  getJobs(filters = {}) {
    this.init();
    let jobs = JSON.parse(localStorage.getItem("kj_jobs") || "[]");
    const companies = JSON.parse(localStorage.getItem("kj_companies") || "[]");
    
    // Filter active jobs only (published status) unless requested by employer/admin
    if (!filters.allStatuses) {
      jobs = jobs.filter(j => j.status === "published");
    }

    // Embed company info
    jobs = jobs.map(j => {
      const comp = companies.find(c => c.id === j.companyId);
      return { ...j, company: comp || { name: "Unknown Company" } };
    });

    if (filters.search) {
      const q = filters.search.toLowerCase();
      jobs = jobs.filter(j => 
        j.title.toLowerCase().includes(q) || 
        j.description.toLowerCase().includes(q) ||
        j.company.name.toLowerCase().includes(q)
      );
    }

    if (filters.county && filters.county !== "all") {
      jobs = jobs.filter(j => j.county.toLowerCase() === filters.county.toLowerCase());
    }

    if (filters.category && filters.category !== "all") {
      jobs = jobs.filter(j => j.category.toLowerCase() === filters.category.toLowerCase());
    }

    if (filters.jobType && filters.jobType !== "all") {
      jobs = jobs.filter(j => j.jobType === filters.jobType);
    }

    if (filters.experienceLevel && filters.experienceLevel !== "all") {
      jobs = jobs.filter(j => j.experienceLevel === filters.experienceLevel);
    }

    if (filters.companyId) {
      jobs = jobs.filter(j => j.companyId === Number(filters.companyId));
    }

    // Sort: newest first
    jobs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return jobs;
  },

  getJob(jobId) {
    this.init();
    const jobs = JSON.parse(localStorage.getItem("kj_jobs") || "[]");
    const job = jobs.find(j => j.id === Number(jobId));
    if (!job) return null;
    
    const companies = JSON.parse(localStorage.getItem("kj_companies") || "[]");
    const comp = companies.find(c => c.id === job.companyId);
    return { ...job, company: comp || { name: "Unknown Company" } };
  },

  createJob(ownerId, jobData) {
    this.init();
    const company = this.getCompanyByOwner(ownerId);
    if (!company) return { success: false, message: "Please complete your company profile before posting a job." };
    
    const jobs = JSON.parse(localStorage.getItem("kj_jobs") || "[]");
    const newJob = {
      id: Date.now(),
      companyId: company.id,
      ...jobData,
      isFeatured: false,
      status: "published",
      createdAt: new Date().toISOString().split("T")[0]
    };
    
    jobs.push(newJob);
    localStorage.setItem("kj_jobs", JSON.stringify(jobs));
    return { success: true, job: newJob };
  },

  deleteJob(jobId) {
    this.init();
    const jobs = JSON.parse(localStorage.getItem("kj_jobs") || "[]");
    const filtered = jobs.filter(j => j.id !== Number(jobId));
    localStorage.setItem("kj_jobs", JSON.stringify(filtered));
    return { success: true };
  },

  // Applications
  applyToJob(seekerId, jobId, coverLetter) {
    this.init();
    const apps = JSON.parse(localStorage.getItem("kj_applications") || "[]");
    
    // Check duplication
    const duplicate = apps.find(a => a.seekerId === seekerId && a.jobId === Number(jobId));
    if (duplicate) return { success: false, message: "You have already applied for this job." };
    
    const newApp = {
      id: Date.now(),
      seekerId,
      jobId: Number(jobId),
      coverLetter,
      status: "pending",
      appliedAt: new Date().toISOString().split("T")[0]
    };
    
    apps.push(newApp);
    localStorage.setItem("kj_applications", JSON.stringify(apps));
    return { success: true };
  },

  getApplications(filters = {}) {
    this.init();
    let apps = JSON.parse(localStorage.getItem("kj_applications") || "[]");
    const jobs = JSON.parse(localStorage.getItem("kj_jobs") || "[]");
    const companies = JSON.parse(localStorage.getItem("kj_companies") || "[]");
    const users = JSON.parse(localStorage.getItem("kj_users") || "[]");
    const profiles = JSON.parse(localStorage.getItem("kj_profiles") || "[]");

    // Map relationships
    apps = apps.map(a => {
      const job = jobs.find(j => j.id === a.jobId) || { title: "Unknown Position", companyId: 0 };
      const company = companies.find(c => c.id === job.companyId) || { name: "Unknown Company" };
      const seeker = users.find(u => u.id === a.seekerId) || { fullName: "Anonymous Candidate", email: "" };
      const profile = profiles.find(p => p.userId === a.seekerId) || {};
      
      return {
        ...a,
        jobTitle: job.title,
        companyName: company.name,
        companyOwnerId: company.ownerId,
        seekerName: seeker.fullName,
        seekerEmail: seeker.email,
        seekerProfile: profile
      };
    });

    if (filters.seekerId) {
      apps = apps.filter(a => a.seekerId === Number(filters.seekerId));
    }

    if (filters.employerOwnerId) {
      apps = apps.filter(a => a.companyOwnerId === Number(filters.employerOwnerId));
    }
    
    if (filters.jobId) {
      apps = apps.filter(a => a.jobId === Number(filters.jobId));
    }

    apps.sort((a, b) => b.id - a.id);
    return apps;
  },

  updateApplicationStatus(appId, status) {
    this.init();
    const apps = JSON.parse(localStorage.getItem("kj_applications") || "[]");
    const idx = apps.findIndex(a => a.id === Number(appId));
    
    if (idx !== -1) {
      apps[idx].status = status;
      localStorage.setItem("kj_applications", JSON.stringify(apps));
      return { success: true };
    }
    return { success: false, message: "Application not found" };
  },

  // Saved Jobs
  getSavedJobs(userId) {
    this.init();
    const savedMap = JSON.parse(localStorage.getItem("kj_saved_jobs") || "{}");
    const jobIds = savedMap[userId] || [];
    const jobs = this.getJobs({ allStatuses: true });
    return jobs.filter(j => jobIds.includes(j.id));
  },

  isJobSaved(userId, jobId) {
    this.init();
    const savedMap = JSON.parse(localStorage.getItem("kj_saved_jobs") || "{}");
    const jobIds = savedMap[userId] || [];
    return jobIds.includes(Number(jobId));
  },

  toggleSaveJob(userId, jobId) {
    this.init();
    const savedMap = JSON.parse(localStorage.getItem("kj_saved_jobs") || "{}");
    const jobIds = savedMap[userId] || [];
    const id = Number(jobId);
    
    const idx = jobIds.indexOf(id);
    let saved = false;
    
    if (idx !== -1) {
      jobIds.splice(idx, 1);
    } else {
      jobIds.push(id);
      saved = true;
    }
    
    savedMap[userId] = jobIds;
    localStorage.setItem("kj_saved_jobs", JSON.stringify(savedMap));
    return { success: true, saved };
  },

  // Admin Controls
  getAnalytics() {
    this.init();
    const jobs = JSON.parse(localStorage.getItem("kj_jobs") || "[]");
    const users = JSON.parse(localStorage.getItem("kj_users") || "[]");
    const companies = JSON.parse(localStorage.getItem("kj_companies") || "[]");
    const apps = JSON.parse(localStorage.getItem("kj_applications") || "[]");

    const categoriesBreakdown = CATEGORIES.map(cat => {
      const count = jobs.filter(j => j.category === cat.slug).length;
      return { name: cat.name, count };
    });

    return {
      totalJobs: jobs.length,
      totalCompanies: companies.length,
      totalSeekers: users.filter(u => u.role === "seeker").length,
      totalApplications: apps.length,
      categoriesBreakdown
    };
  },

  getUsersList() {
    this.init();
    return JSON.parse(localStorage.getItem("kj_users") || "[]");
  },

  toggleUserStatus(userId) {
    this.init();
    const users = JSON.parse(localStorage.getItem("kj_users") || "[]");
    const idx = users.findIndex(u => u.id === Number(userId));
    
    if (idx !== -1) {
      if (users[idx].role === "admin") return { success: false, message: "Cannot modify Admin status" };
      const currentStatus = users[idx].status || "active";
      users[idx].status = currentStatus === "active" ? "suspended" : "active";
      localStorage.setItem("kj_users", JSON.stringify(users));
      return { success: true, status: users[idx].status };
    }
    return { success: false, message: "User not found" };
  },

  // Category and Counties helpers
  getCategories() {
    return CATEGORIES;
  },

  getCounties() {
    return COUNTIES;
  }
};

// Expose globally so all pages can import it
window.Store = Store;
Store.init();
