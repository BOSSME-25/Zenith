// www is the address the site is actually served from. zenithccprep.org
// redirects to it, so links and canonical tags must use www, or search engines
// are pointed at a redirect.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.zenithccprep.org";

export const SITE_NAME = "Zenith College and Career Prep";

/** The public address for questions from families. Forwards to the school. */
export const PUBLIC_EMAIL = "admissions@zenithccprep.org";
