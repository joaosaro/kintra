import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("organizations/:slug", "routes/organizations.$slug.tsx"),
  route("profile", "routes/profile.tsx"),
  route("submissions", "routes/submissions.tsx"),
  route("submissions/new", "routes/submissions.new.tsx"),
  route("submissions/:id", "routes/submissions.$id.tsx"),
  route("submissions/:id/edit", "routes/submissions.$id.edit.tsx"),
  route("submissions/:id/delete", "routes/submissions.$id.delete.tsx"),
  route("login", "routes/login.tsx"),
  route("auth/google", "routes/auth.google.ts"),
  route("auth/callback", "routes/auth.callback.ts"),
  route("logout", "routes/logout.ts"),
] satisfies RouteConfig;
