/** { 'section': 'width:196px' } as rules that win, only inside of `where`. */
export const css = (where: string, look: Record<string, string> = {}) => Object.entries(look).map(([k, v]) => `${where} :is(${k}){${v.split(';').filter(Boolean).map((x) => `${x}!important`).join(';')}}`).join('');
