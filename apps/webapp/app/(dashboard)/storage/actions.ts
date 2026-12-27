"use server";

import { AwsClient } from "aws4fetch";
import { z } from "zod";
import { action } from "@/lib/action";

const presignPayload = z.object({
  folder: z.string().regex(/^[a-z0-9-]+$/, "Invalid folder"),
  fileName: z.string().min(1),
});

// a link the browser can upload one file to, for 5 minutes. works with S3 and R2
export const getPresignedUrl = action({ input: presignPayload }, async ({ input, user }) => {
  const { S3_ENDPOINT, S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
  if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    throw new Error("File uploads are not set up: add the S3_ values to .env");
  }

  const extension = input.fileName.match(/\.[a-z0-9]{1,8}$/i)?.[0].toLowerCase() ?? "";
  const key = `${input.folder}/${user.id}/${crypto.randomUUID()}${extension}`;
  const url = new URL(`${S3_ENDPOINT}/${S3_BUCKET}/${key}`);
  url.searchParams.set("X-Amz-Expires", "300");

  const client = new AwsClient({
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
    region: S3_REGION || "auto",
    service: "s3",
  });
  const signed = await client.sign(url, { method: "PUT", aws: { signQuery: true } });
  return { signedUrl: signed.url, key };
});
