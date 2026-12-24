import test from "node:test";
import assert from "node:assert/strict";
import { S3Client } from "@aws-sdk/client-s3";
import {
  startUpload,
  publishPdf,
  readPdf,
  removeObject,
} from "../src/server/storage/b2.js";

Object.assign(process.env, {
  B2_ENDPOINT: "s3.us-west-004.backblazeb2.com",
  B2_KEY_ID: "test",
  B2_APPLICATION_KEY: "fake-secret",
  B2_BUCKET_NAME: "sample",
});

test("private uploads sign a temporary file and its expected size and type", async () => {
  const { url, key } = await startUpload(123456);
  const target = new URL(url);
  assert.match(key, /^pending\/[a-f0-9-]+\.pdf$/);
  assert.equal(target.hostname, "s3.us-west-004.backblazeb2.com");
  assert.match(
    target.searchParams.get("X-Amz-Credential"),
    /\/us-west-004\/s3\//,
  );
  assert.equal(target.pathname, "/sample/" + key);
  assert.equal(
    target.searchParams.get("X-Amz-SignedHeaders"),
    "content-length;content-type;host",
  );
  assert(!url.includes("fake-secret"));
});
test("publication validates bytes, copies to the right volume and only deletes managed files", async (t) => {
  const calls = [];
  let header = "%PDF-";
  t.mock.method(S3Client.prototype, "send", async (command) => {
    calls.push(command.input);
    return {
      ContentRange: "bytes 0-4/5000",
      ContentType: "application/pdf",
      ContentLength: 5,
      ETag: "123",
      Body: { transformToString: async () => header },
    };
  });
  const { key } = await startUpload(5000);
  const location = await publishPdf(key, "ST001", "V03");
  assert.match(location, /^b2:\/\/manga\/ST001\/V03\/pdfs\/[a-f0-9-]+\.pdf$/);
  assert.equal(calls[0].Range, "bytes=0-4");
  assert.equal(calls[1].CopySource, "sample/" + key);
  assert.equal(calls[1].CopySourceIfMatch, "123");
  assert.equal(
    new URL(await readPdf(location)).pathname,
    "/sample/" + calls[1].Key,
  );
  await removeObject("unrelated/file.pdf");
  assert.equal(calls.length, 2);
  await removeObject(key);
  await removeObject(location.slice(5));
  assert.equal(calls[2].Key, key);
  assert.equal(calls[3].Key, calls[1].Key);
  header = "wrong";
  await assert.rejects(publishPdf(key, "ST001", "V03"), /header/);
  await assert.rejects(publishPdf("../file", "ST001", "V03"), /path/);
  assert.equal(calls.length, 5);
});
