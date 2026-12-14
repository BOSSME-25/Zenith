import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/Section";
import { ApplicationConversion } from "@/components/ApplicationConversion";
import { PUBLIC_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Application received",
  description: "Thank you for applying to Zenith College and Career Prep.",
  robots: { index: false, follow: false },
};

/**
 * Where Cognito sends applicants after they submit (set in the form's
 * confirmation settings: redirect to https://www.zenithccprep.org/apply/thank-you).
 * Its only job beyond thanking the family is to count a completed application
 * for the ads, which happens only for a visit that came from the application
 * (see ApplicationConversion). It is not linked from the site, is left out of
 * the sitemap, and is kept out of search results.
 */
export default function ApplicationReceivedPage() {
  return (
    <>
      <ApplicationConversion />
      <Section
        titleAs="h1"
        eyebrow="Application received"
        title="Thank you for applying to Zenith."
        description="Your application to Zenith College and Career Prep has been submitted. We will be in touch about next steps."
        bg="white"
      >
        <p className="text-midnight-75">
          Questions? Email{" "}
          <a
            href={`mailto:${PUBLIC_EMAIL}`}
            className="font-semibold text-eventide underline underline-offset-2 hover:text-midnight"
          >
            {PUBLIC_EMAIL}
          </a>
          .
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-12 items-center rounded-full bg-midnight px-8 py-3 text-base font-semibold text-white transition-colors hover:bg-midnight-75"
        >
          Back to the home page
        </Link>
      </Section>
    </>
  );
}
