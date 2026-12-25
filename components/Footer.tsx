import Link from "next/link";
import { Logo } from "./Logo";
import { APPLICATION_URL, INTEREST_LIST_HREF } from "@/lib/enrollment";
import { ApplyLink } from "./ApplyLink";
import { PUBLIC_EMAIL, SHOW_COMETS } from "@/lib/site";

function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function LinkedInIcon({ size = 18 }: { size?: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const FOOTER_LINKS = [
  { href: "/our-story", label: "Our Story" },
  { href: "/our-leadership", label: "Our Leadership" },
  { href: "/faq", label: "FAQ" },
  { href: "/updates", label: "Updates" },
  { href: "/events", label: "Events" },
  { href: "/newsletter", label: "Newsletter" },
  ...(SHOW_COMETS ? [{ href: "/alumni", label: "Comets" }] : []),
  { href: "/public-meetings", label: "Public Meetings" },
  { href: "/get-involved", label: "Get Involved" },
  { href: "/contact", label: "Contact" },
];

const SOCIALS = [
  {
    href: "https://www.instagram.com/zenithcollegeandcareerprep",
    label: "Follow Zenith on Instagram",
    handle: "@zenithcollegeandcareerprep",
    icon: InstagramIcon,
  },
  // Each shows as soon as its page address is filled in.
  {
    href: "",
    label: "Follow Zenith on Facebook",
    handle: "Facebook",
    icon: FacebookIcon,
  },
  {
    href: "",
    label: "Follow Zenith on LinkedIn",
    handle: "LinkedIn",
    icon: LinkedInIcon,
  },
].filter((s) => s.href);

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-midnight text-white">
      <div className="container-prose py-12 md:py-16">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Logo variant="full-light" width={220} height={64} className="h-14 w-auto" />
            <p className="mt-5 text-sm leading-relaxed text-white/75 max-w-xs">
              An early college STEAM high school designed with the Maryvale community of Phoenix.
              Approved by the Arizona State Board for Charter Schools. Opening with our first class of 9th graders in August 2027.
            </p>
          </div>
          <div>
            <p className="eyebrow text-ion">Explore</p>
            <ul className="mt-4 space-y-3">
              {FOOTER_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-white/85 hover:text-ion">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow text-ion">Stay Connected</p>
            <p className="mt-4 text-sm text-white/85 leading-relaxed">
              {APPLICATION_URL
                ? "Ready to join our founding 9th grade class?"
                : "Want to be first to hear when enrollment details are announced?"}
            </p>
            {APPLICATION_URL ? (
              <>
                <ApplyLink className="mt-5 inline-flex items-center rounded-full bg-ion px-5 py-2.5 text-sm font-semibold text-midnight hover:bg-white">
                  Apply Now
                </ApplyLink>
                <p className="mt-3 text-sm text-white/85">
                  <Link href={INTEREST_LIST_HREF} className="underline underline-offset-2 hover:text-ion">
                    Not ready? Join the interest list
                  </Link>
                </p>
              </>
            ) : (
              <Link
                href={INTEREST_LIST_HREF}
                className="mt-5 inline-flex items-center rounded-full bg-ion px-5 py-2.5 text-sm font-semibold text-midnight hover:bg-white"
              >
                Join the Interest List
              </Link>
            )}
            <p className="mt-5 text-sm text-white/85">
              Questions?{" "}
              <a href={`mailto:${PUBLIC_EMAIL}`} className="break-all underline underline-offset-2 hover:text-ion">
                {PUBLIC_EMAIL}
              </a>
            </p>
          </div>
          <div>
            <p className="eyebrow text-ion">Follow Us</p>
            <p className="mt-4 text-sm text-white/85 leading-relaxed">
              Follow along for community updates, behind-the-scenes moments, and ways to get involved.
            </p>
            <ul className="mt-5 space-y-3">
              {SOCIALS.map(({ href, label, handle, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} ${handle}`}
                    className="group inline-flex max-w-full items-center gap-3 text-sm text-white/85 hover:text-ion"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-midnight-75/40 ring-1 ring-ion/30 transition-colors group-hover:bg-ion group-hover:text-midnight">
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0 break-all font-medium">{handle}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-midnight-75/40 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="text-xs tracking-[0.18em] uppercase text-ion">Elevating Every Future</p>
          <p className="text-xs text-white/60">
            &copy; {year} Zenith College and Career Prep. All rights reserved.{" "}
            <Link href="/privacy" className="ml-2 underline underline-offset-2 hover:text-ion">
              Privacy
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
