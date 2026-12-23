// www is the address the site is actually served from. zenithccprep.org
// redirects to it, so links and canonical tags must use www, or search engines
// are pointed at a redirect.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.zenithccprep.org";

export const SITE_NAME = "Zenith College and Career Prep";

/** The public address for questions from families. Forwards to the school. */
export const PUBLIC_EMAIL = "admissions@zenithccprep.org";

/**
 * The Comets pages (/alumni and /alumni/nominate) are hidden until there is
 * athletics, activities and student life content to show. While false they
 * are left out of the menu, footer and sitemap and ask search engines not to
 * list them, but the pages and the admin still work. Set to true to bring
 * them back.
 */
export const SHOW_COMETS = false;
