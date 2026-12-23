/**
 * Organizations in the homepage partner carousel.
 *
 * To add a logo: save it as public/partners/<file> (an SVG, or a PNG with a
 * transparent background, at least 400px wide) and set `logo` to
 * "/partners/<file>". Until then the partner shows as its name.
 *
 * `show: false` keeps an entry ready but off the site: used while the school
 * confirms an official name or whether a partner stays listed.
 */
export type Partner = {
  name: string;
  /** Path under /public, e.g. "/partners/asu.svg". */
  logo?: string;
  show?: boolean;
};

export const PARTNERS: Partner[] = [
  // Jay's list, December 2026.
  { name: "AZ Leads" },
  { name: "Charter School Growth Fund" },
  { name: "Stand Together" },
  { name: "BES (Build. Excel. Sustain.)" },
  // Waiting on the official name from the school.
  { name: "Andrew Carnegie Foundation", show: false },
  { name: "Grand Canyon University" },
  { name: "Arizona State University" },
  { name: "Maricopa Community Colleges" },
  { name: "Desert West Community Center" },
  { name: "Harvest Compassion Center" },
  { name: "Maryvale Community Center" },
  { name: "Road Runners Club of America" },
  // Waiting on the official name from the school.
  { name: "Z Combinator", show: false },
  { name: "YMCA" },
  { name: "Boys & Girls Clubs" },
  { name: "WEST-MEC" },

  // Listed on the site before December 2026 but not on Jay's list. Kept until
  // the school says whether they come off.
  { name: "Million Dollar Teacher Project" },
  { name: "Center for the Future of Arizona" },
  { name: "AZ Hispanic Chamber of Commerce" },
  { name: "Phoenix Community Alliance" },
];

export const shownPartners = () => PARTNERS.filter((p) => p.show !== false);
