import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  CopyObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const maxPdfSize = 4 * 1024 ** 3;
const managedPdf = /^manga\/ST\d+\/V\d+\/pdfs\/[a-f0-9-]{36}\.pdf$/;
const staging = /^pending\/[a-f0-9-]{36}\.pdf$/;
let client;
function storage() {
  const {
    B2_ENDPOINT: endpoint,
    B2_BUCKET_NAME: Bucket,
    B2_KEY_ID: accessKeyId,
    B2_APPLICATION_KEY: secretAccessKey,
  } = process.env;
  const region = endpoint
    ?.trim()
    .match(/^(?:https:\/\/)?s3\.([a-z0-9-]+)\.backblazeb2\.com\/?$/i)?.[1]
    ?.toLowerCase();
  if (!region || !Bucket || !accessKeyId || !secretAccessKey)
    throw new Error("B2 configuration missing");
  client ??= new S3Client({
    region,
    endpoint: "https://s3." + region + ".backblazeb2.com",
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return { client, Bucket };
}
export async function startUpload(size) {
  const { client, Bucket } = storage();
  const Key = "pending/" + crypto.randomUUID() + ".pdf";
  const command = new PutObjectCommand({
    Bucket,
    Key,
    ContentType: "application/pdf",
    ContentLength: size,
  });
  const url = await getSignedUrl(client, command, {
    expiresIn: 3600,
    signableHeaders: new Set(["content-type", "content-length"]),
  });
  return { url, key: Key };
}

export async function publishPdf(source, storyId, volumeId) {
  const { client, Bucket } = storage();
  const Key =
    "manga/" +
    storyId +
    "/" +
    volumeId +
    "/pdfs/" +
    crypto.randomUUID() +
    ".pdf";
  if (!staging.test(source) || !managedPdf.test(Key))
    throw new TypeError("Invalid PDF path");
  // Verify the header with a five-byte read, even for multi-gigabyte PDFs.
  const sample = await client.send(
    new GetObjectCommand({ Bucket, Key: source, Range: "bytes=0-4" }),
  );
  const size = Number(sample.ContentRange?.split("/").pop());
  if (
    sample.ContentLength !== 5 ||
    sample.ContentType !== "application/pdf" ||
    !sample.ETag ||
    !(size > 5 && size <= maxPdfSize)
  ) {
    sample.Body.destroy();
    throw new TypeError("Invalid PDF upload");
  }
  if ((await sample.Body.transformToString()) !== "%PDF-")
    throw new TypeError("Invalid PDF header");
  await client.send(
    new CopyObjectCommand({
      Bucket,
      Key,
      CopySource: Bucket + "/" + source,
      // Reject a file that changed between verification and copying.
      CopySourceIfMatch: sample.ETag,
    }),
  );
  return "b2://" + Key;
}
export function readPdf(location) {
  const { client, Bucket } = storage();
  const Key = location.slice(5);
  if (!managedPdf.test(Key)) throw new TypeError("Invalid volume PDF");
  return getSignedUrl(client, new GetObjectCommand({ Bucket, Key }), {
    expiresIn: 3600,
  });
}
export async function removeObject(Key) {
  if (!staging.test(Key) && !managedPdf.test(Key)) return;
  try {
    const { client, Bucket } = storage();
    await client.send(new DeleteObjectCommand({ Bucket, Key }));
  } catch {
    console.error("B2 cleanup failed for", Key);
  }
}
