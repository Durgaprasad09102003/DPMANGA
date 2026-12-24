import { test } from "node:test";
import assert from "node:assert/strict";
import { storyFields } from "../src/server/catalog/storyFields.mjs";

test("story inputs are trimmed, defaulted and restricted to editable fields", () => {
  assert.deepEqual(
    storyFields({
      title: " Test ",
      author: " Author ",
      storyId: "ST999",
      _id: "123",
    }).fields,
    { title: "Test", author: "Author", description: "", status: "ongoing" },
  );
});
test("malformed input is rejected before any database write", () => {
  const valid = { title: "Test", author: "Author" };
  for (const input of [
    null,
    {},
    { ...valid, title: " " },
    { ...valid, author: 1 },
    { ...valid, description: {} },
    { ...valid, status: "unknown" },
  ])
    assert.ok(storyFields(input).error);
});
test("completed stories retain the provided description", () => {
  const input = {
    title: "One",
    author: "Two",
    description: "Text",
    status: "completed",
  };
  assert.deepEqual(storyFields(input).fields, input);
});
