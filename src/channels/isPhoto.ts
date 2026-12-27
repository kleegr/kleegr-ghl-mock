/** By its name: a picture, or a paper. */
export const isPhoto = (name?: string): boolean => /\.(jpe?g|png|webp|heic)$/i.test(name ?? '');
