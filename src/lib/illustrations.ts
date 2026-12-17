import { getPosts } from "../data/blog";

const group = (name: string, entries: [string, string][]) => ({
  name, items: entries.map(([path, label]) => ({ path: path + ".svg", label })),
});

export async function illustrationGroups() {
  const cards = import.meta.glob("../assets/blog/*.svg");
  const posts = (await getPosts()).filter(({ id, data }) =>
    !data.draft && `../assets/${id}.svg` in cards,
  );

  return [
    group("SPIFFE concepts", [
      ["home/concept-id", "SPIFFE ID"],
      ["home/concept-svid", "SVID"],
      ["home/concept-api", "Workload API"],
      ["home/concept-domain", "Trust domain"],
    ]),
    group("Architecture diagrams", [
      ["home/hero", "Workload identity"],
      ["home/hero-mobile", "Workload identity (vertical)"],
      ["home/issuance", "SPIRE credential flow"],
      ["home/issuance-mobile", "SPIRE credential flow (vertical)"],
    ]),
    group("Applications", [
      ["home/services", "Service authentication"],
      ["home/platforms", "Platform credentials"],
      ["home/federation", "Federation"],
    ]),
    group("Community and resources", [
      ["conversation", "Get involved"],
      ["spots/specifications", "Specifications"],
      ["spots/development", "Development"],
      ["spots/writing", "Writing"],
      ["spots/video", "Video"],
      ["spots/conversation-small", "Discussion"],
      ["spots/talks", "Presentations"],
    ]),
    group("Blog illustrations", posts.map(({ id, data }) => [id, data.title])),
  ].filter(({ items }) => items.length);
}
