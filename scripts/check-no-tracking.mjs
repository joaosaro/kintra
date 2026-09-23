import console from "node:console";
import { readFile, readdir } from "node:fs/promises";
import { extname, join } from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";

const blockedDependencies = [
  "@segment/analytics-next",
  "@vercel/analytics",
  "hotjar",
  "mixpanel-browser",
  "posthog-js",
  "react-ga",
];
const blockedSourcePatterns = [
  /googletagmanager\.com/i,
  /google-analytics\.com/i,
  /connect\.facebook\.net/i,
  /cdn\.segment\.com/i,
  /api\.mixpanel\.com/i,
  /app\.posthog\.com/i,
  /static\.hotjar\.com/i,
];

const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
const findings = blockedDependencies.filter((dependency) => dependency in dependencies);

async function scanDirectory(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      await scanDirectory(path);
      continue;
    }

    if (![".js", ".jsx", ".ts", ".tsx"].includes(extname(entry.name))) {
      continue;
    }

    const source = await readFile(path, "utf8");

    if (blockedSourcePatterns.some((pattern) => pattern.test(source))) {
      findings.push(path);
    }
  }
}

await scanDirectory(fileURLToPath(new URL("../app", import.meta.url)));

if (findings.length > 0) {
  console.error("Unassessed analytics or cross-site tracking found:");
  findings.forEach((finding) => console.error(`- ${finding}`));
  console.error("Complete a consent and vendor assessment before enabling it.");
  process.exitCode = 1;
} else {
  console.log("Compliance check passed: no known analytics or cross-site tracking found.");
}
