/**
 * Site-wide settings — change these in one place.
 *
 * Domain: scrjr.com (apex and www), served by GitHub Pages.
 * If it ever changes, update `domain` below (the site URL is derived from
 * it) and keep /public/CNAME in sync, then rebuild.
 */
export const siteConfig = {
  /** Registered hostname only, no protocol. */
  domain: "scrjr.com",
  name: "Stephen",
  /** TODO: full name, if you want it on the site. */
  fullName: "" as string,
  tagline: "Software, agents, and the factory loop.",
  description:
    "Stephen is a software engineer in San Diego. He writes about how he thinks about software and AI, and about building Rayray Corp, an agent-run software factory.",
  location: "San Diego",
  githubHandle: "scraymondjr",
  githubUrl: "https://github.com/scraymondjr",
  /**
   * Draft posts are shown on this preview site with a DRAFT label.
   * Set to false before a public launch so unpublished posts drop out of
   * listings and their pages are not built.
   */
  showDrafts: false,
  language: "en",
} as const;

export const siteUrl = `https://${siteConfig.domain}`;

export const displayName =
  siteConfig.fullName.trim() || siteConfig.name;
