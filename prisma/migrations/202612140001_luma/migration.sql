CREATE TABLE "RecordItem" (
  "bucket" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "value" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RecordItem_pkey" PRIMARY KEY ("bucket", "key")
);
CREATE INDEX "RecordItem_bucket_updatedAt_idx" ON "RecordItem"("bucket", "updatedAt");
