/**
 * Downloads the Amiri mushaf font into assets/fonts so the app can render the
 * Qur'an in an authentic typeface. Run once: `npm run fonts`.
 * After it finishes, re-enable the useFonts block in app/_layout.tsx.
 */
const fs = require("fs");
const path = require("path");
const https = require("https");

const FONTS = {
  "Amiri-Regular.ttf":
    "https://github.com/google/fonts/raw/main/ofl/amiri/Amiri-Regular.ttf",
  "Amiri-Bold.ttf":
    "https://github.com/google/fonts/raw/main/ofl/amiri/Amiri-Bold.ttf",
};

const outDir = path.join(__dirname, "..", "assets", "fonts");
fs.mkdirSync(outDir, { recursive: true });

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const get = (u) =>
      https
        .get(u, (res) => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            return get(res.headers.location); // follow redirect
          }
          if (res.statusCode !== 200) {
            return reject(new Error(`HTTP ${res.statusCode} for ${u}`));
          }
          res.pipe(file);
          file.on("finish", () => file.close(resolve));
        })
        .on("error", reject);
    get(url);
  });
}

(async () => {
  for (const [name, url] of Object.entries(FONTS)) {
    process.stdout.write(`Downloading ${name}… `);
    await download(url, path.join(outDir, name));
    console.log("done");
  }
  console.log("\nFonts ready in assets/fonts. Re-enable useFonts in app/_layout.tsx.");
})().catch((e) => {
  console.error("Font download failed:", e.message);
  process.exit(1);
});
