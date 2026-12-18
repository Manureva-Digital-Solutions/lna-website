/**
 * LNAW-116 — regenerate selected FR Features mock PNGs + ProductLoop posters
 * from SVG after French copy fixes. Uses local @resvg/resvg-js + IBM Plex TTFs
 * from the design kit (same folder as the frozen Features mocks).
 */
import { spawnSync } from "node:child_process";
import {
  existsSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";

const root = process.cwd();
/** Only slots whose FR SVG chrome was updated in this ticket. */
const slots = ["mapping", "export"];

const kitFonts = join(
  root,
  "LNA — assets graphiques 2026-11-29/01 Mocks Features + frame (statique)/fonts"
);
const fontFiles = existsSync(kitFonts)
  ? readdirSync(kitFonts)
      .filter((f) => f.endsWith(".ttf"))
      .map((f) => join(kitFonts, f))
  : [
      "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
      "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
      "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
      "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
    ];

function rasterize(svgPath, width) {
  const svg = readFileSync(svgPath);
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: {
      fontFiles,
      loadSystemFonts: true,
      defaultFontFamily: "IBM Plex Sans",
    },
  });
  return resvg.render().asPng();
}

for (const slot of slots) {
  const svgPath = join(
    root,
    "public/illustrations/screenshots/fr",
    `screenshot-${slot}.svg`
  );
  const dir = join(root, "public/illustrations/screenshots/fr");
  writeFileSync(join(dir, `screenshot-${slot}.png`), rasterize(svgPath, 800));
  writeFileSync(
    join(dir, `screenshot-${slot}@2x.png`),
    rasterize(svgPath, 1600)
  );
  const posterPng = join(root, "public/animations/fr", `${slot}-poster.png`);
  const posterWebp = join(root, "public/animations/fr", `${slot}-poster.webp`);
  writeFileSync(posterPng, rasterize(svgPath, 1280));
  const converted = spawnSync(
    "python3",
    [
      "-c",
      "from PIL import Image; import sys; Image.open(sys.argv[1]).save(sys.argv[2], 'WEBP', quality=85, method=6)",
      posterPng,
      posterWebp,
    ],
    { stdio: "inherit" }
  );
  if (converted.status !== 0) {
    throw new Error(`WebP conversion failed for FR ${slot} poster`);
  }
  unlinkSync(posterPng);
  console.log(`rasterized FR ${slot}`);
}
