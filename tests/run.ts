// Vite loads TypeScript and resolves application aliases; node:test runs the tests.
import.meta.glob("./**/*.test.{ts,mjs}", { eager: true });
