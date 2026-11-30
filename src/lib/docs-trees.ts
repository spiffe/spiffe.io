// The docs are split into separate navigation trees. Each tree lists groups of
// /docs/latest/<dir>/ sections; a group without a label puts its sections at
// the top level of the tree.
export type Logo = { src: string; width: number; height: number };
export type DocsTree = {
  name: string;
  href: string;
  logo: Logo;
  groups: [label: string | null, dirs: string[]][];
};

// Horizontal logos at the header's 130px width.
export const spiffeLogo: Logo = {
  src: "/img/logos/spiffe/horizontal/color/spiffe-horizontal-color.svg",
  width: 130,
  height: 37,
};
const spireLogo: Logo = {
  src: "/img/logos/spire/horizontal/color/spire-horizontal-color.svg",
  width: 130,
  height: 47,
};

export const docsTrees: DocsTree[] = [
  {
    name: "SPIFFE",
    href: "/docs/latest/spiffe-about/overview/",
    logo: spiffeLogo,
    groups: [[null, ["spiffe-about", "spiffe-specs"]]],
  },
  {
    name: "SPIRE",
    href: "/docs/latest/spire-about/",
    logo: spireLogo,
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
