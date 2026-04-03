import { randomUUID } from "node:crypto";
import { join } from "node:path";
import type { DesignPayload, DesignRecord } from "@fulfillment/types";
import { dataRoot, ensureDirectory, readJsonFile, writeJsonFile } from "./storage";

const designsDirectory = join(dataRoot, "designs");

export async function createDesign(payload: DesignPayload) {
  await ensureDirectory(designsDirectory);

  const id = randomUUID();
  const now = new Date().toISOString();
  const record: DesignRecord = {
    id,
    createdAt: now,
    updatedAt: now,
    ...payload
  };

  const filePath = join(designsDirectory, `${id}.json`);
  await writeJsonFile(filePath, record);

  return { id, file: filePath, record };
}

export async function getDesign(id: string) {
  return readJsonFile<DesignRecord>(join(designsDirectory, `${id}.json`));
}
