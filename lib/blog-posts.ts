export type BlogContentStatus =
  | "published"
  | "draft"
  | "scheduled"
  | "pending_review";

export type BlogCategory = string;

export type BlogAuthor = {
  name: string;
  role: string;
  bio: string;
  initials: string;
  city: string;
  experience: string;
};

export type BlogImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

export type BlogSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    type: "tip" | "warning" | "checklist";
    title: string;
    body: string;
  };
  image?: BlogImage;
  table?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
};

export type BlogFaq = {
  question: string;
  answer: string;
};

export type BlogArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  language: string;
  status: BlogContentStatus;
  featured?: boolean;
  views: number;
  publishedDate: string;
  publishedAt?: string; // ISO 8601
  updatedAt?: string; // ISO 8601
  scheduledAt?: string; // ISO 8601
  readTimeMinutes: number;
  category: BlogCategory;
  tags: string[];
  author: BlogAuthor;
  featuredImage?: BlogImage;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  canonicalUrl?: string;
  robots?: string;
  seoScore?: number;
  readabilityScore?: number;
  keyTakeaways: string[];
  sections: BlogSection[];
  faqs: BlogFaq[];
  hasFeaturedImage: boolean;
  hasImageAlt: boolean;
};

export const BLOG_CATEGORIES: string[] = [
  "Tips",
  "News",
  "Product Review",
  "Success Story",
  "Plumbing Guides",
  "Pipe & Fittings",
  "Bathroom & Kitchen",
  "Business & GST",
];

export const BLOG_LANGUAGES = [
  "English",
  "Hindi",
  "Telugu",
  "Tamil",
  "Kannada",
  "Marathi",
  "Bengali",
] as const;

export const BLOG_GALLERY_IMAGES: { label: string; src: string; alt: string }[] = [
  {
    label: "Pipe Leak Fixes Hero",
    src: "/blog/pipe-leak-fixes-hero.jpg",
    alt: "Certified Indian plumber performing a brass and CPVC pipe leak fix beneath a bathroom sink",
  },
  {
    label: "Plumbing Tools Checklist",
    src: "/blog/pipe-leak-tools-checklist.jpg",
    alt: "Flat-lay checklist of plumbing pipe leak fix tools including CPVC fittings, pipe wrench, and PTFE Teflon tape",
  },
  {
    label: "Jaipur Plumber Success Story",
    src: "/blog/jaipur-plumber-success.jpg",
    alt: "Verified Indian plumber holding a smartphone and tool bag",
  },
];

const EDITORIAL_TEAM: Record<string, BlogAuthor> = {
  vikram: {
    name: "Vikram Deshmukh",
    role: "Master Plumbing Instructor & Technical Editor",
    bio: "18+ years of residential and commercial plumbing experience across Pune, Mumbai, and Bengaluru. Leads hands-on CPVC, concealed-line, and pressure-testing training modules at Plumber Guru.",
    initials: "VD",
    city: "Pune",
    experience: "18+ yrs",
  },
  ananya: {
    name: "Ananya Verma",
    role: "Community & Stories Editor",
    bio: "Documents real career journeys of certified plumbers across Tier-1, Tier-2, and Tier-3 Indian cities, focusing on business growth, GST billing, and customer trust.",
    initials: "AV",
    city: "Jaipur",
    experience: "8+ yrs",
  },
  editorial: {
    name: "Plumber Guru Editorial",
    role: "Technical & Field Editorial Team",
    bio: "Practical guides, standards checklists, and platform updates reviewed by certified Indian master plumbers.",
    initials: "PG",
    city: "India",
    experience: "15+ yrs",
  },
};

export const EDITORIAL_AUTHORS: BlogAuthor[] = Object.values(EDITORIAL_TEAM);

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: "bp-1",
    title: "10 Pipe Leak Fixes Every Plumber Should Know: Complete Field Guide",
    slug: "10-pipe-leak-fixes-every-plumber-should-know",
    excerpt:
      "A step-by-step field manual covering 10 reliable pipe leak fix techniques for CPVC, UPVC, GI, and PPR plumbing lines in Indian homes—complete with cure times, tool checklists, and pressure-testing rules.",
    language: "English",
    status: "published",
    featured: true,
    views: 14820,
    publishedDate: "28 May 2025",
    publishedAt: "2025-05-28T09:00:00+05:30",
    updatedAt: "2026-12-09T10:30:00+05:30",
    readTimeMinutes: 8,
    category: "Tips",
    tags: [
      "Pipe Leak Fix",
      "CPVC Repair",
      "UPVC Plumbing",
      "GI Pipe Maintenance",
      "Bathroom Plumbing",
      "Pressure Testing",
    ],
    author: EDITORIAL_TEAM.vikram,
    featuredImage: {
      src: "/blog/pipe-leak-fixes-hero.jpg",
      alt: "Certified Indian plumber performing a brass and CPVC pipe leak fix beneath a bathroom sink using a pipe wrench and PTFE Teflon tape",
      width: 1344,
      height: 756,
      caption:
        "Inspecting and sealing a bathroom supply joint during a pipe leak fix with PTFE Teflon tape and calibrated wrench torque.",
    },
    metaTitle: "10 Pipe Leak Fixes Every Plumber Should Know | Plumber Guru",
    metaDescription:
      "Learn 10 proven pipe leak fix methods for CPVC, UPVC, GI & PPR pipes. Step-by-step repair guide, tool checklist, and pressure test tips for Indian plumbers.",
    focusKeyword: "pipe leak fix",
    secondaryKeywords: [
      "CPVC pipe leak repair",
      "UPVC solvent cement joint",
      "GI pipe leak fix",
      "concealed pipe leak detection India",
      "plumbing leak repair tips",
      "Teflon tape angle valve leak",
    ],
    keyTakeaways: [
      "Always isolate the main gate valve, drain residual line pressure, and dry pipe surfaces completely before applying any solvent cement or sealant.",
      "Match the repair method to the pipe material: yellow/orange CPVC cement for hot-and-cold CPVC lines, heavy-duty UPVC cement for cold water, and PTFE + hemp or union replacements for GI pipes.",
      "Respect solvent cement cure times—rushing water back into a fresh CPVC joint causes 60% of repeat callback leaks.",
      "Finish every permanent pipe leak fix with a 15-minute visual and pressure check before handing the site back to the homeowner.",
    ],
    sections: [
      {
        id: "why-pipe-leak-fixes-fail",
        heading: "Why Most Quick Pipe Leak Fixes Fail on Indian Job Sites",
        paragraphs: [
          "Every experienced plumber in India knows the cost of a callback. A dripping bathroom supply line or a weeping overhead tank outlet might look like a five-minute job, yet temporary epoxy putty or rushed solvent joints often fail within weeks—damaging wall paint, wasting thousands of litres of water, and eroding customer trust.",
          "Mastering the right pipe leak fix for each pipe material—whether modern CPVC and PPR in new apartments or ageing GI lines in older societies—separates a trusted professional from a handyman. Below are the 10 field-tested fixes you can rely on across residential and commercial plumbing calls.",
        ],
        callout: {
          type: "checklist",
          title: "3-Step Prep Before Any Pipe Leak Fix",
          body: "1) Shut off the isolation valve or overhead tank outlet. 2) Open the lowest tap on the line to drain standing water completely. 3) Wipe the pipe exterior and interior bone-dry with a clean cotton cloth before cutting, taping, or cementing.",
        },
      },
      {
        id: "essential-tools-and-materials",
        heading: "Essential Tools & Fittings to Carry in Your Leak-Repair Kit",
        paragraphs: [
          "Arriving prepared lets you complete most residential pipe leak fix jobs in a single visit instead of making repeated trips to the hardware store. Keep these high-use consumables stocked in your service bag:",
        ],
        bullets: [
          "Ratchet PVC/CPVC pipe cutter and deburring chamfer tool for clean, square 90-degree cuts.",
          "ISI-certified CPVC (hot & cold) and UPVC solvent cement in fresh, sealed tins—never use thickened, half-dried cement.",
          "High-density white PTFE Teflon tape (at least 0.1 mm thickness) for threaded brass and GI joints.",
          "Repair couplings (slip couplings without an internal stop), brass MTA/FTA adapters, and stainless-steel EPDM repair clamps.",
          "10-inch and 14-inch pipe wrenches, adjustable spanner, spirit level, and a hand-held hydrostatic pressure pump for concealed lines.",
        ],
        image: {
          src: "/blog/pipe-leak-tools-checklist.jpg",
          alt: "Flat-lay checklist of plumbing pipe leak fix tools including CPVC fittings, adjustable pipe wrench, PTFE Teflon tape, brass union, and stainless clamps",
          width: 1344,
          height: 756,
          caption:
            "A well-organized leak-repair kit ensures faster first-visit resolution and cleaner, longer-lasting joints.",
        },
      },
      {
        id: "cpvc-and-upvc-solvent-fixes",
        heading: "Fixes 1–3: CPVC & UPVC Pipe Leak Repairs",
        paragraphs: [
          "CPVC and UPVC account for the majority of modern Indian domestic plumbing. Because these pipes rely on chemical fusion (solvent welding) rather than glue, cleanliness and cure time determine whether the joint lasts 20 years or leaks tomorrow.",
        ],
        bullets: [
          "1. Cut-and-Replace with a Slip Coupling (Permanent CPVC/UPVC Fix): For pinhole cracks or hairline splits, cut out the damaged section cleanly, chamfer the pipe edges, apply primer and matching solvent cement evenly to both pipe and socket, push in with a quarter-turn twist, and hold firmly for 30 seconds.",
          "2. Fixing a Weeping Solvent Socket Joint: Never smear extra solvent cement over the outside of an existing leaking collar—it rarely seals under pump pressure. Cut 2 inches behind the faulty elbow or tee and rebuild the section using a union or two slip couplings.",
          "3. Sealing Threaded Brass CPVC Adapters (MTA/FTA): Over-tightening a metal fitting into a plastic female thread cracks the hub. Wrap 5–7 clockwise turns of dense PTFE tape on the male thread, hand-tighten first, and add only 1 to 1.5 wrench turns.",
        ],
        callout: {
          type: "warning",
          title: "Never Mix UPVC Cement on Hot-Water CPVC Lines",
          body: "Standard UPVC solvent cement softens above 50°C and fails rapidly on geyser and solar hot-water lines. Always use dedicated yellow or orange CPVC solvent cement rated for up to 82°C.",
        },
      },
      {
        id: "gi-and-ppr-pipe-fixes",
        heading: "Fixes 4–6: GI & PPR Pipe Leak Repairs",
        paragraphs: [
          "Older bungalows, industrial risers, and high-pressure booster lines frequently use galvanized iron (GI) or heat-fused PPR pipes. Each requires a different mechanical or thermal repair strategy.",
        ],
        bullets: [
          "4. Stainless-Steel EPDM Repair Clamp for GI Pinholes: When a straight GI riser develops a small corrosion pinhole and full re-piping is scheduled later, wire-brush loose rust, wrap a heavy-duty rubber-lined stainless clamp centered over the pinhole, and torque bolts evenly.",
          "5. Replacing Corroded GI Sections with a GI Union: For heavily rusted threads or split elbows, cut the pipe cleanly, thread both ends with a ratchet die stock (or transition to CPVC using a brass union adapter), apply PTFE tape plus a thin coat of thread sealant, and reconnect with a 3-piece union.",
          "6. Re-Fusing a Leaking PPR Thermal Joint: PPR joints cannot be patched with solvent cement. Cut out the leaking fitting, preheat the fusion die to 260°C, heat the pipe and new fitting simultaneously for the diameter-specified seconds, join straight without twisting, and let cool undisturbed.",
        ],
      },
      {
        id: "valves-traps-and-tanks",
        heading: "Fixes 7–9: Angle Valves, Sink Traps & Overhead Tank Outlets",
        paragraphs: [
          "More than half of everyday domestic calls involve fixtures and storage connections rather than straight pipe runs. Fixing these cleanly builds instant homeowner confidence.",
        ],
        bullets: [
          "7. Angle Valve & Bib Cock Wall-Thread Leak: Turn off the bathroom control valve, unscrew the valve carefully without stressing the concealed brass elbow, clean old tape and mineral scale from the internal threads, apply 8–10 tight clockwise wraps of PTFE tape, and align upright without backing off.",
          "8. Kitchen Sink P-Trap & Bottle Trap Drip: Disassemble the slip-nut collar, flush grease buildup, inspect the bevelled rubber washer for cracks or flattening, seat the washer with the tapered edge facing the fitting, and hand-tighten firmly—avoid metal wrenches on PVC trap nuts.",
          "9. Overhead Water Tank Bulkhead (Tank Nipple) Leak: Drain below the outlet level, inspect the tank wall for hairline stress cracks, install dual food-grade EPDM rubber gaskets (inside and outside the tank wall), tighten the locknut snugly without warping the HDPE wall, and add a flexible union right after the gate valve to absorb pump vibration.",
        ],
      },
      {
        id: "concealed-wall-leaks-and-pressure-test",
        heading: "Fix 10: Diagnosing & Fixing Concealed Wall Leaks Without Extra Tile Damage",
        paragraphs: [
          "Damp patches behind bathroom tiles are the trickiest leak calls because unnecessary tile breaking upsets homeowners and inflates costs. Before picking up a chisel, isolate hot and cold lines separately and run a hydrostatic pressure test.",
          "Attach a manual pressure test pump to a shower or geyser point, pressurize the closed circuit to 1.5× normal working pressure (typically 4–6 bar for domestic lines), and watch the gauge for 15 minutes. A steady drop pinpoints which branch is leaking—often a loose shower mixer extension nipple or an improperly seated concealed diverter cartridge that can be fixed through the faceplate without breaking a single tile.",
        ],
        callout: {
          type: "tip",
          title: "Pro Tip: Photograph Every Concealed Repair Before Plastering",
          body: "Show the homeowner the pressure gauge holding steady for 15–20 minutes and snap a photo of the newly cemented pipe routing. It protects your reputation and helps future maintenance avoid drilling into pipes.",
        },
      },
      {
        id: "quick-reference-comparison-table",
        heading: "Quick Reference Chart: Best Pipe Leak Fix by Material & Cure Time",
        paragraphs: [
          "Save or bookmark this field reference table to pick the safest permanent repair and cure time before turning the water supply back on:",
        ],
        table: {
          caption: "Pipe leak fix selection matrix for Indian residential plumbing",
          headers: [
            "Pipe / Joint Type",
            "Common Leak Cause",
            "Recommended Permanent Fix",
            "Minimum Cure / Set Time",
          ],
          rows: [
            [
              "CPVC (Hot & Cold)",
              "Hairline crack or dry solvent joint",
              "Cut section + CPVC slip coupling & CPVC solvent cement",
              "1–2 hrs (cold), 6 hrs (hot water)",
            ],
            [
              "UPVC (Cold Supply)",
              "Impact crack or poor chamfering",
              "Cut section + UPVC repair coupling & heavy-duty cement",
              "1–2 hrs before full pressure",
            ],
            [
              "GI (Galvanized Iron)",
              "Rust pinhole or corroded threads",
              "Replace length with GI union or brass-to-CPVC transition",
              "Immediate after torque check",
            ],
            [
              "PPR (Thermal Fusion)",
              "Misaligned or under-heated weld",
              "Cut & re-fuse new fitting at 260°C (no twisting)",
              "15–30 mins full cool-down",
            ],
            [
              "Angle Valve / Bib Cock",
              "Worn PTFE tape or backed-off thread",
              "Clean thread + 8–10 wraps high-density PTFE tape",
              "Immediate",
            ],
            [
              "Overhead Tank Outlet",
              "Hardened gasket or unsupported valve",
              "Replace tank nipple + dual EPDM washers + outlet union",
              "Immediate (test at full tank)",
            ],
          ],
        },
      },
    ],
    faqs: [
      {
        question: "How long should I wait after a CPVC pipe leak fix before turning on water?",
        answer:
          "For standard 1/2-inch to 1-inch residential CPVC pipes in Indian ambient temperatures (20°C–40°C), wait at least 1 to 2 hours before restoring cold-water pressure and up to 6 hours before running hot water from a geyser or solar heater.",
      },
      {
        question: "Is M-Seal or epoxy putty a permanent pipe leak fix?",
        answer:
          "No. Epoxy putty is strictly a short-term emergency stopgap for low-pressure drips until the water can be shut off. Under overhead tank or booster pump pressure, thermal expansion causes putty patches to separate—always replace the damaged section with a proper coupling, union, or gasket.",
      },
      {
        question: "How many wraps of PTFE Teflon tape should be used on a 1/2-inch brass fitting?",
        answer:
          "Use 6 to 10 smooth, clockwise wraps of high-density white PTFE tape (minimum 0.1 mm thickness) starting one thread back from the pipe end so loose tape shreds never enter angle valves or aerators.",
      },
      {
        question: "How can I check if a concealed bathroom pipe is leaking without breaking tiles?",
        answer:
          "Close all outlets, isolate the hot and cold circuits independently, and pressurize each line with a manual hydrostatic test pump to 4–6 bar. If the gauge drops within 15 minutes while all visible taps and diverter cartridges are dry, the leak is inside the wall.",
      },
      {
        question: "Can I join a leaking old GI pipe directly to a new CPVC line?",
        answer:
          "Yes. Use a brass-threaded CPVC Male or Female Threaded Adapter (MTA/FTA) or a brass transition union with PTFE tape on the GI threads. Never thread plastic directly onto rusted GI without a brass insert.",
      },
    ],
    hasFeaturedImage: true,
    hasImageAlt: true,
  },
  {
    id: "bp-2",
    title: "Jaipur Plumber Earns ₹50,000/Month Using Plumber Guru",
    slug: "jaipur-plumber-success-story",
    excerpt:
      "How Rajesh Sharma transformed irregular daily-wage plumbing work in Jaipur into a ₹50,000+ monthly business using verified credentials, digital GST bills, and steady repeat referrals.",
    language: "Hindi",
    status: "published",
    featured: false,
    views: 12340,
    publishedDate: "20 May 2025",
    publishedAt: "2025-05-20T09:00:00+05:30",
    updatedAt: "2026-12-01T11:00:00+05:30",
    readTimeMinutes: 5,
    category: "Success Story",
    tags: [
      "Plumber Success Story",
      "Jaipur Plumber",
      "GST Invoice",
      "Plumber Certification",
      "Business Growth",
    ],
    author: EDITORIAL_TEAM.ananya,
    featuredImage: {
      src: "/blog/jaipur-plumber-success.jpg",
      alt: "Verified Jaipur plumber Rajesh Sharma holding a smartphone and tool bag after growing his plumbing income with Plumber Guru",
      width: 1344,
      height: 756,
      caption:
        "Rajesh Sharma in Jaipur—from waiting at local hardware shops to managing direct verified residential bookings.",
    },
    metaTitle: "Jaipur Plumber Earns ₹50,000/Month: Real Success Story",
    metaDescription:
      "Discover how a Jaipur plumber boosted monthly income to ₹50,000 using Plumber Guru training, verified certification, GST invoicing, and repeat bookings.",
    focusKeyword: "plumber success",
    secondaryKeywords: [
      "Jaipur plumber income",
      "plumber business India",
      "verified plumber badge",
      "Plumber Guru success story",
    ],
    keyTakeaways: [
      "Completing profile verification and certification immediately increased customer trust and reduced price haggling.",
      "Sending clean digital quotations and GST invoices helped win society maintenance contracts across Vaishali Nagar and Malviya Nagar.",
      "Upskilling in concealed diverter installation and pressure-pump setup doubled average ticket size per visit.",
    ],
    sections: [
      {
        id: "the-early-struggle",
        heading: "From Waiting Outside Hardware Shops to Consistent Monthly Earnings",
        paragraphs: [
          "Two years ago, 32-year-old Rajesh Sharma spent his mornings waiting outside hardware stores in Jaipur hoping for walk-in repair calls. On slow weeks he earned barely ₹4,000, and customers frequently negotiated rates down because he had no formal credentials or written estimates.",
          "Everything shifted when Rajesh registered on Plumber Guru, completed two free Hindi skill-upgrade modules on modern concealed bathroom fittings, and earned his Verified Plumber badge. This plumber success journey proves that skill plus professionalism unlocks steady income.",
        ],
      },
      {
        id: "three-changes-that-doubled-income",
        heading: "3 Practical Habits That Took Rajesh to ₹50,000/Month",
        paragraphs: [
          "Rather than chasing more low-margin tap repairs, Rajesh adopted three simple workflow habits available right inside the Plumber Guru platform:",
        ],
        bullets: [
          "Transparent Digital Quotations: Before starting work, Rajesh shares an itemized material and labour estimate on WhatsApp using the Plumber Guru Tools suite—eliminating payment disputes.",
          "Certified Specialization: After completing concealed diverter and solar water heater training videos in Hindi, he started taking higher-value renovation jobs.",
          "Follow-up & Society Referrals: Sending neat PDF invoices with his verified contact card turned single-home visits into repeat referrals across three apartment societies in Jaipur.",
        ],
        callout: {
          type: "tip",
          title: "Rajesh's Advice for Fellow Plumbers",
          body: "“Pehle customers bharosa nahi karte the aur bill par behas hoti thi. Ab verified profile aur proper estimate dikhate hi kaam confirm ho jata hai.”",
        },
      },
    ],
    faqs: [
      {
        question: "How much does it cost to register as a plumber on Plumber Guru?",
        answer:
          "Registration on Plumber Guru is 100% free. Plumbers can create a verified profile, access Hindi and regional training videos, and use digital invoice and material calculator tools at no cost.",
      },
      {
        question: "Does a plumber certification badge really help get more bookings?",
        answer:
          "Yes. Homeowners and apartment societies strongly prefer verified, certified technicians for concealed bathroom work, geyser fittings, and booster pump installations—leading to better rates and repeat referrals.",
      },
    ],
    hasFeaturedImage: true,
    hasImageAlt: true,
  },
  {
    id: "bp-3",
    title: "Best Water Heater Brands in India 2025",
    slug: "best-water-heater-brands-india-2025",
    excerpt:
      "A plumber's comparison of top storage and instant geyser brands in India based on heating element durability, hard-water scaling resistance, and spare parts availability.",
    language: "English",
    status: "draft",
    views: 0,
    publishedDate: "—",
    readTimeMinutes: 6,
    category: "Product Review",
    tags: ["Water Heater", "Geyser Brands", "Product Review"],
    author: EDITORIAL_TEAM.vikram,
    metaTitle: "Water Heater",
    metaDescription: "Review.",
    focusKeyword: "water heater",
    secondaryKeywords: ["best geyser India", "plumber water heater guide"],
    keyTakeaways: [],
    sections: [],
    faqs: [],
    hasFeaturedImage: false,
    hasImageAlt: false,
  },
  {
    id: "bp-4",
    title: "Plumber Guru Launches Kannada Training Videos",
    slug: "plumber-guru-kannada-training-launch",
    excerpt:
      "Plumber Guru expands regional-language plumbing education with step-by-step Kannada training modules tailored for plumbers across Karnataka.",
    language: "English",
    status: "scheduled",
    views: 0,
    publishedDate: "5 Jun 2025",
    publishedAt: "2025-06-05T09:00:00+05:30",
    readTimeMinutes: 4,
    category: "News",
    tags: ["Kannada Training", "Platform News", "South India"],
    author: EDITORIAL_TEAM.ananya,
    metaTitle: "Kannada Training Videos Launch | Plumber Guru",
    metaDescription:
      "Plumber Guru expands training content with Kannada-language plumbing tutorials for South India.",
    focusKeyword: "kannada training",
    secondaryKeywords: ["Kannada plumber training", "Karnataka plumbers"],
    keyTakeaways: [],
    sections: [],
    faqs: [],
    hasFeaturedImage: true,
    hasImageAlt: true,
  },
];

export function getPublishedBlogPosts(): BlogArticle[] {
  return BLOG_ARTICLES.filter((post) => post.status === "published").sort((a, b) => {
    const aTime = a.updatedAt ? Date.parse(a.updatedAt) : a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const bTime = b.updatedAt ? Date.parse(b.updatedAt) : b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return bTime - aTime;
  });
}

export function getBlogPostBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((post) => post.slug === slug);
}

export function getRelatedBlogPosts(currentSlug: string, limit = 2): BlogArticle[] {
  return getPublishedBlogPosts()
    .filter((post) => post.slug !== currentSlug)
    .slice(0, limit);
}

export function getArticlePlainText(article: BlogArticle): string {
  const parts: string[] = [
    article.title,
    article.excerpt,
    article.content ?? "",
    ...article.keyTakeaways,
    ...article.sections.flatMap((section) => [
      section.heading,
      ...section.paragraphs,
      ...(section.bullets ?? []),
      section.callout ? `${section.callout.title} ${section.callout.body}` : "",
    ]),
    ...article.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ];
  return parts.filter(Boolean).join(" ");
}

export function getArticleWordCount(article: BlogArticle): number {
  const text = getArticlePlainText(article)
    .replace(/[#*_`>\-|[\]()]/g, " ")
    .trim();
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

export function slugifyBlog(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function estimateReadTimeMinutes(text: string): number {
  const clean = text.replace(/[#*_`>\-|[\]()]/g, " ").trim();
  if (!clean) return 1;
  const words = clean.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function authorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function sectionsToHtml(sections: BlogSection[]): string {
  if (!sections.length) return "";
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  return sections
    .map((section) => {
      const parts: string[] = [`<h2>${esc(section.heading)}</h2>`];
      for (const p of section.paragraphs) {
        parts.push(`<p>${esc(p)}</p>`);
      }
      if (section.bullets?.length) {
        parts.push(
          `<ul>${section.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`
        );
      }
      if (section.image) {
        parts.push(
          `<p><img src="${esc(section.image.src)}" alt="${esc(section.image.alt)}" /></p>`
        );
      }
      if (section.callout) {
        parts.push(
          `<blockquote><strong>${esc(section.callout.title)}:</strong> ${esc(section.callout.body)}</blockquote>`
        );
      }
      if (section.table) {
        const head = `<thead><tr>${section.table.headers
          .map((h) => `<th>${esc(h)}</th>`)
          .join("")}</tr></thead>`;
        const body = `<tbody>${section.table.rows
          .map(
            (r) =>
              `<tr>${r.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`
          )
          .join("")}</tbody>`;
        parts.push(`<table>${head}${body}</table>`);
      }
      return parts.join("\n");
    })
    .join("\n\n");
}

export function sectionsToMarkdown(sections: BlogSection[]): string {
  if (!sections.length) return "";
  return sections
    .map((section) => {
      const blocks: string[] = [`## ${section.heading}`];
      for (const p of section.paragraphs) {
        blocks.push(p);
      }
      if (section.bullets?.length) {
        blocks.push(section.bullets.map((b) => `- ${b}`).join("\n"));
      }
      if (section.image) {
        blocks.push(`![${section.image.alt}](${section.image.src})`);
      }
      if (section.callout) {
        blocks.push(`> **${section.callout.title}:** ${section.callout.body}`);
      }
      if (section.table) {
        const headerRow = `| ${section.table.headers.join(" | ")} |`;
        const sepRow = `| ${section.table.headers.map(() => "---").join(" | ")} |`;
        const bodyRows = section.table.rows
          .map((row) => `| ${row.join(" | ")} |`)
          .join("\n");
        blocks.push(`${headerRow}\n${sepRow}\n${bodyRows}`);
      }
      return blocks.join("\n\n");
    })
    .join("\n\n");
}

export function extractMarkdownHeadings(
  markdown: string
): { id: string; label: string }[] {
  if (!markdown) return [];
  const headings: { id: string; label: string }[] = [];
  const seen = new Map<string, number>();
  const lines = markdown.split(/\r?\n/);
  let inCodeBlock = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;
    const match = /^##\s+(.+?)\s*#*$/.exec(line);
    if (match) {
      const label = match[1].replace(/[*_`]/g, "").trim();
      const baseId = slugifyBlog(label) || `section-${headings.length + 1}`;
      const count = seen.get(baseId) ?? 0;
      seen.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
      headings.push({ id, label });
    }
  }
  return headings;
}

export type BlogSeoStatus = "good" | "warning" | "poor";

export function computeBlogSeoHealth(fields: {
  title: string;
  excerpt?: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  content: string;
  imageAlt: string;
  hasFeaturedImage?: boolean;
}): {
  score: BlogSeoStatus;
  percentage: number;
  checks: { label: string; detail: string; status: BlogSeoStatus }[];
} {
  const kw = fields.focusKeyword.trim().toLowerCase();
  const titleLower = fields.title.toLowerCase();
  const contentLower = fields.content.toLowerCase();
  const words = fields.content
    .replace(/[#*_`>\-|[\]()]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const pick = (good: boolean, ok: boolean): BlogSeoStatus =>
    good ? "good" : ok ? "warning" : "poor";

  const checks: { label: string; detail: string; status: BlogSeoStatus }[] = [
    {
      label: "Meta title length",
      detail: `${fields.metaTitle.trim().length}/60 chars (ideal 45–60)`,
      status: pick(
        fields.metaTitle.trim().length >= 45 && fields.metaTitle.trim().length <= 65,
        fields.metaTitle.trim().length >= 25 && fields.metaTitle.trim().length <= 75
      ),
    },
    {
      label: "Meta description length",
      detail: `${fields.metaDescription.trim().length}/160 chars (ideal 130–160)`,
      status: pick(
        fields.metaDescription.trim().length >= 130 &&
          fields.metaDescription.trim().length <= 165,
        fields.metaDescription.trim().length >= 80 &&
          fields.metaDescription.trim().length <= 185
      ),
    },
    {
      label: "Focus keyword usage",
      detail: kw ? `Checking "${fields.focusKeyword.trim()}"` : "Add a focus keyword",
      status: pick(
        kw.length > 0 && (contentLower.includes(kw) || titleLower.includes(kw)),
        kw.length > 0 &&
          (contentLower.includes(kw.split(" ")[0]) || titleLower.includes(kw.split(" ")[0]))
      ),
    },
    {
      label: "Featured image & alt text",
      detail: fields.imageAlt.trim().length >= 10 ? "Alt text looks descriptive" : "Add descriptive alt text",
      status: pick(
        (fields.hasFeaturedImage ?? true) && fields.imageAlt.trim().length >= 10,
        fields.imageAlt.trim().length >= 3
      ),
    },
    {
      label: "Article depth",
      detail: `${words} words (300+ recommended)`,
      status: pick(words >= 300, words >= 120),
    },
  ];

  const points = checks.reduce(
    (sum, c) => sum + (c.status === "good" ? 1 : c.status === "warning" ? 0.5 : 0),
    0
  );
  const percentage = Math.round((points / checks.length) * 100);
  const poor = checks.filter((c) => c.status === "poor").length;
  const warning = checks.filter((c) => c.status === "warning").length;
  const score: BlogSeoStatus =
    percentage >= 80 && poor === 0
      ? "good"
      : percentage >= 50 || (poor <= 1 && warning >= 1)
        ? "warning"
        : "poor";

  return { score, percentage, checks };
}
