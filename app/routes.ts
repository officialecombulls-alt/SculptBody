import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("products/:handle", "routes/lp.tsx"),
  route("lp/:handle", "routes/lp-redirect.tsx"),
  route("policies/:handle", "routes/policy.tsx"),
  route("contact", "routes/contact.tsx"),
  route("robots.txt", "routes/robots.ts"),
  route("sitemap.xml", "routes/sitemap.ts"),
  route("*", "routes/catchall.tsx"),
] satisfies RouteConfig;
