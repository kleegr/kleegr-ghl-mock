/** Something made here, as a file on the visitor's own computer. */
export function saveBlob(name: string, what: Blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(what); a.download = name; a.click(); URL.revokeObjectURL(a.href); }
