// ============================================================
//  ABDULLAH EMAD — PHOTOSHOP PORTFOLIO DATA
// ============================================================

export type ProjectMode = "design" | "pharma" | "both";

export interface TimelineEvent {
  name: string;
  description: string;
  process: string;
  tag: string;
  icon?: string;        // lucide icon name for this event
  accent?: string;      // hex color tint for this event's timeline card
  deliverables?: string[]; // produced assets / activities for this event
  image?: string;       // optional thumbnail image URL for this event
  gallery?: string[];   // optional gallery of additional detail images for this event
  date?: string;        // optional display date label
}

export interface Project {
  id: number;
  title: string;
  category: string;
  year: string;
  client: string;
  tools: string[];
  description: string;
  process: string;
  icon: string; // lucide icon name
  bg: string; // gradient css (fallback if no image)
  accent: string;
  mode: ProjectMode;
  cover?: string;       // optional cover image URL
  gallery?: string[];   // optional gallery of detail images
  timeline?: TimelineEvent[];
}

// ============================================================
//  PROJECTS
// ============================================================

export const projects: Project[] = [
  {
    id: 1,
    title: "PHAI Season 2025/2026",
    category: "Event Branding & Media",
    year: "2025",
    client: "PHAI",
    tools: ["Photoshop", "Illustrator", "Capcut", "Photography"],
    description:
      "Full branding, media coverage, and content production for the PHAI 2025/2026 season — a complete visual identity rolled out across 7 flagship events and season-long campaigns.",
    process:
      "Led the entire media strategy for PHAI's 2025/2026 season. Developed a comprehensive branding system, produced professional-grade multimedia content, and directed full-cycle media coverage for every event. Ensured alignment with organizational goals for youth market readiness.",
    icon: "building-2",
    bg: "linear-gradient(135deg, #2dd4bf 0%, #0ea5e9 100%)",
    accent: "#2dd4bf",
    mode: "both",
    cover: "/projects/phai-cover.webp",
    // CRITICAL ORDER — do not reorder:
    // Opening → Merch → Chapters → YCH → Ramadan → Schools → FOPCU Fair
    timeline: [
      {
        name: "Opening",
        tag: "Kickoff",
        date: "Sep 2025",
        description:
          "Kickoff event bringing members, partners, and the PHAI Family together to launch the 2025/2026 season.",
        process:
          "Produced complete media coverage including photography, videography, and social content. Created the visual assets that set the tone for the entire season.",
        icon: "sparkles",
        accent: "#2dd4bf",
        deliverables: ["Photography", "Videography", "Social Kit", "Recap Reel"],
        image: "/timeline/01-opening.webp",
        gallery: ["/timeline/01-opening.webp", "/projects/phai-cover.webp", "/timeline/02-merch.webp"],
      },
      {
        name: "Merch",
        tag: "Apparel & Accessories",
        date: "Oct 2025",
        description:
          "Branded merchandise design (apparel, accessories) for the PHAI 2025/2026 season.",
        process:
          "Designed and produced branded merchandise. Worked with suppliers on production quality and created mockups and marketing materials.",
        icon: "shirt",
        accent: "#fbbf24",
        deliverables: ["T-Shirts", "Hoodies", "Stickers", "Mockups"],
        image: "/timeline/02-merch.webp",
        gallery: ["/timeline/02-merch.webp", "/projects/phai-cover.webp", "/projects/tshirt-cover.webp"],
      },
      {
        name: "Chapters",
        tag: "Regional Expansion",
        date: "Nov 2025",
        description:
          "Regional chapters program expanding PHAI's reach beyond the main hub.",
        process:
          "Built a scalable identity system for regional chapters. Designed chapter kits, social templates, and onboarding materials.",
        icon: "building-2",
        accent: "#a78bfa",
        deliverables: ["Chapter Kits", "Social Templates", "Onboarding Docs"],
        image: "/timeline/03-chapters.webp",
        gallery: ["/timeline/03-chapters.webp", "/projects/phai-cover.webp", "/timeline/01-opening.webp"],
      },
      {
        name: "YCH",
        tag: "Youth Conference for Health",
        date: "Dec 2025",
        description:
          "Youth Conference for Health — a flagship gathering of students, professionals, and health leaders.",
        process:
          "Directed the full visual identity and media coverage for YCH. Designed stage backdrops, signage, badges, and recap content.",
        icon: "heart-pulse",
        accent: "#fb7185",
        deliverables: ["Stage Backdrop", "Badges", "Signage", "Recap Video"],
        image: "/timeline/04-ych.webp",
        gallery: ["/timeline/04-ych.webp", "/projects/phai-cover.webp", "/timeline/03-chapters.webp"],
      },
      {
        name: "Ramadan",
        tag: "Seasonal Campaign",
        date: "Feb 2026",
        description:
          "Special Ramadan campaign design — celebrating the holy month with engaging visual content.",
        process:
          "Created a cohesive Ramadan campaign: social media content, event branding, and promotional materials that respected the spirit of the month.",
        icon: "moon",
        accent: "#38bdf8",
        deliverables: ["Social Posts", "Event Branding", "Greeting Cards"],
        image: "/timeline/05-ramadan.webp",
        gallery: ["/timeline/05-ramadan.webp", "/projects/phai-cover.webp", "/timeline/04-ych.webp"],
      },
      {
        name: "Schools",
        tag: "Educational Outreach",
        date: "Mar 2026",
        description:
          "Educational outreach program focused on youth engagement and pharmaceutical awareness for future pharma leaders.",
        process:
          "Developed educational materials, branding, and media coverage for multiple school sessions. Made pharma education accessible and interesting for students.",
        icon: "graduation-cap",
        accent: "#a3e635",
        deliverables: ["Workshops", "Educational Posters", "Activity Books"],
        image: "/timeline/06-schools.webp",
        gallery: ["/timeline/06-schools.webp", "/projects/phai-cover.webp", "/timeline/05-ramadan.webp"],
      },
      {
        name: "FOPCU Employment Fair",
        tag: "Career Fair",
        date: "May 2026",
        description:
          "Career fair connecting students with opportunities — the closing flagship event of the season.",
        process:
          "Directed full media coverage for the FOPCU Employment Fair including photography, videography, and social content. Managed sponsor branding and event documentation.",
        icon: "award",
        accent: "#f97316",
        deliverables: ["Sponsor Branding", "Photo Coverage", "Video Recap", "Booth Design"],
        image: "/timeline/07-fopcu-fair.webp",
        gallery: ["/timeline/07-fopcu-fair.webp", "/projects/phai-cover.webp", "/timeline/06-schools.webp"],
      },
    ],
  },
  {
    id: 2,
    title: "T-Shirt Collection",
    category: "Apparel Design",
    year: "2024",
    client: "Freelance",
    tools: ["Illustrator", "Photoshop"],
    description:
      "A limited edition streetwear collection featuring bold typography and abstract graphics.",
    process:
      "Designed 5 original t-shirt graphics from concept to final production-ready files. Worked with a local printer on production.",
    icon: "shirt",
    bg: "linear-gradient(135deg, #f97316 0%, #ec4899 100%)",
    accent: "#f97316",
    mode: "design",
    cover: "/projects/tshirt-cover.webp",
  },
  {
    id: 3,
    title: "Packaging Design",
    category: "Packaging",
    year: "2024",
    client: "Freelance",
    tools: ["Illustrator", "Photoshop"],
    description:
      "Sustainable packaging design for a wellness product line — combining natural aesthetics with modern functionality.",
    process:
      "Researched sustainable materials, created 3D mockups, and delivered print-ready files for production.",
    icon: "package",
    bg: "linear-gradient(135deg, #84cc16 0%, #14b8a6 100%)",
    accent: "#84cc16",
    mode: "design",
    cover: "/projects/packaging-cover.webp",
  },
];

// ============================================================
//  SKILLS
// ============================================================

export interface Skill {
  name: string;
  level: number; // 0-100
}

export interface SkillCategory {
  title: string;
  icon: string;
  skills: Skill[];
}

export const designSkills: SkillCategory[] = [
  {
    title: "Design",
    icon: "palette",
    skills: [
      { name: "Photoshop", level: 95 },
      { name: "Illustrator", level: 90 },
      { name: "Canva", level: 92 },
    ],
  },
  {
    title: "Other",
    icon: "sparkles",
    skills: [
      { name: "Photography", level: 82 },
      { name: "Marketing", level: 85 },
      { name: "Branding", level: 93 },
    ],
  },
];

export const pharmaSkills: SkillCategory[] = [
  {
    title: "Healthcare Media",
    icon: "heart-pulse",
    skills: [
      { name: "Health Campaign Design", level: 88 },
      { name: "Medical Infographics", level: 82 },
      { name: "Science Communication", level: 76 },
    ],
  },
  {
    title: "Pharmacy",
    icon: "flask-conical",
    skills: [
      { name: "PharmD Studies (Cairo Uni)", level: 18 },
      { name: "Pharmaceutical Awareness", level: 78 },
      { name: "Health Communication", level: 80 },
    ],
  },
];

// ============================================================
//  PROFILE
// ============================================================

export const profile = {
  name: "Abdullah Emad",
  role: "Graphic Designer · PharmD Student",
  yearsExperience: 4,
  specialties: ["Social Media", "Packaging", "T-Shirts"],
  location: "Egypt",
  bio: "I'm Abdullah Emad — a Graphic designer from Egypt. With 4 years of experience, I've worked with organizations like PHAI and ISEF, creating visual identities, social media content, and corporate branding. I'm also a PharmD student at Cairo University — combining the precision of science with the creativity of design.",
};

// ============================================================
//  CONTACT
// ============================================================

export const contact = {
  email: "graphic.addict.eg@gmail.com",
  phone: "+20 1030228406",
  instagram: "https://www.instagram.com/falansha.designs",
  linkedin: "https://www.linkedin.com/in/abdalla-emad/",
  instagramHandle: "@falansha.designs",
  linkedinHandle: "Abdalla Emad",
};

// ============================================================
//  SWATCHES (theme accent colors)
// ============================================================

export interface Swatch {
  id: string;
  name: string;
  accent: string;
  accentFaint: string;
  accentSoft: string;
  glow: string;
  accentMid: string;
  accentStrong: string;
  blurb: string;
}

export const swatches: Swatch[] = [
  {
    id: "coral",
    name: "Coral Pop",
    accent: "#fb7185",
    accentFaint: "rgba(251,113,133,0.06)",
    accentSoft: "rgba(251,113,133,0.18)",
    glow: "rgba(251,113,133,0.45)",
    accentMid: "rgba(251,113,133,0.6)",
    accentStrong: "rgba(251,113,133,0.8)",
    blurb: "Warm, punchy, loud.",
  },
  {
    id: "mint",
    name: "Mint Fresh",
    accent: "#2dd4bf",
    accentFaint: "rgba(45,212,191,0.06)",
    accentSoft: "rgba(45,212,191,0.18)",
    glow: "rgba(45,212,191,0.45)",
    accentMid: "rgba(45,212,191,0.6)",
    accentStrong: "rgba(45,212,191,0.8)",
    blurb: "Cool, clean, alive.",
  },
  {
    id: "violet",
    name: "Violet Dream",
    accent: "#a78bfa",
    accentFaint: "rgba(167,139,250,0.06)",
    accentSoft: "rgba(167,139,250,0.18)",
    glow: "rgba(167,139,250,0.45)",
    accentMid: "rgba(167,139,250,0.6)",
    accentStrong: "rgba(167,139,250,0.8)",
    blurb: "Dreamy, electric, bold.",
  },
  {
    id: "amber",
    name: "Amber Glow",
    accent: "#fbbf24",
    accentFaint: "rgba(251,191,36,0.06)",
    accentSoft: "rgba(251,191,36,0.18)",
    glow: "rgba(251,191,36,0.45)",
    accentMid: "rgba(251,191,36,0.6)",
    accentStrong: "rgba(251,191,36,0.8)",
    blurb: "Sunny, playful, warm.",
  },
  {
    id: "lime",
    name: "Lime Zest",
    accent: "#a3e635",
    accentFaint: "rgba(163,230,53,0.06)",
    accentSoft: "rgba(163,230,53,0.18)",
    glow: "rgba(163,230,53,0.45)",
    accentMid: "rgba(163,230,53,0.6)",
    accentStrong: "rgba(163,230,53,0.8)",
    blurb: "Zesty, fresh, energetic.",
  },
  {
    id: "sky",
    name: "Sky Punch",
    accent: "#38bdf8",
    accentFaint: "rgba(56,189,248,0.06)",
    accentSoft: "rgba(56,189,248,0.18)",
    glow: "rgba(56,189,248,0.45)",
    accentMid: "rgba(56,189,248,0.6)",
    accentStrong: "rgba(56,189,248,0.8)",
    blurb: "Bright, airy, crisp.",
  },
];

// ============================================================
//  BRUSH COLOR PALETTE (for the brush tool)
// ============================================================

export const brushColors: string[] = [
  "#fb7185",
  "#f97316",
  "#fbbf24",
  "#a3e635",
  "#2dd4bf",
  "#38bdf8",
  "#a78bfa",
  "#ec4899",
  "#ffffff",
  "#1f2937",
];

// ============================================================
//  MENU ITEMS
// ============================================================

export const menuStructure: { label: string; items: string[] }[] = [
  {
    label: "File",
    items: ["New…", "Open Recent", "Save", "Save for Web", "Export As…", "Print…"],
  },
  {
    label: "Edit",
    items: ["Undo", "Redo", "Cut", "Copy", "Paste", "Fill…", "Transform"],
  },
  {
    label: "Image",
    items: ["Mode", "Adjustments…", "Image Size…", "Canvas Size…", "Rotate Canvas"],
  },
  {
    label: "Layer",
    items: ["New", "Duplicate Layer", "Merge Down", "Flatten Image", "Layer Style"],
  },
  {
    label: "Type",
    items: ["Panose", "Fonts", "Size", "Anti-Alias", "Orientation"],
  },
  {
    label: "View",
    items: ["Zoom In", "Zoom Out", "Fit on Screen", "Actual Pixels", "Rulers", "Guides", "Grid", "Pixel Grid", "Snap"],
  },
  {
    label: "Window",
    items: ["History", "Adjustments", "Navigator", "Layers", "Welcome Screen"],
  },
  {
    label: "Help",
    items: [
      "Keyboard Shortcuts…",
      "About Photoshop Portfolio",
      "How to Edit Content…",
      "Admin Guide…",
      "Visit Abdullah's LinkedIn",
    ],
  },
];
