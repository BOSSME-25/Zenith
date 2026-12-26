import { Section } from "@/components/Section";
import { MediaConsentForm } from "@/components/forms/MediaConsentForm";

// Shared directly with families (a link or QR code at events), so it is kept
// out of the menu, the sitemap and search results.
export const metadata = {
  title: "Photo and Video Permission",
  description: "Give Zenith College and Career Prep permission to share photos and videos of your scholar.",
  alternates: { canonical: "/photo-permission" },
  robots: { index: false, follow: false },
};

export default function PhotoPermissionPage() {
  return (
    <Section
      eyebrow="Zenith College and Career Prep"
      title="Photo and video permission."
      description="We love sharing moments from Zenith activities and community events. Use this form to tell us whether photos and videos of your scholar can be shared."
      titleAs="h1"
      bg="ion-soft"
    >
      <div className="max-w-3xl rounded-2xl bg-white border border-ion p-6 md:p-10">
        <MediaConsentForm />
      </div>
    </Section>
  );
}
