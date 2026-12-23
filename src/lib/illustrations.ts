import { getPosts } from "../data/blog";

const group = (name: string, entries: [string, string][], description = "", diagrams = false) => ({
  name, description, diagrams, items: entries.map(([path, label]) => ({ path: path + ".svg", label })),
});

export async function illustrationGroups() {
  const cards = import.meta.glob("../assets/blog/*.svg");
  const posts = (await getPosts()).filter(({ id, data }) =>
    !data.draft && `../assets/${id}.svg` in cards,
  );

  return [
    group("A World of SPIFFE", [
      ["world/wind-farm", "Wind farm and monitoring software"],
      ["world/warehouse", "Warehouse scanner and parcel"],
      ["world/observatory", "Observatory"],
      ["world/embedded-board", "Embedded computing board"],
      ["world/sailboat", "Software at sea"],
      ["world/robotic-arm", "Industrial robotic arm"],
      ["world/weather-station", "Remote weather station"],
      ["world/conveyor", "Software delivery conveyor"],
      ["world/satellite", "Satellite and ground station"],
    ], "Workload identity in the physical world, from industrial equipment to software running at sea."),
    group("Wind farm diagrams", [
      ["world/wind", "Wind data flow"],
      ["world/wind-mobile", "Wind data flow (vertical)"],
      ["world/wind-identities", "Wind data flow with SPIFFE identities"],
      ["world/wind-identities-mobile", "Wind data flow with SPIFFE identities (vertical)"],
    ], "Software submits and retrieves wind readings. Download a wide or vertical composition, with or without identity labels.", true),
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
    ], "", true),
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
