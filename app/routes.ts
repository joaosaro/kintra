import { type RouteConfig, index, layout, prefix, route } from "@react-router/dev/routes";

export default [
  index("routes/index-redirect.ts"),
  route("locale/:locale", "routes/locale.ts"),
  layout("routes/language-layout.tsx", [
    ...prefix(":language", [
      index("routes/home.tsx"),
      route("about", "routes/about.tsx"),
      route("faq", "routes/faq.tsx"),
      route("organizations", "routes/organizations.tsx"),
      route("organizations/:slug", "routes/organizations.$slug.tsx"),
      route("organizations/:slug/claim", "routes/organizations.$slug.claim.tsx"),
      route("organizations/:slug/edit", "routes/organizations.$slug.edit.tsx"),
      route("profile", "routes/profile.tsx"),
      route("profile/organizations", "routes/profile.organizations.tsx"),
      route("admin/team", "routes/admin.team.tsx"),
      route("admin/users", "routes/admin.users.tsx"),
      route("submissions", "routes/submissions.tsx"),
      route("submissions/new", "routes/submissions.new.tsx"),
      route("submissions/:id", "routes/submissions.$id.tsx"),
      route("submissions/:id/edit", "routes/submissions.$id.edit.tsx"),
      route("submissions/:id/delete", "routes/submissions.$id.delete.tsx"),
      route("saved", "routes/saved.tsx"),
      route("review", "routes/review.tsx"),
      route("review/ownership", "routes/review.ownership.tsx"),
      route("review/:id/edit", "routes/review.$id.edit.tsx"),
      route("login", "routes/login.tsx"),
    ]),
  ]),
  route("organizations/:slug", "routes/legacy-redirect.ts", {
    id: "legacy-organization",
  }),
  route("organizations/:slug/edit", "routes/legacy-redirect.ts", {
    id: "legacy-organization-edit",
  }),
  route("profile", "routes/legacy-redirect.ts", { id: "legacy-profile" }),
  route("admin/team", "routes/legacy-redirect.ts", { id: "legacy-admin-team" }),
  route("admin/users", "routes/legacy-redirect.ts", { id: "legacy-admin-users" }),
  route("submissions", "routes/legacy-redirect.ts", {
    id: "legacy-submissions",
  }),
  route("submissions/new", "routes/legacy-redirect.ts", {
    id: "legacy-submission-new",
  }),
  route("submissions/:id", "routes/legacy-redirect.ts", {
    id: "legacy-submission",
  }),
  route("submissions/:id/edit", "routes/legacy-redirect.ts", {
    id: "legacy-submission-edit",
  }),
  route("submissions/:id/delete", "routes/legacy-redirect.ts", {
    id: "legacy-submission-delete",
  }),
  route("saved", "routes/legacy-redirect.ts", { id: "legacy-saved" }),
  route("review", "routes/legacy-redirect.ts", { id: "legacy-review" }),
  route("about", "routes/legacy-redirect.ts", { id: "legacy-about" }),
  route("faq", "routes/legacy-redirect.ts", { id: "legacy-faq" }),
  route("login", "routes/legacy-redirect.ts", { id: "legacy-login" }),
  route("auth/google", "routes/auth.google.ts"),
  route("auth/callback", "routes/auth.callback.ts"),
  route("logout", "routes/logout.ts"),
] satisfies RouteConfig;
