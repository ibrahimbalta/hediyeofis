import type { Metadata } from "next";
import { SeoLandingTemplate } from "@/components/landing/SeoLandingTemplate";

export const metadata: Metadata = {
  title: "Corporate Secret Santa & Remote Team Gift Exchange Platform",
  description:
    "Run ad-free, GDPR-compliant corporate Secret Santa and year-round office gift exchanges. Zero-knowledge matching, Slack & Teams alerts, remote shipping addresses, and Office TV live draw mode.",
  keywords: [
    "corporate secret santa",
    "office secret santa generator",
    "remote team gift exchange",
    "company gift exchange software",
    "ad-free secret santa for work",
    "Surprillo",
  ],
  alternates: { canonical: "/corporate-secret-santa" },
};

export default function CorporateSecretSantaPage() {
  return (
    <SeoLandingTemplate
      config={{
        lang: "en",
        slug: "/corporate-secret-santa",
        eyebrow: "Enterprise-Ready Corporate Gifting SaaS",
        h1: "Ad-free, zero-knowledge Secret Santa built for modern companies",
        subtitle:
          "Ditch ad-filled raffle websites and messy spreadsheets. Launch your company gift exchange in 3 minutes with cryptographic privacy, Slack & Microsoft Teams notifications, remote shipping addresses, and a live Office TV draw ceremony.",
        primaryCta: "Start Free for 25 Seats",
        secondaryCta: "Try Free Quick Draw",
        trustBadges: [
          "Zero-Knowledge Privacy (Hidden from Admins)",
          "100% Ad-Free · GDPR Compliant",
          "Slack & Microsoft Teams Ready",
        ],
        featuresTitle: "Why People Ops & HR teams switch to Surprillo",
        features: [
          {
            title: "Cryptographic Zero-Knowledge Matching",
            desc: "Matches are locked server-side — not even HR admins can peek. Automatic no-repeat history and custom exclusion pairs built in.",
          },
          {
            title: "Office TV & Zoom Live Draw Ceremony",
            desc: "Cast a big-screen 3-2-1 confetti countdown to your meeting room TV or Zoom call while keeping every single assignment strictly secret.",
          },
          {
            title: "Mystery Envelope 2.0 & Smart Wishlists",
            desc: "Employees unseal a gold-wax digital envelope to reveal their match, hobbies, gift hints, and anonymous chat — no awkward guessing.",
          },
          {
            title: "Bulk Excel/CSV Import & Department Rules",
            desc: "Onboard 25 to 5,000+ employees in seconds with cross-department or same-department matching rules and 5-tier RBAC permissions.",
          },
          {
            title: "Private Remote Shipping Addresses",
            desc: "Distributed teammates enter their delivery address safely inside their wishlist — hidden from HR and unlocked only for their secret giver.",
          },
          {
            title: "Slack & Microsoft Teams Notifications",
            desc: "Automatically post new event announcements and secret draw alerts straight into your team's Slack or Microsoft Teams channels.",
          },
        ],
        useCasesTitle: "Built for 12 months of workplace culture — not just December",
        useCases: [
          "Corporate Secret Santa",
          "Monthly Team Birthdays",
          "New Hire Welcome Gifts",
          "Employee Appreciation",
          "Work Anniversaries",
          "Remote Team Surprises",
        ],
        faqTitle: "Corporate Secret Santa FAQ",
        faqs: [
          {
            q: "Is Surprillo free for small teams?",
            a: "Yes — up to 25 employees are completely free with no credit card required. For larger companies, we offer flexible annual plans and a one-time Single Event Pass.",
          },
          {
            q: "Does Surprillo work for remote and hybrid teams?",
            a: "Absolutely. Remote teammates can securely share their shipping address only with their assigned secret giver, chat anonymously, and join the live Zoom TV draw.",
          },
          {
            q: "Can HR or IT admins see who drew whom?",
            a: "No. Admins can track participation rates and envelope opens in real time, but individual matches remain cryptographically hidden.",
          },
        ],
        bottomBannerTitle: "Launch your company Secret Santa in 3 minutes",
        bottomBannerDesc:
          "Free up to 25 employees, zero ads, official corporate invoicing available. Explore our 50-person live demo in 1 click.",
        bottomBannerCta: "Create Free Workspace",
        backHomeLabel: "Home",
        slogan: "Happiness is shared at the office!",
      }}
    />
  );
}
