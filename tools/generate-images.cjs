// Regenerates share.jpg (social preview) and favicon PNGs from the site fonts.
// Usage: npm run images   (requires Playwright: npm i -D playwright)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const b64 = (f) => fs.readFileSync(path.join(root, f)).toString("base64");

// ---- Share image settings ----
const SHARE = {
  bg: "#09091b",
  title: "Zaretsky-Kreiner Art Advisory",
  titleColor: "#e4e4e4",
  tagline: "ART ADVISORY  ·  EMERGING ARTISTS  ·  LOS ANGELES  ·  MIAMI  ·  NEW YORK",
  taglineColor: "#a3a3ab",
  monogramColor: "#2b2b45", // the big ZKAA letters behind
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent("<html><body></body></html>");
  const out = await page.evaluate(async ({ serif, sans, S }) => {
    for (const [name, data] of [["LCT", serif], ["PS", sans]]) {
      const f = new FontFace(name, `url(data:font/woff2;base64,${data})`);
      await f.load();
      document.fonts.add(f);
    }
    const put = (x, t, font, inkLeft, baseline, ls = 0) => {
      x.font = font;
      x.letterSpacing = `${ls}px`;
      const r = x.measureText(t);
      x.fillText(t, inkLeft + r.actualBoundingBoxLeft, baseline);
      x.letterSpacing = "0px";
      return r;
    };

    // Social share image, 1200x630
    const c = document.createElement("canvas");
    c.width = 1200; c.height = 630;
    const x = c.getContext("2d");
    x.fillStyle = S.bg; x.fillRect(0, 0, 1200, 630);

    // Big ZKAA monogram, anchored bottom-right, behind the text
    x.fillStyle = S.monogramColor;
    // (same proportions as the original logotype, scaled to sit bottom-right)
    put(x, "Z", "374px LCT", 400, 584);
    put(x, "K", "374px LCT", 657, 584);
    put(x, "A", "192px LCT", 880, 448);
    put(x, "A", "218px LCT", 988, 585);

    // Title + tagline, top-left, high contrast
    x.fillStyle = S.titleColor;
    put(x, S.title, "70px LCT", 64, 128);
    x.fillStyle = S.taglineColor;
    put(x, S.tagline, "20px PS", 66, 182, 1);

    const share = c.toDataURL("image/jpeg", 0.92);

    // Favicon: light "ZK" on navy
    const icons = {};
    for (const s of [16, 32, 48, 180, 512]) {
      const ic = document.createElement("canvas");
      ic.width = s; ic.height = s;
      const ix = ic.getContext("2d");
      ix.fillStyle = "#09091c"; ix.fillRect(0, 0, s, s);
      ix.fillStyle = "#dcdcdc";
      ix.font = `${s * 0.56}px LCT`;
      const r = ix.measureText("ZK");
      const w = r.actualBoundingBoxLeft + r.actualBoundingBoxRight;
      ix.fillText("ZK", (s - w) / 2 + r.actualBoundingBoxLeft, s * 0.83);
      icons[s] = ic.toDataURL("image/png");
    }
    return { share, icons };
  }, { serif: b64("fonts/libre-caslon-text.woff2"), sans: b64("fonts/public-sans.woff2"), S: SHARE });

  const write = (file, dataUrl) => fs.writeFileSync(path.join(root, file), Buffer.from(dataUrl.split(",")[1], "base64"));
  write("share.jpg", out.share);
  if (process.argv.includes("--icons")) {
    fs.mkdirSync(path.join(root, "tools/.icons"), { recursive: true });
    for (const [s, d] of Object.entries(out.icons)) write(`tools/.icons/${s}.png`, d);
    write("apple-touch-icon.png", out.icons[180]);
    write("icon-512.png", out.icons[512]);
  }
  await browser.close();
  console.log("done");
})();
