export function songKey(artist: string, title: string): string {
  return `${normalize(artist)}::${normalize(title)}`;
}

function normalize(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ');
}
