// The docs are split into separate navigation trees. Each tree lists groups of
// /docs/latest/<dir>/ sections; a group without a label puts its sections at
// the top level of the tree.
export type DocsTree = {
  name: string;
  href: string;
  groups: [label: string | null, dirs: string[]][];
};

export const docsTrees: DocsTree[] = [
  {
    name: "SPIFFE",
    href: "/docs/latest/spiffe-about/overview/",
    groups: [[null, ["spiffe-about", "spiffe-specs"]]],
  },
  {
    name: "SPIRE",
    href: "/docs/latest/spire-about/",
    groups: [
      [null, ["spire-about", "try", "planning", "deploying", "maintenance"]],
      [
        "Helm Charts Hardened",
        [
          "spire-helm-charts-hardened-about",
          "spire-helm-charts-hardened-advanced",
        ],
      ],
      ["Integrate SPIRE", ["microservices", "keyless", "architecture"]],
    ],
  },
];

// The tree a docs path belongs to, from its /docs/latest/<dir>/ segment.
export const docsTree = (path: string) => {
  const dir = path.split("/")[3];
  return docsTrees.find((tree) =>
    tree.groups.some(([, dirs]) => dirs.includes(dir)),
  );
};
