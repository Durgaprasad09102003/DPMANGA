import test from "node:test";
import assert from "node:assert/strict";
import { authorHref } from "../src/lib/author.mjs";
import { storyFields } from "../src/server/catalog/storyFields.mjs";
const article = "https://en.wikipedia.org/wiki/Example";
test("local author always goes to the profile", () => {
  assert.equal(
    authorHref({ author: " durga PRASAD   Pilli ", authorUrl: article }),
    "/author",
  );
});
test("other authors use the saved Wikipedia article or a name search", () => {
  const input = { author: "A & B", title: "Test", authorUrl: article };
  assert.equal(authorHref(storyFields(input).fields), article);
  assert.equal(
    authorHref({ ...input, authorUrl: "" }),
    "https://en.wikipedia.org/wiki/Special:Search?search=A%20%26%20B",
  );
});
test("reject unrelated sites and unsafe links", () => {
  for (const authorUrl of [
    "javascript:alert(1)",
    "https://wikipedia.org.example.com/wiki/Test",
    "https://fakewikipedia.org/wiki/Test",
    123,
  ])
    assert.ok(storyFields({ author: "A", title: "T", authorUrl }).error);
});
