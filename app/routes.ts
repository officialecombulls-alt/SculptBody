import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("lp/:handle", "routes/lp.tsx"),
  route("products/:handle", "routes/product.tsx"),
  route("policies/:handle", "routes/policy.tsx"),
  route("contact", "routes/contact.tsx"),
  route("robots.txt", "routes/robots.ts"),
  route("*", "routes/catchall.tsx"),
] satisfies RouteConfig;
