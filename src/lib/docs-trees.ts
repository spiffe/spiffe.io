// The docs are split into separate navigation trees. Each tree lists groups of
// entries under /docs/latest/: a section directory ("deploying") brings in all
// its pages, a page path ("spiffe-about/ecosystem") just that page, which its
// directory's section then leaves out. A group without a label puts its
// entries at the top level of the tree.
export type Logo = { src: string; width: number; height: number };
export type DocsTree = {
  name: string;
  href: string;
  logo: Logo;
  // Trees under the header's Documentation menu; the others are nav items.
  documentation: boolean;
  groups: [label: string | null, entries: string[]][];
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
    documentation: true,
    groups: [[null, ["spiffe-about", "spiffe-specs"]]],
  },
  {
    name: "SPIRE",
    href: "/docs/latest/spire-about/",
    logo: spireLogo,
    documentation: true,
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
  {
    name: "Community",
    href: "/docs/latest/spiffe-about/get-involved/",
    logo: spiffeLogo,
    documentation: false,
    groups: [
      [
        null,
        [
          "spiffe-about/get-involved",
          "spiffe-about/ecosystem",
          "spiffe-about/community-presentations",
        ],
      ],
    ],
  },
];

const entries = docsTrees.flatMap((tree) =>
  tree.groups.flatMap(([, list]) => list.map((entry) => ({ tree, entry }))),
);
// Pages placed in a tree on their own, as ids in the docs collection.
export const singlePages = new Set(
  entries
    .filter(({ entry }) => entry.includes("/"))
    .map(({ entry }) => `docs/latest/${entry}`),
);

// The tree a docs path belongs to: the one listing the page itself, else the
// one listing its /docs/latest/<dir>/ section.
export const docsTree = (path: string) => {
  const rest = path.split("/").slice(3).filter(Boolean);
  const match = (entry: string) =>
    entries.find((e) => e.entry === entry)?.tree;
  return match(rest.join("/")) || match(rest[0]);
};
