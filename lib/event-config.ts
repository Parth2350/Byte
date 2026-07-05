/**
 * ──────────────────────────────────────────────────────────────
 *  BYTE — Single source of truth for all event content.
 *  Edit ANYTHING about the event here (dates, prizes, sponsors,
 *  FAQ, timeline). The whole landing page reads from this file.
 * ──────────────────────────────────────────────────────────────
 */

export const EVENT = {
  name: "BYTE",
  tagline: "Hack The Future",
  organizer: "ByteBraniacs",
  subtitle:
    "Join the biggest innovation challenge of our college and build solutions that matter.",
  edition: "2026",

  // The countdown timer counts down to this ISO datetime.
  startDate: "2026-08-14T09:00:00+05:30",
  endDate: "2026-08-16T18:00:00+05:30",
  venue: "Main Auditorium & Innovation Lab, Campus",
  registrationDeadline: "2026-08-01T23:59:00+05:30",

  maxTeamSize: 3,
  contactEmail: "hackathon@bytebraniacs.com",
  socials: {
    instagram: "https://instagram.com/bytebraniacs",
    twitter: "https://twitter.com/bytebraniacs",
    github: "https://github.com/bytebraniacs",
    discord: "https://discord.gg/bytebraniacs",
    linkedin: "https://linkedin.com/company/bytebraniacs",
  },
} as const;

export const STATS = [
  { label: "Prize Pool", value: "₹1,00,000", icon: "Trophy" },
  { label: "Participants", value: "1,200+", icon: "Users" },
  { label: "Sponsors", value: "15+", icon: "Building2" },
  { label: "Mentors", value: "30+", icon: "Lightbulb" },
] as const;

export const DOMAINS = [
  { id: "AI", label: "Artificial Intelligence", icon: "BrainCircuit" },
  { id: "WEB", label: "Web Development", icon: "Globe" },
  { id: "APP", label: "App Development", icon: "Smartphone" },
  { id: "CYBER", label: "Cyber Security", icon: "ShieldCheck" },
  { id: "CLOUD", label: "Cloud Computing", icon: "Cloud" },
  { id: "BLOCKCHAIN", label: "Blockchain", icon: "Boxes" },
  { id: "UIUX", label: "UI / UX Design", icon: "Palette" },
] as const;

export const TIMELINE = [
  { day: "Day 1", title: "Registration", desc: "Sign up solo or with your squad. Build your profile and earn your first ByteCoins.", date: "Aug 1" },
  { day: "Day 2", title: "Team Formation", desc: "Smart matching pairs solo hackers into teams of three by skill & domain.", date: "Aug 5" },
  { day: "Day 3", title: "Hackathon Starts", desc: "Problem statements drop. 36 hours on the clock. Let the building begin.", date: "Aug 14" },
  { day: "Day 4", title: "Mentorship", desc: "1:1 sessions with industry mentors to sharpen your idea and code.", date: "Aug 15" },
  { day: "Day 5", title: "Final Evaluation", desc: "Demo your project to the judges. Live Q&A and scoring rounds.", date: "Aug 16" },
  { day: "Day 6", title: "Winner Announcement", desc: "Prizes, certificates, and ByteCoin payouts. Glory awaits.", date: "Aug 16" },
] as const;

export const PRIZES = [
  { rank: "1st", title: "Champion", amount: "₹50,000", perks: ["₹50,000 cash", "5,000 ByteCoins", "Internship interviews", "Winner trophy"], highlight: true },
  { rank: "2nd", title: "Runner Up", amount: "₹30,000", perks: ["₹30,000 cash", "3,000 ByteCoins", "Mentor swag kit"], highlight: false },
  { rank: "3rd", title: "Second Runner Up", amount: "₹20,000", perks: ["₹20,000 cash", "2,000 ByteCoins", "Certificates"], highlight: false },
] as const;

export const SPECIAL_AWARDS = [
  { title: "Best Innovation", desc: "Most original idea", icon: "Rocket" },
  { title: "Best UI / UX", desc: "Most beautiful build", icon: "Palette" },
  { title: "Best AI Project", desc: "Smartest use of AI", icon: "BrainCircuit" },
  { title: "Best Social Impact", desc: "Tech for good", icon: "HeartHandshake" },
] as const;

export const SPONSORS = [
  { name: "NeonCloud", tier: "Title", logo: "https://ui-avatars.com/api/?name=Neon+Cloud&background=0a1812&color=00e676&bold=true&size=128" },
  { name: "QuantumPay", tier: "Platinum", logo: "https://ui-avatars.com/api/?name=Quantum+Pay&background=0a1812&color=a3e635&bold=true&size=128" },
  { name: "ByteForge", tier: "Platinum", logo: "https://ui-avatars.com/api/?name=Byte+Forge&background=0a1812&color=14b8a6&bold=true&size=128" },
  { name: "Hyperion AI", tier: "Gold", logo: "https://ui-avatars.com/api/?name=Hyperion+AI&background=0a1812&color=2dd4bf&bold=true&size=128" },
  { name: "StackWave", tier: "Gold", logo: "https://ui-avatars.com/api/?name=Stack+Wave&background=0a1812&color=a3e635&bold=true&size=128" },
  { name: "DevMatrix", tier: "Silver", logo: "https://ui-avatars.com/api/?name=Dev+Matrix&background=0a1812&color=00e676&bold=true&size=128" },
  { name: "CipherLabs", tier: "Silver", logo: "https://ui-avatars.com/api/?name=Cipher+Labs&background=0a1812&color=a3e635&bold=true&size=128" },
  { name: "PixelPeak", tier: "Community", logo: "https://ui-avatars.com/api/?name=Pixel+Peak&background=0a1812&color=14b8a6&bold=true&size=128" },
] as const;

export const FAQS = [
  { q: "Who can participate in BYTE?", a: "Any college student with a valid student ID can participate. Whether you're a first-year or final-year, beginner or pro — everyone is welcome." },
  { q: "Do I need a team to register?", a: "No! You can register solo, as a duo, or as a full team of three. If you register alone or as a duo, our Smart Team Matching engine will pair you with compatible hackers to form a team of three." },
  { q: "What is the maximum team size?", a: "Teams can have a maximum of 3 members. Our matching system always forms teams of exactly three." },
  { q: "How does team matching work?", a: "Our matching engine scores every possible pairing from 0–100 based on skills, domain preference, college, experience and interests. Admins review and approve suggestions, then all members confirm before a team becomes official." },
  { q: "What are ByteCoins?", a: "ByteCoins are our platform reward currency. Earn them by registering, completing your profile, sharing the event, referring friends, attending workshops, and helping with ByteBraniacs marketing. Redeem them for swag, perks and leaderboard glory." },
  { q: "Is there a registration fee?", a: "No, BYTE is completely free to participate in, thanks to our amazing sponsors." },
  { q: "What should I bring?", a: "Your laptop, charger, student ID, and your best ideas. Food, internet and plenty of caffeine are on us." },
  { q: "Will I get a certificate?", a: "Yes — every participant receives a verifiable digital certificate. Winners, mentors and judges receive special certificates." },
] as const;

/** ByteCoins earning rules — surfaced on the landing page and enforced in lib/bytecoins.ts */
export const BYTECOIN_RULES = [
  { action: "Complete registration", coins: 100, key: "REGISTER" },
  { action: "Finish your profile (skills, resume, links)", coins: 150, key: "PROFILE_COMPLETE" },
  { action: "Refer a friend who registers", coins: 200, key: "REFERRAL" },
  { action: "Share BYTE on social media (tag ByteBraniacs)", coins: 120, key: "SOCIAL_SHARE" },
  { action: "Attend a pre-hackathon workshop", coins: 80, key: "WORKSHOP" },
  { action: "Help with ByteBraniacs marketing task", coins: 250, key: "MARKETING_TASK" },
  { action: "Submit your project on time", coins: 300, key: "SUBMISSION" },
] as const;

export type ByteCoinAction = (typeof BYTECOIN_RULES)[number]["key"];

export const NAV_LINKS = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/about" },
  { label: "Timeline", href: "/#timeline" },
  { label: "Prizes", href: "/#prizes" },
  { label: "ByteCoins", href: "/#bytecoins" },
  { label: "Sponsors", href: "/#sponsors" },
  { label: "FAQ", href: "/#faq" },
] as const;
