import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { MongoClient, ObjectId } from "mongodb";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, "..");
const envPath = path.join(clientRoot, ".env");

if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envPath);
}

// ---------------------------------------------------------------------------
// Safety Safeguards: Never allow seeding in production
// ---------------------------------------------------------------------------
if (process.env.NODE_ENV === "production") {
  console.error("ABORTED: Demo seed script cannot run when NODE_ENV=production.");
  process.exit(1);
}

const mongoUri = (process.env.MONGODB_CLIENT || "").trim();
const dbName = (process.env.MONGODB_NAME || "").trim();

if (!mongoUri || !dbName) {
  console.error("ABORTED: Missing MONGODB_CLIENT or MONGODB_NAME in .env.");
  process.exit(1);
}

if (/prod/i.test(dbName)) {
  console.error(`ABORTED: Database "${dbName}" looks like a production database.`);
  process.exit(1);
}

const DEMO_PASSWORD = "HireLoopDemo@2026";
const DAY_MS = 24 * 60 * 60 * 1000;

function daysAgo(days) {
  return new Date(Date.now() - days * DAY_MS);
}

function utcMidnightDaysFromNow(daysOffset) {
  const d = new Date(Date.now() + daysOffset * DAY_MS);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function stableId(prefix, index) {
  return `${prefix}-${String(index).padStart(2, "0")}`;
}

// ---------------------------------------------------------------------------
// 1. Demo Users: 1 Admin, 10 Recruiters, 25 Seekers
// ---------------------------------------------------------------------------
const ADMIN_SEED = {
  demoKey: "demo-admin-01",
  name: "Elena Vance",
  email: "admin.demo@hireloop.test",
  role: "admin",
  city: "Austin",
  country: "United States",
  phone: "+1 (512) 555-0101",
  daysAgoCreated: 540,
};

const RECRUITER_SEEDS = [
  {
    name: "Marcus Holloway",
    email: "recruiter1.demo@hireloop.test",
    city: "San Francisco",
    country: "United States",
    daysAgoCreated: 510,
    pro: "yearly",
    company: {
      name: "Northstar Cloud",
      logo: "",
      industry: "Technology & Software",
      size: "201-500 employees",
      location: "San Francisco, CA",
      website: "https://northstarcloud.example.com",
      description:
        "Northstar Cloud builds developer-first observability and distributed cloud infrastructure used by fast-growing engineering teams.",
    },
  },
  {
    name: "Priya Nair",
    email: "recruiter2.demo@hireloop.test",
    city: "New York",
    country: "United States",
    daysAgoCreated: 465,
    pro: "monthly",
    company: {
      name: "Veridian FinTech",
      logo: "",
      industry: "Finance & FinTech",
      size: "51-200 employees",
      location: "New York, NY",
      website: "https://veridianfintech.example.com",
      description:
        "Veridian FinTech modernizes cross-border treasury, B2B payments, and automated risk analytics for global businesses.",
    },
  },
  {
    name: "Dr. Hannah Lindqvist",
    email: "recruiter3.demo@hireloop.test",
    city: "Boston",
    country: "United States",
    daysAgoCreated: 420,
    pro: "yearly",
    company: {
      name: "Apex MedSystems",
      logo: "",
      industry: "Healthcare & Biotech",
      size: "501-1,000 employees",
      location: "Boston, MA",
      website: "https://apexmedsystems.example.com",
      description:
        "Apex MedSystems delivers clinical diagnostics software and patient-care workflows to hospitals and research clinics.",
    },
  },
  {
    name: "Daniel Okafor",
    email: "recruiter4.demo@hireloop.test",
    city: "London",
    country: "United Kingdom",
    daysAgoCreated: 380,
    pro: null,
    company: {
      name: "Looma Commerce",
      logo: "",
      industry: "E-commerce & Retail",
      size: "51-200 employees",
      location: "London, UK",
      website: "https://loomacommerce.example.com",
      description:
        "Looma Commerce powers headless storefronts, checkout optimization, and omnichannel inventory for modern retail brands.",
    },
  },
  {
    name: "Sofia Alvarez",
    email: "recruiter5.demo@hireloop.test",
    city: "Toronto",
    country: "Canada",
    daysAgoCreated: 340,
    pro: "monthly",
    company: {
      name: "BrightPath EdTech",
      logo: "",
      industry: "Education & EdTech",
      size: "11-50 employees",
      location: "Toronto, ON",
      website: "https://brightpathedtech.example.com",
      description:
        "BrightPath EdTech creates interactive STEM learning platforms and career-readiness programs for universities and schools.",
    },
  },
  {
    name: "Kenji Takahashi",
    email: "recruiter6.demo@hireloop.test",
    city: "Seattle",
    country: "United States",
    daysAgoCreated: 300,
    pro: null,
    company: {
      name: "Kinetix Robotics",
      logo: "",
      industry: "Manufacturing & Logistics",
      size: "201-500 employees",
      location: "Seattle, WA",
      website: "https://kinetixrobotics.example.com",
      description:
        "Kinetix Robotics designs industrial automation, autonomous warehouse robotics, and precision mechanical systems.",
    },
  },
  {
    name: "Claire Dubois",
    email: "recruiter7.demo@hireloop.test",
    city: "Berlin",
    country: "Germany",
    daysAgoCreated: 260,
    pro: "monthly",
    company: {
      name: "Vanguard Media",
      logo: "",
      industry: "Media & Entertainment",
      size: "51-200 employees",
      location: "Berlin, Germany",
      website: "https://vanguardmedia.example.com",
      description:
        "Vanguard Media is a digital publishing and creative studio producing interactive storytelling and brand campaigns.",
    },
  },
  {
    name: "Omar Farooq",
    email: "recruiter8.demo@hireloop.test",
    city: "Chicago",
    country: "United States",
    daysAgoCreated: 220,
    pro: null,
    company: {
      name: "Meridian Advisory",
      logo: "",
      industry: "Consulting & Agency",
      size: "51-200 employees",
      location: "Chicago, IL",
      website: "https://meridianadvisory.example.com",
      description:
        "Meridian Advisory partners with enterprise leaders on civil infrastructure, operations transformation, and financial strategy.",
    },
  },
  {
    name: "Rachel Kim",
    email: "recruiter9.demo@hireloop.test",
    city: "Austin",
    country: "United States",
    daysAgoCreated: 185,
    pro: null,
    company: {
      name: "StrataGrid Energy",
      logo: "",
      industry: "Other",
      size: "201-500 employees",
      location: "Austin, TX",
      website: "https://stratagrid.example.com",
      description:
        "StrataGrid Energy develops smart-grid electrical engineering solutions and renewable power distribution analytics.",
    },
  },
  {
    name: "Liam Gallagher",
    email: "recruiter10.demo@hireloop.test",
    city: "Dublin",
    country: "Ireland",
    daysAgoCreated: 140,
    pro: "yearly",
    company: {
      name: "PulseHealth Labs",
      logo: "",
      industry: "Healthcare & Biotech",
      size: "11-50 employees",
      location: "Dublin, Ireland",
      website: "https://pulsehealthlabs.example.com",
      description:
        "PulseHealth Labs builds AI-assisted triage tools and remote patient monitoring platforms for primary care providers.",
    },
  },
];

const SEEKER_PROFILES = [
  { name: "Arif Rahman", headline: "Senior Full-Stack Engineer", city: "Dhaka", country: "Bangladesh", skills: ["TypeScript", "React", "Next.js", "Node.js", "MongoDB"], pro: "monthly" },
  { name: "Maya Lin", headline: "Frontend Developer", city: "San Francisco", country: "United States", skills: ["React", "TypeScript", "Tailwind CSS", "Accessibility", "GraphQL"], pro: null },
  { name: "Lucas Meyer", headline: "Backend Software Engineer", city: "Berlin", country: "Germany", skills: ["Node.js", "Go", "PostgreSQL", "Docker", "Redis"], pro: null },
  { name: "Nadia Al-Mansoor", headline: "Data Analyst", city: "Dubai", country: "UAE", skills: ["SQL", "Python", "Tableau", "Power BI", "Excel"], pro: "yearly" },
  { name: "Ethan Brooks", headline: "AI / Machine Learning Engineer", city: "Seattle", country: "United States", skills: ["Python", "PyTorch", "LLMs", "MLOps", "FastAPI"], pro: null },
  { name: "Chloe Bennett", headline: "UI/UX Designer", city: "London", country: "United Kingdom", skills: ["Figma", "Design Systems", "User Research", "Prototyping", "Wireframing"], pro: null },
  { name: "Tariq Hassan", headline: "Civil Engineer", city: "Toronto", country: "Canada", skills: ["AutoCAD", "Structural Analysis", "Revit", "Site Management", "Project Scheduling"], pro: null },
  { name: "Sana Patel", headline: "Digital Marketing Specialist", city: "Mumbai", country: "India", skills: ["SEO", "Google Ads", "Content Strategy", "Analytics", "Email Marketing"], pro: null },
  { name: "Noah Carter", headline: "Electrical Engineer", city: "Austin", country: "United States", skills: ["PCB Design", "MATLAB", "Power Systems", "Embedded C", "PLC"], pro: null },
  { name: "Isabella Rossi", headline: "Mechanical Engineer", city: "Milan", country: "Italy", skills: ["SolidWorks", "CAD", "FEA", "Thermodynamics", "Manufacturing"], pro: null },
  { name: "David Kim", headline: "Web Developer", city: "Seoul", country: "South Korea", skills: ["JavaScript", "HTML5", "CSS3", "React", "REST APIs"], pro: null },
  { name: "Fatima Zahra", headline: "HR Specialist", city: "Casablanca", country: "Morocco", skills: ["Talent Acquisition", "Onboarding", "HRIS", "Employee Relations", "Compensation"], pro: null },
  { name: "Oliver Wright", headline: "Financial Accountant", city: "Chicago", country: "United States", skills: ["GAAP", "Financial Modeling", "QuickBooks", "Auditing", "Taxation"], pro: "monthly" },
  { name: "Zara Ahmed", headline: "Data Scientist", city: "London", country: "United Kingdom", skills: ["Python", "Scikit-learn", "SQL", "Statistics", "Spark"], pro: null },
  { name: "Mateo Silva", headline: "Project Manager", city: "Madrid", country: "Spain", skills: ["Agile", "Scrum", "Jira", "Stakeholder Management", "Risk Planning"], pro: null },
  { name: "Grace Chen", headline: "Graphic Designer", city: "Vancouver", country: "Canada", skills: ["Adobe Illustrator", "Photoshop", "Brand Identity", "Typography", "InDesign"], pro: null },
  { name: "Samuel Mensah", headline: "Customer Support Specialist", city: "Accra", country: "Ghana", skills: ["Zendesk", "CRM", "Technical Troubleshooting", "Client Retention", "SLA Management"], pro: null },
  { name: "Amina Begum", headline: "Clinical Nurse Coordinator", city: "Boston", country: "United States", skills: ["Patient Care", "EHR", "Care Coordination", "HIPAA", "Triage"], pro: null },
  { name: "Henry Novak", headline: "Computer Engineer", city: "Prague", country: "Czechia", skills: ["C++", "Embedded Linux", "FPGA", "RTOS", "Networking"], pro: null },
  { name: "Layla Mansour", headline: "Sales Executive", city: "New York", country: "United States", skills: ["B2B Sales", "Salesforce", "Pipeline Management", "Negotiation", "SaaS"], pro: null },
  { name: "Jonas Weber", headline: "Operations Analyst", city: "Munich", country: "Germany", skills: ["Supply Chain", "ERP", "Process Improvement", "SQL", "KPI Reporting"], pro: null },
  { name: "Nora Alverez", headline: "Curriculum & EdTech Instructor", city: "Austin", country: "United States", skills: ["Curriculum Design", "STEM Teaching", "LMS", "Assessment", "Workshop Facilitation"], pro: null },
  { name: "Kofi Boateng", headline: "DevOps & Cloud Engineer", city: "Dublin", country: "Ireland", skills: ["AWS", "Kubernetes", "Terraform", "CI/CD", "Linux"], pro: null },
  { name: "Mei Tan", headline: "Product Manager", city: "Singapore", country: "Singapore", skills: ["Product Strategy", "Roadmapping", "A/B Testing", "SQL", "User Discovery"], pro: null },
  { name: "Victor Hugo", headline: "Software Engineer", city: "Paris", country: "France", skills: ["Java", "Spring Boot", "TypeScript", "Microservices", "Kubernetes"], pro: null },
];

// ---------------------------------------------------------------------------
// 2. 64 Diverse Job Listings (active, expired, closed) across all fields
// ---------------------------------------------------------------------------
const JOB_TEMPLATES = [
  // Engineering & Tech (14)
  ["Senior Full-Stack Software Engineer", "Engineering & Tech", "full-time", true, "San Francisco, CA", 130000, 175000, "year", 28, "active"],
  ["Frontend React & Next.js Developer", "Engineering & Tech", "full-time", true, "New York, NY", 95000, 130000, "year", 35, "active"],
  ["Backend Node.js & MongoDB Engineer", "Engineering & Tech", "full-time", false, "London, UK", 85000, 115000, "year", 21, "active"],
  ["Web Developer (TypeScript & Tailwind)", "Engineering & Tech", "contract", true, "Remote", 55, 75, "hour", 19, "active"],
  ["Computer Systems & Embedded Engineer", "Engineering & Tech", "full-time", false, "Seattle, WA", 115000, 150000, "year", 40, "active"],
  ["Platform DevOps & Kubernetes Engineer", "Engineering & Tech", "full-time", true, "Austin, TX", 125000, 165000, "year", 24, "active"],
  ["Junior Software Engineer", "Engineering & Tech", "full-time", false, "Toronto, ON", 70000, 88000, "year", 30, "active"],
  ["QA Automation Engineer", "Engineering & Tech", "full-time", true, "Berlin, Germany", 68000, 90000, "year", 15, "active"],
  ["Mobile App Engineer (React Native)", "Engineering & Tech", "contract", true, "Remote", 60, 80, "hour", -12, "expired"],
  ["Site Reliability Engineer", "Engineering & Tech", "full-time", false, "San Francisco, CA", 140000, 180000, "year", -25, "expired"],
  ["Embedded Firmware Developer", "Engineering & Tech", "full-time", false, "Seattle, WA", 110000, 142000, "year", 45, "active"],
  ["Full-Stack Web Developer Intern", "Engineering & Tech", "internship", true, "Remote", 25, 32, "hour", 18, "active"],
  ["Cloud Security Engineer", "Engineering & Tech", "full-time", true, "Dublin, Ireland", 115000, 148000, "year", -8, "closed"],
  ["API & Microservices Architect", "Engineering & Tech", "full-time", false, "New York, NY", 155000, 195000, "year", 32, "active"],

  // Data & Analytics + AI/ML (8)
  ["Data Analyst", "Data & Analytics", "full-time", true, "New York, NY", 82000, 108000, "year", 26, "active"],
  ["Senior Data Scientist", "Data & Analytics", "full-time", true, "San Francisco, CA", 135000, 175000, "year", 34, "active"],
  ["AI / Machine Learning Engineer", "Data & Analytics", "full-time", true, "Seattle, WA", 145000, 190000, "year", 29, "active"],
  ["Business Intelligence Analyst", "Data & Analytics", "full-time", false, "Chicago, IL", 78000, 98000, "year", 22, "active"],
  ["Applied LLM Research Engineer", "Data & Analytics", "full-time", true, "Dublin, Ireland", 130000, 165000, "year", 42, "active"],
  ["Data Engineering Intern", "Data & Analytics", "internship", false, "Boston, MA", 28, 35, "hour", -15, "expired"],
  ["Quantitative Risk Data Analyst", "Data & Analytics", "full-time", false, "New York, NY", 110000, 140000, "year", 17, "active"],
  ["Analytics Engineer (dbt & SQL)", "Data & Analytics", "contract", true, "Remote", 65, 85, "hour", -5, "closed"],

  // Design (6)
  ["Senior UI/UX Designer", "Design", "full-time", true, "London, UK", 88000, 118000, "year", 27, "active"],
  ["Product Designer (Design Systems)", "Design", "full-time", true, "San Francisco, CA", 115000, 148000, "year", 33, "active"],
  ["Graphic & Brand Designer", "Design", "full-time", false, "Berlin, Germany", 58000, 76000, "year", 20, "active"],
  ["UX Researcher", "Design", "contract", true, "Remote", 50, 70, "hour", 14, "active"],
  ["Motion & Visual Designer", "Design", "part-time", true, "Berlin, Germany", 42, 58, "hour", -18, "expired"],
  ["Junior UI Designer", "Design", "full-time", false, "Toronto, ON", 56000, 70000, "year", 38, "active"],

  // Product & Product Management (5)
  ["Senior Product Manager", "Product Management", "full-time", true, "San Francisco, CA", 135000, 170000, "year", 31, "active"],
  ["Technical Project Manager", "Product Management", "full-time", false, "Chicago, IL", 105000, 132000, "year", 23, "active"],
  ["Associate Product Manager", "Product", "full-time", false, "New York, NY", 85000, 105000, "year", 25, "active"],
  ["Agile Delivery & Scrum Lead", "Product Management", "contract", true, "Remote", 62, 82, "hour", -10, "expired"],
  ["Growth Product Owner", "Product", "full-time", true, "London, UK", 95000, 122000, "year", 40, "active"],

  // Marketing & Sales (8)
  ["Digital Marketing Specialist", "Marketing", "full-time", true, "Berlin, Germany", 55000, 75000, "year", 29, "active"],
  ["Performance & SEO Strategist", "Marketing", "full-time", true, "London, UK", 62000, 82000, "year", 21, "active"],
  ["B2B Content Marketing Manager", "Marketing", "full-time", false, "San Francisco, CA", 88000, 112000, "year", -14, "expired"],
  ["Social Media & Brand Coordinator", "Marketing", "part-time", true, "Remote", 28, 38, "hour", 16, "active"],
  ["Enterprise Sales Executive", "Sales", "full-time", false, "New York, NY", 95000, 145000, "year", 27, "active"],
  ["Account Executive (SaaS)", "Sales", "full-time", true, "Austin, TX", 80000, 120000, "year", 36, "active"],
  ["Sales Development Representative", "Sales", "full-time", false, "Chicago, IL", 52000, 68000, "year", 19, "active"],
  ["Partnerships & Channel Manager", "Sales", "full-time", false, "London, UK", 85000, 110000, "year", -22, "closed"],

  // Finance & HR (6)
  ["Senior Accountant", "Finance", "full-time", false, "New York, NY", 82000, 105000, "year", 28, "active"],
  ["Finance Officer & FP&A Analyst", "Finance", "full-time", false, "Chicago, IL", 76000, 96000, "year", 35, "active"],
  ["Payroll & Compliance Specialist", "Finance", "part-time", true, "Remote", 38, 48, "hour", 20, "active"],
  ["Human Resources Generalist", "Human Resources", "full-time", false, "Boston, MA", 68000, 86000, "year", 24, "active"],
  ["Technical Recruiter & Talent Partner", "Human Resources", "full-time", true, "San Francisco, CA", 85000, 115000, "year", 31, "active"],
  ["People Operations Coordinator", "Human Resources", "full-time", false, "Toronto, ON", 56000, 70000, "year", -9, "expired"],

  // Customer Support & Operations (6)
  ["Customer Support Specialist", "Customer Support", "full-time", true, "Remote", 48000, 62000, "year", 22, "active"],
  ["Technical Support Engineer", "Customer Support", "full-time", true, "Dublin, Ireland", 62000, 80000, "year", 30, "active"],
  ["Customer Success Lead", "Customer Support", "full-time", false, "London, UK", 72000, 92000, "year", -19, "expired"],
  ["Supply Chain & Operations Manager", "Operations", "full-time", false, "Seattle, WA", 95000, 125000, "year", 26, "active"],
  ["Business Operations Analyst", "Operations", "full-time", false, "Chicago, IL", 74000, 94000, "year", 37, "active"],
  ["Logistics & Fleet Coordinator", "Operations", "full-time", false, "Austin, TX", 58000, 72000, "year", -7, "closed"],

  // Civil, Electrical, Mechanical, Healthcare, Education -> mapped cleanly into ALLOWED_CATEGORIES ("Other" / "Operations" / "Engineering & Tech") (11)
  ["Civil & Structural Engineer", "Other", "full-time", false, "Chicago, IL", 86000, 112000, "year", 33, "active"],
  ["Infrastructure Site Civil Engineer", "Operations", "full-time", false, "Toronto, ON", 80000, 102000, "year", 25, "active"],
  ["Electrical Power Systems Engineer", "Other", "full-time", false, "Austin, TX", 95000, 128000, "year", 29, "active"],
  ["Senior Electrical Design Engineer", "Engineering & Tech", "full-time", false, "Austin, TX", 108000, 138000, "year", -11, "expired"],
  ["Mechanical Robotics Engineer", "Other", "full-time", false, "Seattle, WA", 102000, 134000, "year", 27, "active"],
  ["Manufacturing Mechanical Engineer", "Operations", "full-time", false, "Seattle, WA", 88000, 115000, "year", 39, "active"],
  ["Clinical Healthcare Operations Nurse", "Other", "full-time", false, "Boston, MA", 84000, 106000, "year", 24, "active"],
  ["Medical Informatics Specialist", "Other", "full-time", true, "Dublin, Ireland", 78000, 98000, "year", 31, "active"],
  ["STEM Curriculum & Education Lead", "Other", "full-time", true, "Toronto, ON", 70000, 90000, "year", 28, "active"],
  ["Technical Instructor & Mentor", "Other", "part-time", true, "Remote", 40, 55, "hour", 19, "active"],
  ["Clinical Quality Assurance Officer", "Other", "full-time", false, "Boston, MA", 82000, 102000, "year", -16, "closed"],
];

function buildJobText(title, companyName, category) {
  const responsibilities = [
    `Lead and execute core ${title} deliverables at ${companyName} within our ${category} team.`,
    `Collaborate closely with cross-functional stakeholders to ship reliable, high-impact outcomes on schedule.`,
    `Document workflows, review peer work, and uphold high standards of quality, safety, and maintainability.`,
    `Continuously measure results and contribute improvements to team processes and tooling.`,
  ].join("\n");

  const requirements = [
    `Proven hands-on experience in a ${title} or closely related role.`,
    `Strong analytical, communication, and problem-solving skills in fast-paced environments.`,
    `Ability to work independently and collaborate effectively across distributed or hybrid teams.`,
    `Relevant degree, certification, or equivalent practical track record in ${category}.`,
  ].join("\n");

  return { responsibilities, requirements };
}

async function ensureCredentialAccount(accountsCol, userId, hashedPassword, createdAt) {
  await accountsCol.updateOne(
    { userId, providerId: "credential" },
    {
      $setOnInsert: {
        _id: new ObjectId(),
        accountId: userId.toString(),
        providerId: "credential",
        userId,
        password: hashedPassword,
        createdAt,
        updatedAt: new Date(),
      },
    },
    { upsert: true },
  );
}

async function upsertDemoUser(usersCol, accountsCol, hashedPassword, spec) {
  const createdAt = daysAgo(spec.daysAgoCreated);
  const existing = await usersCol.findOne({ email: spec.email });

  if (existing) {
    await usersCol.updateOne(
      { _id: existing._id },
      {
        $set: {
          name: spec.name,
          role: spec.role,
          emailVerified: true,
          demoSeed: true,
          ...(spec.setFields || {}),
          updatedAt: new Date(),
        },
      },
    );
    await ensureCredentialAccount(accountsCol, existing._id, hashedPassword, createdAt);
    return existing._id;
  }

  const userId = new ObjectId();
  await usersCol.insertOne({
    _id: userId,
    name: spec.name,
    email: spec.email,
    emailVerified: true,
    image: null,
    role: spec.role,
    suspended: false,
    demoSeed: true,
    demoKey: spec.demoKey,
    createdAt,
    updatedAt: createdAt,
    ...(spec.setFields || {}),
  });

  await ensureCredentialAccount(accountsCol, userId, hashedPassword, createdAt);
  return userId;
}

async function run() {
  const client = new MongoClient(mongoUri);
  await client.connect();

  try {
    const db = client.db(dbName);
    const usersCol = db.collection("user");
    const accountsCol = db.collection("account");
    const jobsCol = db.collection("jobs");
    const applicationsCol = db.collection("applications");
    const savedJobsCol = db.collection("savedJobs");
    const paymentsCol = db.collection("payments");
    const notificationsCol = db.collection("notifications");

    const hashedPassword = await hashPassword(DEMO_PASSWORD);
    const verified = await verifyPassword({
      hash: hashedPassword,
      password: DEMO_PASSWORD,
    });
    if (!verified) {
      throw new Error("Password verification sanity check failed.");
    }

    // 1. Seed 1 Admin
    const adminId = await upsertDemoUser(usersCol, accountsCol, hashedPassword, {
      ...ADMIN_SEED,
      setFields: {
        phone: ADMIN_SEED.phone,
        city: ADMIN_SEED.city,
        country: ADMIN_SEED.country,
      },
    });

    // 2. Seed 10 Recruiters with complete company profiles
    const recruiterIds = [];
    for (let i = 0; i < RECRUITER_SEEDS.length; i++) {
      const r = RECRUITER_SEEDS[i];
      const sub = r.pro
        ? {
            plan: "pro",
            billingInterval: r.pro,
            status: "active",
            currentPeriodStart: daysAgo(35),
            currentPeriodEnd: utcMidnightDaysFromNow(r.pro === "yearly" ? 330 : 25),
            cancelAtPeriodEnd: false,
          }
        : { plan: "free", status: "none", billingInterval: null };

      const id = await upsertDemoUser(usersCol, accountsCol, hashedPassword, {
        demoKey: stableId("demo-recruiter", i + 1),
        name: r.name,
        email: r.email,
        role: "recruiter",
        daysAgoCreated: r.daysAgoCreated,
        setFields: {
          phone: `+1 (555) 200-${String(1000 + i).slice(-4)}`,
          city: r.city,
          country: r.country,
          company: r.company,
          subscription: sub,
        },
      });
      recruiterIds.push({ id, ...r });
    }

    // 3. Seed 25 Seekers with realistic professional profiles
    const seekerIds = [];
    for (let i = 0; i < SEEKER_PROFILES.length; i++) {
      const s = SEEKER_PROFILES[i];
      const email = `seeker${i + 1}.demo@hireloop.test`;
      const days = 30 + i * 18;
      const sub = s.pro
        ? {
            plan: "pro",
            billingInterval: s.pro,
            status: "active",
            currentPeriodStart: daysAgo(20),
            currentPeriodEnd: utcMidnightDaysFromNow(s.pro === "yearly" ? 345 : 10),
            cancelAtPeriodEnd: false,
          }
        : { plan: "free", status: "none", billingInterval: null };

      const id = await upsertDemoUser(usersCol, accountsCol, hashedPassword, {
        demoKey: stableId("demo-seeker", i + 1),
        name: s.name,
        email,
        role: "seeker",
        daysAgoCreated: days,
        setFields: {
          phone: `+1 (555) 300-${String(1000 + i).slice(-4)}`,
          city: s.city,
          country: s.country,
          headline: s.headline,
          skills: s.skills,
          subscription: sub,
          profile: {
            headline: s.headline,
            bio: `${s.headline} based in ${s.city} with hands-on experience in ${s.skills.slice(0, 3).join(", ")}.`,
            skills: s.skills,
            experience: [
              {
                id: `exp-${i + 1}`,
                jobTitle: s.headline,
                company: "Previous Tech & Ops Co.",
                employmentType: "Full-time",
                location: `${s.city}, ${s.country}`,
                startDate: "2022-03",
                endDate: "",
                currentlyWorking: true,
                description: `Delivered production work using ${s.skills.slice(0, 3).join(", ")}.`,
              },
            ],
            education: [
              {
                id: `edu-${i + 1}`,
                institution: "State University",
                degree: "Bachelor's Degree",
                fieldOfStudy: "Engineering & Applied Sciences",
                startDate: "2017-09",
                endDate: "2021-06",
                description: "Graduated with honors.",
              },
            ],
            projects: [
              {
                id: `proj-${i + 1}`,
                name: `${s.skills[0]} Portfolio Initiative`,
                description: `Applied ${s.skills.slice(0, 2).join(" & ")} to solve real-world workflow challenges.`,
                technologies: s.skills.slice(0, 3),
                url: "https://example.com/portfolio",
              },
            ],
            languages: [
              { id: `lang-${i + 1}-1`, name: "English", proficiency: "Professional" },
            ],
            links: {
              portfolioUrl: "https://example.com/portfolio",
              linkedinUrl: "",
              githubUrl: "",
              otherUrl: "",
            },
          },
        },
      });
      seekerIds.push({ id, email, ...s });
    }

    // 4. Seed 64 Realistic Job Listings distributed across the 10 recruiters
    const seededJobs = [];
    for (let i = 0; i < JOB_TEMPLATES.length; i++) {
      const [
        title,
        category,
        jobType,
        isRemote,
        location,
        salaryMin,
        salaryMax,
        salaryFrequency,
        deadlineOffsetDays,
        lifecycle,
      ] = JOB_TEMPLATES[i];

      const recruiter = recruiterIds[i % recruiterIds.length];
      const demoKey = stableId("demo-job", i + 1);
      const createdDaysAgo = Math.max(2, (i * 7) % 420);
      const createdAt = daysAgo(createdDaysAgo);
      const deadline = utcMidnightDaysFromNow(deadlineOffsetDays);
      const status = lifecycle === "closed" ? "closed" : "published";
      const { responsibilities, requirements } = buildJobText(
        title,
        recruiter.company.name,
        category,
      );

      const jobPayload = {
        demoSeed: true,
        demoKey,
        title,
        companyName: recruiter.company.name,
        category,
        jobType,
        isRemote,
        location,
        deadline,
        salaryMin,
        salaryMax,
        salaryFrequency,
        responsibilities,
        requirements,
        recruiterId: recruiter.id,
        status,
        createdAt,
        updatedAt: createdAt,
      };

      const res = await jobsCol.findOneAndUpdate(
        { demoKey },
        { $set: jobPayload, $setOnInsert: { _id: new ObjectId() } },
        { upsert: true, returnDocument: "after" },
      );
      seededJobs.push(res);
    }

    // 5. Seed realistic Applications (45 records) & Saved Jobs (20 records)
    const statuses = [
      "applied",
      "reviewing",
      "shortlisted",
      "interview",
      "offered",
      "rejected",
    ];
    let seededAppsCount = 0;
    for (let i = 0; i < 45; i++) {
      const job = seededJobs[i % seededJobs.length];
      const seeker = seekerIds[i % seekerIds.length];
      const status = statuses[i % statuses.length];
      const createdAt = daysAgo(1 + (i % 60));

      const appRes = await applicationsCol.updateOne(
        { jobId: job._id, applicantId: seeker.id },
        {
          $setOnInsert: {
            _id: new ObjectId(),
            demoSeed: true,
            jobId: job._id,
            applicantId: seeker.id,
            status,
            createdAt,
            updatedAt: createdAt,
            jobTitle: job.title,
            companyName: job.companyName,
            jobType: job.jobType,
            isRemote: job.isRemote,
            location: job.location ?? null,
          },
        },
        { upsert: true },
      );
      if (appRes.upsertedCount > 0 || appRes.matchedCount > 0) seededAppsCount++;
    }

    for (let i = 0; i < 20; i++) {
      const job = seededJobs[(i * 2) % seededJobs.length];
      const seeker = seekerIds[i % seekerIds.length];
      await savedJobsCol.updateOne(
        { applicantId: seeker.id, jobId: job._id },
        {
          $setOnInsert: {
            _id: new ObjectId(),
            demoSeed: true,
            applicantId: seeker.id,
            jobId: job._id,
            createdAt: daysAgo(1 + i),
          },
        },
        { upsert: true },
      );
    }

    // 6. Seed Payments for Pro demo accounts (for Admin Overview & Payments)
    const proUsers = [
      ...recruiterIds.filter((r) => r.pro),
      ...seekerIds.filter((s) => s.pro),
    ];
    for (let i = 0; i < proUsers.length; i++) {
      const u = proUsers[i];
      const isYearly = u.pro === "yearly";
      const sessionId = `demo_cs_${stableId("pay", i + 1)}`;
      await paymentsCol.updateOne(
        { stripeSessionId: sessionId },
        {
          $setOnInsert: {
            _id: new ObjectId(),
            demoSeed: true,
            userId: u.id,
            stripeSessionId: sessionId,
            stripePaymentIntentId: `demo_pi_${stableId("txn", i + 1)}`,
            amount: isYearly ? 29000 : 2900,
            currency: "usd",
            planName: isYearly ? "Hireloop Pro (Yearly)" : "Hireloop Pro (Monthly)",
            billingInterval: isYearly ? "yearly" : "monthly",
            status: "succeeded",
            customerEmail: u.email,
            createdAt: daysAgo(4 + i * 11),
          },
        },
        { upsert: true },
      );
    }

    // 7. Seed sample Notifications for Admin, first Recruiter, and first Seeker
    const notifSpecs = [
      {
        recipient: adminId,
        recipientRole: "admin",
        title: "Platform seeded with demo data",
        message: "64 job listings and 36 demo accounts are active.",
        type: "system",
        link: "/dashboard/admin",
        dedupeKey: "demo-notif-admin-1",
      },
      {
        recipient: adminId,
        recipientRole: "admin",
        title: "Payment transaction received",
        message: `${proUsers[0]?.email || "Demo user"} subscribed to Hireloop Pro.`,
        type: "payment_received",
        link: "/dashboard/admin/payments",
        dedupeKey: "demo-notif-admin-2",
      },
      {
        recipient: recruiterIds[0].id,
        recipientRole: "recruiter",
        title: "New application received",
        message: `${seekerIds[0].name} applied for ${seededJobs[0].title}.`,
        type: "new_application",
        link: "/dashboard/recruiter/applications",
        dedupeKey: "demo-notif-recruiter-1",
      },
      {
        recipient: seekerIds[0].id,
        recipientRole: "seeker",
        title: "Application submitted",
        message: `Your application for ${seededJobs[0].title} at ${seededJobs[0].companyName} was sent.`,
        type: "application_submitted",
        link: "/dashboard/seeker/applications",
        dedupeKey: "demo-notif-seeker-1",
      },
    ];

    for (const n of notifSpecs) {
      await notificationsCol.updateOne(
        { recipient: n.recipient, dedupeKey: n.dedupeKey },
        {
          $setOnInsert: {
            _id: new ObjectId(),
            demoSeed: true,
            ...n,
            isRead: false,
            createdAt: daysAgo(1),
            updatedAt: daysAgo(1),
          },
        },
        { upsert: true },
      );
    }

    // Summary counts
    const [demoAdminCount, demoRecruiterCount, demoSeekerCount, demoJobCount] =
      await Promise.all([
        usersCol.countDocuments({ demoSeed: true, role: "admin" }),
        usersCol.countDocuments({ demoSeed: true, role: "recruiter" }),
        usersCol.countDocuments({ demoSeed: true, role: "seeker" }),
        jobsCol.countDocuments({ demoSeed: true }),
      ]);

    console.log("Demo seed completed successfully:");
    console.log({
      database: dbName,
      demoAdmins: demoAdminCount,
      demoRecruiters: demoRecruiterCount,
      demoSeekers: demoSeekerCount,
      demoJobs: demoJobCount,
      demoApplications: seededAppsCount,
      demoPayments: proUsers.length,
    });
  } finally {
    await client.close();
  }
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
