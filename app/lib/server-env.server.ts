import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

function stripWrappingQuotes(value: string) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1).trim();
  }

  return value;
}

function normalizeEnvValue(value: string | undefined) {
  const trimmed = value?.trim();

  if (!trimmed) {
    return undefined;
  }

  return stripWrappingQuotes(trimmed);
}

function parseEnvFile(contents: string) {
  const values: Record<string, string> = {};

  for (const line of contents.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");
    const name = trimmed.slice(0, separatorIndex).trim();

    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) || name in values) {
      continue;
    }

    values[name] = stripWrappingQuotes(trimmed.slice(separatorIndex + 1).trim());
  }

  return values;
}

function loadFileEnv() {
  const values: Record<string, string> = {};

  for (const filename of [".env", ".env.local"]) {
    const path = resolve(process.cwd(), filename);

    if (!existsSync(path)) {
      continue;
    }

    for (const [name, value] of Object.entries(parseEnvFile(readFileSync(path, "utf8")))) {
      const normalizedValue = normalizeEnvValue(value);

      if (normalizedValue) {
        values[name] = normalizedValue;
      }
    }
  }

  return values;
}

export function getServerEnv(name: string) {
  return (
    normalizeEnvValue(process.env[name]) ??
    normalizeEnvValue((import.meta.env as Record<string, string | undefined>)[name]) ??
    normalizeEnvValue(loadFileEnv()[name])
  );
}
