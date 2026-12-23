import type { APIRoute } from "astro";
import { experimental_AstroContainer } from "astro/container";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import Issuance from "../../components/home/IssuanceDiagram.astro";
import { illustrationGroups } from "../../lib/illustrations";

const sources = import.meta.glob<string>(["../../assets/{home,spots,blog,world}/*.svg", "../../assets/conversation.svg"], {
  eager: true, query: "?raw", import: "default",
});

// Carry the site's label styles into presentation software without external CSS.
function standalone(svg: string, label: string) {
  const box = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
  if (!box) throw new Error("Missing illustration viewBox");
  if (!/<title[\s>]/.test(svg)) {
    const title = label.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    svg = svg.replace(/<svg[^>]*>/, (root) => `${root}<title>${title}</title>`);
  }
  const labels: Record<string, string> = {
    "scene-label": 'font-size="21" font-weight="560" fill="#1f2a2e"',
    "mobile-label": 'font-size="16" font-weight="560" fill="#1f2a2e"',
    "note": 'font-size="13" fill="#566366"',
    "mobile-note": 'font-size="12" fill="#566366"',
    "hp-flow-name": `font-size="${box[1] === "400" ? 20 : 22}" font-weight="550" fill="#1f2a2e"`,
    "hp-flow-note": `font-size="${box[1] === "400" ? 15 : 16}" fill="#566366"`,
  };
  return svg.trim()
    .replace(/<svg\b[^>]*>/, (root) => {
      const defaults = { width: box[1], height: box[2], "font-family": "Arial, sans-serif" };
      const missing = Object.entries(defaults)
        .filter(([name]) => !new RegExp(`\\s${name}\\s*=`).test(root))
        .map(([name, value]) => ` ${name}="${value}"`).join("");
      return root.replace(/>$/, missing + ">");
    })
    .replace(/class="([^"]+)"/g, (attribute, name) => labels[name] ?? attribute);
}

export async function getStaticPaths() {
  const container = await experimental_AstroContainer.create();
  const art: Record<string, string> = {
    "home/issuance.svg": await container.renderToString(Issuance),
    "home/issuance-mobile.svg": await container.renderToString(Issuance, { props: { compact: true } }),
  };
  const files: Record<string, string> = {
    "SKILL.md": readFileSync(".agents/skills/spiffe-illustrations/SKILL.md", "utf8"),
    "LICENSE": readFileSync("LICENSE", "utf8"),
  };
  for (const { items } of await illustrationGroups()) {
    for (const { path, label } of items) {
      const svg = art[path] ?? sources[`../../assets/${path}`];
      if (!svg) throw new Error(`Missing illustration: ${path}`);
      // The world collection contains approved, standalone download originals.
      files[`assets/${path}`] = path.startsWith("world/") ? svg : standalone(svg, label);
    }
  }
  return [
    { params: { file: "LICENSE.txt" }, props: { content: files.LICENSE } },
    ...Object.entries(files).map(([file, content]) => ({
      params: { file }, props: { content },
    })),
    { params: { file: "spiffe-illustrations.zip" }, props: { files } },
  ];
}

export const GET: APIRoute = ({ props, params }) => {
  if (props.files) {
    const zip = execFileSync("python3", ["scripts/pack-illustrations.py"], {
      input: JSON.stringify(props.files),
    });
    return new Response(new Uint8Array(zip), { headers: { "Content-Type": "application/zip" } });
  }
  const type = params.file?.endsWith(".svg") ? "image/svg+xml" : "text/plain";
  return new Response(props.content, { headers: { "Content-Type": type + "; charset=utf-8" } });
};
