/** Address of the Markdown copy of a page: the page address followed by `.md`. */
export function markdownPath(pathname: string): string {
  return `${pathname.replace(/\/$/, '')}.md`;
}
