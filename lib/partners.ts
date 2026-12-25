/**
 * Organizations on the homepage: funders and supporters in the scrolling
 * carousel, and community partners as a list of names.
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

/** Funders and supporters: the scrolling logo carousel. Order is Jay's. */
export const FUNDERS: Partner[] = [
  { name: "Stand Together" },
  { name: "BES (Build. Excel. Sustain.)" },
  { name: "AZ Leads" },
  { name: "Charter School Growth Fund" },
  { name: "Road Runners Club of America" },
  { name: "Z Combinator" },
  { name: "Andrew Carnegie Foundation" },
];

/** Community partners: listed by name, no logos. */
export const COMMUNITY_PARTNERS: Partner[] = [
  { name: "Desert West Community Center" },
  { name: "Harvest Compassion Center" },
  { name: "Maryvale Community Center" },
  { name: "Arizona State University" },
  { name: "Grand Canyon University" },
  { name: "Maricopa Community Colleges" },
  { name: "YMCA" },
  { name: "Boys & Girls Clubs" },
  { name: "WEST-MEC" },
  // On the site before December 2026. Kept until the school confirms them.
  { name: "Million Dollar Teacher Project" },
  { name: "Center for the Future of Arizona" },
  { name: "AZ Hispanic Chamber of Commerce" },
  { name: "Phoenix Community Alliance" },
];

export const shown = (list: Partner[]) => list.filter((p) => p.show !== false);
