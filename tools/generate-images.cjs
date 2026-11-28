// Regenerates share.jpg (social preview) and favicon PNGs from the site font.
// Usage: node tools/generate-images.cjs   (requires Playwright: npm i -D playwright)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const font = fs.readFileSync(path.join(root, "fonts/libre-caslon-text.woff2")).toString("base64");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent("<html><body></body></html>");
  const out = await page.evaluate(async (font) => {
    const f = new FontFace("LCT", `url(data:font/woff2;base64,${font})`);
    await f.load();
    document.fonts.add(f);
    const put = (x, t, size, inkLeft, baseline, ls = 0) => {
      x.font = `${size}px LCT`;
      x.letterSpacing = `${ls}px`;
      const r = x.measureText(t);
      x.fillText(t, inkLeft + r.actualBoundingBoxLeft, baseline);
      x.letterSpacing = "0px";
    };

    // Social share image, 1200x630
    const c = document.createElement("canvas");
    c.width = 1200; c.height = 630;
    const x = c.getContext("2d");
    x.fillStyle = "#0a081d"; x.fillRect(0, 0, 1200, 630);
    x.fillStyle = "#1f1f29";
    put(x, "Zaretsky-Kreiner Art Advisory", 78.5, 37, 107, -0.25);
    put(x, "Z", 560, 28, 584);
    put(x, "K", 560, 412, 584);
    put(x, "A", 287, 747, 380);
    put(x, "A", 327, 909, 585);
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
  }, font);

  const write = (file, dataUrl) => fs.writeFileSync(path.join(root, file), Buffer.from(dataUrl.split(",")[1], "base64"));
  write("share.jpg", out.share);
  fs.mkdirSync(path.join(root, "tools/.icons"), { recursive: true });
  for (const [s, d] of Object.entries(out.icons)) write(`tools/.icons/${s}.png`, d);
  write("apple-touch-icon.png", out.icons[180]);
  write("icon-512.png", out.icons[512]);
  await browser.close();
  console.log("done");
})();
