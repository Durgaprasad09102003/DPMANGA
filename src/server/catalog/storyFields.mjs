import { profileAuthor, wikipediaArticle } from "../../lib/author.mjs";
// Both creation and editing accept the same public fields. IDs come from the server.
export function storyFields(input) {
  if (typeof input?.title !== "string" || !input.title.trim())
    return { error: "Enter a story title" };
  if (typeof input.author !== "string" || !input.author.trim())
    return { error: "Enter an author" };
  const { status = "ongoing", description = "" } = input;
  if (!["ongoing", "completed"].includes(status))
    return { error: "Choose ongoing or completed" };
  if (typeof description !== "string")
    return { error: "Description must be text" };
  const link = profileAuthor.test(input.author) ? "" : input.authorUrl;
  if (
    link !== undefined &&
    (typeof link !== "string" || (link.trim() && !wikipediaArticle(link)))
  )
    return { error: "Enter an HTTPS Wikipedia article URL or leave it blank" };
  return {
    fields: {
      title: input.title.trim(),
      author: input.author.trim(),
      ...(link !== undefined && { authorUrl: wikipediaArticle(link) || "" }),
      description: description.trim(),
      status,
    },
  };
}
