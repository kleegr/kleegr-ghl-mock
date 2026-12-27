/** The thread between the one who thinks and his body: cast.ts ties itself in here when it's on the page. No pictures in here, so the talk can be built and tested without his body. */
export const body: { can: () => string[]; says: () => string[]; does: (name: string) => number } = { can: () => [], says: () => [], does: () => 0 };
