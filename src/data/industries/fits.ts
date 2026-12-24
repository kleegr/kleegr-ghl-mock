/** Lane 7. "Who fits" in an automation: the trade that's open says who can take the place of this one. src/store/industry.ts fills it in. */
export const trade: { /** rows = the lines it's about, when he no longer stands on one. */ whoFits?: (contactId: string, rows?: string[]) => string[]; /** Is a ready trade open right now? Then its own page stands in the menu. */ open?: () => boolean } = {};
