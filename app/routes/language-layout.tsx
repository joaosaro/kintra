import { Outlet } from "react-router";
import type { Route } from "./+types/language-layout";

const LANGUAGES = new Set(["en", "pt"]);

export function loader({ params }: Route.LoaderArgs) {
  if (!LANGUAGES.has(params.language)) {
    throw new Response("Not Found", { status: 404 });
  }
  return null;
}

export default function LanguageLayout() {
  return <Outlet />;
}
