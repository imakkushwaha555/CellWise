// Check per-page metadata and required documentation-site files.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

const siteDir = new URL("../site/", import.meta.url);
const root = new URL("../", import.meta.url);
const pageFiles = readdirSync(siteDir).filter((name) => name.endsWith(".html")).sort();
assert.equal(pageFiles.length, 7, "The site should have a landing page, four tutorials, and two installation guides.");

const titles = new Set();
const descriptions = new Set();
for (const file of pageFiles) {
  const html = readFileSync(new URL(file, siteDir), "utf8");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  const jsonLd = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)?.[1];

  assert.ok(title, `${file} must have a title.`);
  assert.ok(description, `${file} must have a meta description.`);
  assert.ok(canonical, `${file} must have a canonical URL.`);
  assert.ok(html.includes('property="og:title"') && html.includes('property="og:description"'), `${file} must have Open Graph metadata.`);
  assert.ok(html.includes('name="twitter:card"') && html.includes('name="twitter:image"'), `${file} must have Twitter card metadata.`);
  assert.ok(jsonLd, `${file} must have JSON-LD.`);
  assert.equal(JSON.parse(jsonLd)["@type"], "SoftwareApplication", `${file} JSON-LD must describe the application.`);
  assert.ok(html.includes("Not affiliated with or endorsed by Microsoft."), `${file} must include the disclaimer.`);
  assert.ok(!/<img\b(?![^>]*\balt=)[^>]*>/i.test(html), `${file} images must have alt text.`);
  assert.ok(canonical.endsWith(file === "index.html" ? "/" : `/${basename(file)}`), `${file} canonical path must match the page.`);
  assert.ok(!titles.has(title), `${file} title must be unique.`);
  assert.ok(!descriptions.has(description), `${file} description must be unique.`);
  titles.add(title);
  descriptions.add(description);
}

const robots = readFileSync(new URL("robots.txt", siteDir), "utf8");
const sitemap = readFileSync(new URL("sitemap.xml", siteDir), "utf8");
assert.ok(robots.includes("{{BASE_URL}}/sitemap.xml"), "robots.txt must declare the sitemap.");
assert.equal((sitemap.match(/<url>/g) ?? []).length, pageFiles.length, "Sitemap must include every page.");
assert.ok(readFileSync(new URL("style.css", siteDir), "utf8").includes("@media"), "The site stylesheet must include a mobile layout.");
assert.ok(readFileSync(new URL("assets/formula-example.svg", root), "utf8").includes("Illustration only"), "The formula visual must be labeled as an illustration.");
const installationGuide = readFileSync(new URL("install.html", siteDir), "utf8");
assert.ok(installationGuide.includes("youtube.com/watch?v=XXsAw2UUiQo"), "The installation guide must link to the Microsoft Learn sideloading video.");
assert.ok(installationGuide.includes("Trusted Add-in Catalogs") && installationGuide.includes("SHARED FOLDER"), "The installation guide must document the tested Windows catalog route.");
for (const image of ["install-step-1-addins.svg", "install-step-2-shared-folder.svg", "install-step-3-taskpane.svg"]) {
  assert.ok(installationGuide.includes(image), `The installation guide must include ${image}.`);
  assert.ok(readFileSync(new URL(`assets/${image}`, root), "utf8").includes("Illustration only"), `${image} must be identified as an illustration.`);
}
const compatibilityGuide = readFileSync(new URL("older-word-versions.html", siteDir), "utf8");
assert.ok(compatibilityGuide.includes("7668.1000"), "The compatibility guide must state the WordApi 1.3 minimum build.");
assert.ok(compatibilityGuide.includes("Word 2016 for Windows"), "The compatibility guide must cover Word 2016.");

const sourceManifest = readFileSync(new URL("manifest.xml", root), "utf8");
assert.ok(sourceManifest.includes("https://localhost:3000"), "The source manifest should retain localhost URLs for local development.");
assert.ok(!sourceManifest.includes("github.com/OWNER"), "The source manifest must not contain OWNER placeholders.");

console.log("Pages metadata checks passed.");
