/** Unknown paths: a 404, so the root middleware can try Shopify URL redirects first. */
export function loader() {
  throw new Response("Not Found", { status: 404 });
}

export default function CatchAll() {
  return null;
}
