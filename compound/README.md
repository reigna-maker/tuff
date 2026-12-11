# Compound

This repository is Compound: Bidemi Adedire's copy of [Tuff](https://github.com/usetuff/tuff), the open-source, self-hosted task app (AGPL-3.0), run for her teams across the organisations she leads. It is for internal use and is not sold.

Everything that makes it Compound lives in this folder, so Tuff's own files stay as Tuff wrote them and Tuff's updates apply cleanly:

| File | What it does |
| --- | --- |
| `brand.mjs` | Applies the name, logo and colours at build time. Run `node compound/brand.mjs` before `pnpm build`. |
| `theme.css` | Compound's colours: the SBA palette (Night, Chalk, Lilac, Peach, Lime) over Tuff's theme. |
| `logo/` | Compound's logo: a compound wall around four homes, one for each brand inside one wall. |

The name Tuff and its logo are not covered by Tuff's licence, which is why this copy has its own. The source of this copy, with every change, stays public here, as the AGPL asks.
