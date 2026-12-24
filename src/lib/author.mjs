export const profileAuthor = /^\s*DURGA\s+PRASAD\s+PILLI\s*$/i;

export function wikipediaArticle(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !/^([a-z0-9-]+\.)*wikipedia\.org$/i.test(url.hostname) ||
      !/^\/wiki\/.+/.test(url.pathname)
    )
      return null;
    return url.href;
  } catch {
    return null;
  }
}

export function authorHref({ author, authorUrl }) {
  if (profileAuthor.test(author)) return "/author";
  const name = author.trim().replace(/\s+/g, " ");
  return (
    wikipediaArticle(authorUrl) ??
    "https://en.wikipedia.org/wiki/Special:Search?search=" +
      encodeURIComponent(name)
  );
}
