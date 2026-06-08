import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("organizations/:slug", "routes/organizations.$slug.tsx"),
] satisfies RouteConfig;
