import { test } from "node:test";
import assert from "node:assert/strict";
import {
  currentLink,
  netlifyRedirects,
  redirectMap,
  resolveRedirect,
  redirectScript,
} from "./redirect-utils.mjs";
import vm from "node:vm";

test("redirects must lead directly to content, independent of trailing slashes", () => {
  assert.equal(redirectMap({ "/old/": "/current/" }).get("/old"), "/current/");
  for (const routes of [
    { "/old": "/middle/", "/middle": "/current/" },
    { "/old/": "/old" },
    { "/one": "/two/", "/two": "/one/" },
    { "/old": "/current/", "/old/": "/other/" },
    { "/old": "https://other.example/" },
  ])
    assert.throws(() => redirectMap(routes));
});

test("destination query and fragment take precedence while preserving other incoming values", () => {
  const incoming = "https://spiffe.io/old/?mode=old&tag=a&tag=b#old-heading";
  assert.equal(
    resolveRedirect("/current/", incoming).href,
    "https://spiffe.io/current/?mode=old&tag=a&tag=b#old-heading",
  );
  assert.equal(
    resolveRedirect("/current/?mode=new#new-heading", incoming).href,
    "https://spiffe.io/current/?mode=new&tag=a&tag=b#new-heading",
  );
});

test("generated client redirect runs the same URL resolution without breaking script boundaries", () => {
  let result;
  const location = {
    href: "https://preview.example/old/?check=redirect#spec",
    replace: (url) => (result = url),
  };
  const script = redirectScript("/current/?value=%3C/script%3E");
  vm.runInNewContext(script.slice(8, -9), { URL, Set, location });
  assert.equal(
    result,
    "https://preview.example/current/?value=%3C%2Fscript%3E&check=redirect#spec",
  );
  assert.equal(
    (redirectScript("/current/?value=</script>").match(/<\/script>/g) || [])
      .length,
    1,
  );
});

test("Netlify rules are forced 301s keyed by the normalised source route", () => {
  assert.equal(
    netlifyRedirects({ "/old/": "/current/", "/spire": "/docs/latest/spire-about/" }),
    "/old /current/ 301!\n/spire /docs/latest/spire-about/ 301!\n",
  );
});

test("links that hit a redirect point at its destination, keeping query and fragment", () => {
  const routes = redirectMap({ "/spire/": "/docs/latest/spire-about/" });
  assert.equal(currentLink("/spire", routes), "/docs/latest/spire-about/");
  assert.equal(
    currentLink("/spire/?a=1#attestation", routes),
    "/docs/latest/spire-about/?a=1#attestation",
  );
  assert.equal(
    currentLink("https://spiffe.io/spire/", routes),
    "https://spiffe.io/docs/latest/spire-about/",
  );
  for (const href of ["/other/", "spire/", "../spire/", "//spiffe.io/spire/", "https://example.com/spire/", "#spire"])
    assert.equal(currentLink(href, routes), href);
});

test("page links get the trailing slash the site serves them at", () => {
  const routes = redirectMap({});
  for (const [href, expected] of [
    ["/docs/latest/keyless", "/docs/latest/keyless/"],
    ["/downloads?x=1#get", "/downloads/?x=1#get"],
    ["../../about/exposing", "../../about/exposing/"],
    ["exposing#ingress", "exposing/#ingress"],
    ["https://spiffe.io/docs", "https://spiffe.io/docs/"],
    ["https://spiffe.io", "https://spiffe.io/"],
  ])
    assert.equal(currentLink(href, routes), expected);
  for (const href of [
    "/blog/index.xml",
    "/img/logo.png",
    "README.md",
    "..",
    ".",
    "#anchor",
    "?q=1",
    "//example.com/a",
    "https://example.com/a",
    "mailto:a@b.c",
  ])
    assert.equal(currentLink(href, routes), href);
});
