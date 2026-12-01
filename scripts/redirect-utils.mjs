export const normalizeRoute = (pathname) => pathname.replace(/\/+$/, "") || "/";

export function redirectMap(redirects) {
  const routes = new Map();
  for (const [from, to] of Object.entries(redirects)) {
    const source = normalizeRoute(from);
    if (routes.has(source))
      throw new Error(`Duplicate redirect route: ${from}`);
    const target = new URL(to, "https://spiffe.io");
    if (target.origin !== "https://spiffe.io")
      throw new Error(`External redirect destination: ${from} → ${to}`);
    routes.set(source, to);
  }
  for (const [from, to] of routes) {
    const next = normalizeRoute(new URL(to, "https://spiffe.io").pathname);
    if (routes.has(next))
      throw new Error(
        `Redirect chain or loop: ${from} → ${to}. Point directly to content.`,
      );
  }
  return routes;
}

// Configured query values and fragments take precedence. Other inbound query
// parameters (including repeated values) and an unset fragment are preserved.
export function resolveRedirect(target, incoming) {
  const source = new URL(incoming);
  const destination = new URL(target, source);
  const configured = new Set(destination.searchParams.keys());
  for (const [key, value] of source.searchParams) {
    if (!configured.has(key)) destination.searchParams.append(key, value);
  }
  if (!destination.hash) destination.hash = source.hash;
  return destination;
}

// Pages are served at trailing-slash URLs, so a page link without one costs a
// 301. Adds the slash to site links (absolute or relative) whose last segment
// is not a file name; external, protocol-relative and fragment links are kept.
export function withTrailingSlash(href) {
  const site = /^https:\/\/spiffe\.io(?=\/|$)/.exec(href)?.[0] || "";
  const rest = href.slice(site.length);
  if (!site && /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(rest)) return href;
  const [, pathname, suffix] = /^([^?#]*)(.*)$/s.exec(rest);
  const last = pathname.split("/").pop();
  if (
    (!pathname && !site) ||
    pathname.endsWith("/") ||
    last === "." ||
    last === ".." ||
    /\.[a-z\d]+$/i.test(last)
  )
    return href;
  return site + pathname + "/" + suffix;
}

// Rewrites a site link that hits a redirect to its destination, so pages link
// straight to content, and adds a missing trailing slash to other page links.
export function currentLink(href, routes) {
  if (/^(?:\/(?!\/)|https:\/\/spiffe\.io\/)/.test(href)) {
    const url = new URL(href, "https://spiffe.io");
    const target = routes.get(normalizeRoute(url.pathname));
    if (target) {
      const to = resolveRedirect(target, url.href);
      const origin = href.startsWith("/") ? "" : to.origin;
      return origin + to.pathname + to.search + to.hash;
    }
  }
  return withTrailingSlash(href);
}

// Netlify serves these as HTTP 301s ahead of the static stub pages ("!" forces
// the rule even though a file exists). Its edge normalises trailing slashes
// before matching and passes the inbound query string through; browsers keep
// the fragment across the redirect.
export function netlifyRedirects(redirects) {
  return Object.entries(redirects)
    .map(([from, to]) => `${normalizeRoute(from)} ${to} 301!\n`)
    .join("");
}

export function redirectScript(target) {
  const encoded = JSON.stringify(target).replaceAll("<", "\\u003c");
  return `<script>location.replace((${resolveRedirect.toString()})(${encoded},location.href).href)</script>`;
}
