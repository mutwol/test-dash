/* eslint-disable no-undef */
import fs from "fs";
import fetch from "node-fetch";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const STRAPI_URL = process.env.STRAPI_URL || "http://localhost:1337";
const STRAPI_TOKEN = process.env.STRAPI_TOKEN;

const collections = ["home-banners", "terms-and-conditions"];

async function fetchCollection(collection) {
  if (!STRAPI_TOKEN) {
    throw new Error("STRAPI_TOKEN is not defined. Please set it in your .env file.");
  }

  const res = await fetch(`${STRAPI_URL}/api/${collection}?country=KE`, {
    headers: {
      Authorization: `Bearer ${STRAPI_TOKEN}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch ${collection}: ${res.status}`);
  }

  return await res.json();
}

async function buildJson() {
  const output = {};
  for (const collection of collections) {
    console.log(`Fetching ${collection}...`);
    output[collection] = await fetchCollection(collection);
  }

  // Create directory if it doesn't exist
  const outputDir = "./assets";
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  // For cache-busting
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const fileName = `strapi-data.${timestamp}.json`;
  const filePath = path.join(outputDir, fileName);

  fs.writeFileSync(filePath, JSON.stringify(output, null, 2));
  console.log(`Data written to ${filePath}`);

  // latest file reffer
  fs.writeFileSync(
    path.join(outputDir, "manifest.json"),
    JSON.stringify({ file: fileName }, null, 2)
  );
}

buildJson().catch((err) => {
  console.error("Error building JSON:", err);
});
