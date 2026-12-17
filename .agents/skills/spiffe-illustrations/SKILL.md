---
name: spiffe-illustrations
description: Draw or revise an original, editable SVG in the spiffe.io illustration style for a SPIFFE or SPIRE blog card, presentation, concept, or technical flow. Use when someone wants a graphic to match the project site.
---

# SPIFFE illustrations

Start with one sentence: what should a reader understand from this picture?
Pick the smallest scene that explains it. Ask for the topic or target size only if neither can be inferred.

## Choose a reference

In a site checkout, look under `src/assets/`. In the downloaded pack, use
`assets/` next to this file. Read the closest SVG and inspect its rendered
appearance before drawing. If you have only this file, use the measurements
below. Work from a copy; keep the original available for comparison.

| Use | Reference | Canvas |
| --- | --- | --- |
| Blog cover | `blog/2026-09-03-spire-under-kubernetes.svg` | 360 × 200 |
| Small concept | `home/concept-api.svg` | 240 × 160 |
| Two parties | `home/services.svg` | 360 × 230 |
| Labeled flow | `home/hero.svg` and `home/hero-mobile.svg` | 1200 × 420 and 350 × 510 |
| Small icon | `spots/writing.svg` | 96 × 72 |

## Compose the scene

- Show an observable relationship. For two servers replicating state, draw a pair of racks and two opposed arrows. For a caller presenting a credential, put the document between the caller and the recipient.
- Check protocol claims against the relevant spec or implementation. Keep SPIFFE concepts distinct from SPIRE mechanics. Show a trust anchor when illustrating bootstrap. Reserve arrowheads for actual direction. Keep artifact issuance separate from application traffic.
- For a card, omit text. The title sits beneath it. Start with a central silhouette occupying about three quarters of the width, with space around the edges. Tilt a secondary object by 5 to 9 degrees or offset its solid backing by 5 to 8 units. Add a short dotted path or a small cross only if it improves the composition.
- For diagrams, name each actor once and label the exchange. Make a vertical composition for small displays if shrinking the wide version makes labels hard to read. Keep text upright and away from folds, arrowheads and paths.

## Draw the SVG

Use a transparent canvas, an explicit `viewBox` and the SVG namespace.
Build editable groups with simple paths and shapes. Use round joins and caps.
For a 360-unit-wide card, start with 1.8-unit outlines. Use 1.5 for small icons.

| Role | Color |
| --- | --- |
| Outlines and primary text | `#1f2a2e` |
| Secondary labels | `#566366` |
| Connections and small text | `#006575` |
| Colored faces and highlights | `#00beda` and `#beda00` |
| Surfaces | White, with pale `#e5f8fc` or `#f3f7cc` where helpful |

Use flat fills. Avoid gradients, drop shadows, generic shield or lock imagery,
and a grid of identical boxes. A card already has a tinted background.
Use live SVG text with local font fallbacks for labeled diagrams. Do not
depend on a stylesheet, remote font, external image, script or foreignObject.
Give referenced IDs a unique prefix when embedding inline. Supply a concise
title and description for meaningful diagrams. Use empty alt text for a
decorative cover next to its title.

## Deliver

Render the SVG on its own and in context. Check clipping, stroke weight,
label spacing and contrast at the smallest intended size. On a site change,
check the actual page at phone and desktop widths. If you cannot render it,
say which checks remain. Return the editable SVG and a preview.

For a new site post, save the cover as `src/assets/blog/<post-directory>.svg`.
The file stem must exactly match the directory under `src/content/docs/blog/`.
Leave the post's social image and text alone unless asked to change them.
For a slide or document, deliver a standalone file with dimensions, external
dependencies removed, and the accompanying license when reusing project art.
