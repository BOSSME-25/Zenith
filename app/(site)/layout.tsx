import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { OpeningBadge } from "@/components/OpeningBadge";
import { InterestListCta } from "@/components/InterestListCta";
import { EnrollmentPopup } from "@/components/EnrollmentPopup";
import { JsonLd } from "@/components/JsonLd";
import { MetaPixel } from "@/components/MetaPixel";
import { PUBLIC_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "HighSchool",
  name: SITE_NAME,
  alternateName: ["Zenith Prep", "Zenith CCP"],
  url: SITE_URL,
  logo: `${SITE_URL}/brand/zenith-mark.png`,
  slogan: "Elevating Every Future",
  description:
    "Zenith College and Career Prep is a tuition-free public charter high school in the Maryvale community of Phoenix, Arizona, with early college, STEAM and career pathways. Approved by the Arizona State Board for Charter Schools. Opening with its first class of ninth graders in August 2027.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Phoenix",
    addressRegion: "AZ",
    addressCountry: "US",
  },
  areaServed: "Maryvale, Phoenix, Arizona",
  email: PUBLIC_EMAIL,
  sameAs: ["https://www.instagram.com/zenithcollegeandcareerprep"],
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <JsonLd data={ORGANIZATION_SCHEMA} />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-midnight focus:text-white focus:px-3 focus:py-2 focus:rounded"
      >
        Skip to content
      </a>
      <Header />
      <OpeningBadge />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <InterestListCta />
      <EnrollmentPopup />
      <MetaPixel />
    </div>
  );
}
