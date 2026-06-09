import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/root-redirect.ts"),
  route(":language", "routes/language-layout.tsx", [
    index("routes/home.tsx"),
    route("organizations/:slug", "routes/organizations.$slug.tsx"),
  ]),
] satisfies RouteConfig;
