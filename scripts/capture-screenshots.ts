import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import { createGame, saveGame } from "../src/game/engine";
import { HQ_ID } from "../src/game/data";

const BASE_URL = process.env.EGGMAN_URL ?? "http://127.0.0.1:5173/";
const OUT_DIR = path.resolve("screenshots");
const LIB_DIR = "/tmp/chromium-libs";
const LIB_SUBDIR = path.join(LIB_DIR, "lib");

function ensureChromiumLibs() {
  fs.mkdirSync(LIB_DIR, { recursive: true });
  if (fs.existsSync(path.join(LIB_SUBDIR, "libnspr4.so"))) return;
  const archive = path.resolve("node_modules/@sparticuz/chromium/bin/al2023.tar.br");
  const tarPath = "/tmp/al2023.tar";
  fs.writeFileSync(tarPath, zlib.brotliDecompressSync(fs.readFileSync(archive)));
  execFileSync("tar", ["-xf", tarPath, "-C", LIB_DIR]);
}

function makeDenseBaseSave() {
  const s = createGame("mad");
  s.pendingCutscene = null;
  s.rings = 50000;
  s.scrap = 50000;
  s.science = 3000;
  s.chaos = 120;
  s.intel = 120;
  s.cp = 5;
  s.zones.greenhill.owner = "eggman";
  s.zones.greenhill.threat = 42;
  s.zones.greenhill.supplied = true;
  s.zones.greenhill.garrison = { motobug: 350, crabmeat: 180, chopper: 120 };
  s.zones.greenhill.structures = [
    "ringmine", "ringmine", "ringmine", "ringmine", "ringmine", "ringmine",
    "metalpit", "metalpit", "metalpit", "metalpit", "metalpit", "metalpit",
    "powerplant", "powerplant", "battery", "battery", "battery", "factory",
    "factory", "motobugline", "motobugline", "commandnode", "commandnode",
    "turret", "turret", "turret", "barracks", "mediahub", "radar", "depot",
  ];
  s.zones[HQ_ID].structures = ["factory", "battery", "powerplant", "commandnode", "metalpit"];
  return s;
}

async function shot(page: any, name: string, label: string) {
  const file = `${name}.png`;
  await page.screenshot({ path: path.join(OUT_DIR, file), fullPage: true });
  return { file, label, at: new Date().toISOString() };
}

async function elementShot(page: any, selector: string, name: string, label: string) {
  const file = `${name}.png`;
  const el = await page.$(selector);
  if (!el) throw new Error(`Screenshot element not found: ${selector}`);
  await el.screenshot({ path: path.join(OUT_DIR, file) });
  return { file, label, at: new Date().toISOString() };
}

async function clickText(page: any, text: string) {
  const clicked = await page.evaluate((needle: string) => {
    const preferred = Array.from(document.querySelectorAll("button, a, [role=button]")) as HTMLElement[];
    const exact = preferred.find((node) => node.innerText?.trim() === needle);
    const partial = preferred.find((node) => node.innerText?.includes(needle));
    const el = exact ?? partial;
    if (!el) return false;
    el.click();
    return true;
  }, text);
  if (!clicked) throw new Error(`Clickable text not found: ${text}`);
}

function writeGallery(items: { file: string; label: string; at: string }[]) {
  const html = `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Eggman UI screenshots</title>
<style>
body{margin:0;background:#09090b;color:#e5e7eb;font-family:ui-monospace,Menlo,Consolas,monospace}header{position:sticky;top:0;background:#111827;border-bottom:1px solid #7f1d1d;padding:12px 16px;z-index:2}h1{font-size:16px;margin:0;color:#facc15;letter-spacing:.12em}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:14px;padding:14px}.card{border:1px solid #3f3f46;background:#18181b;padding:10px}.card h2{font-size:12px;margin:0 0 8px;color:#fca5a5;letter-spacing:.08em}.card img{width:100%;height:auto;border:1px solid #52525b;background:#000}.meta{font-size:10px;color:#94a3b8;margin-top:6px}a{color:#67e8f9}</style>
</head><body><header><h1>EGGMAN EMPIRE UI SCREENSHOTS</h1><div class="meta">${new Date().toISOString()} · ${items.length} screenshots</div></header><main class="grid">
${items.map((it) => `<section class="card"><h2>${it.label}</h2><a href="${it.file}" target="_blank"><img src="${it.file}" loading="lazy"/></a><div class="meta">${it.file} · ${it.at}</div></section>`).join("\n")}
</main></body></html>`;
  fs.writeFileSync(path.join(OUT_DIR, "index.html"), html);
  fs.writeFileSync(path.join(OUT_DIR, "manifest.json"), JSON.stringify(items, null, 2));
}

ensureChromiumLibs();
fs.mkdirSync(OUT_DIR, { recursive: true });

const executablePath = await chromium.executablePath();
const browser = await puppeteer.launch({
  executablePath,
  args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"],
  headless: true,
  defaultViewport: { width: 1440, height: 1000 },
  env: { ...process.env, LD_LIBRARY_PATH: `${LIB_SUBDIR}:${process.env.LD_LIBRARY_PATH ?? ""}` },
});
const page = await browser.newPage();
const items: { file: string; label: string; at: string }[] = [];

await page.goto(BASE_URL, { waitUntil: "networkidle0", timeout: 30_000 });
items.push(await shot(page, "01-title", "Title screen"));

const save = makeDenseBaseSave();
await page.evaluate((state) => {
  localStorage.setItem("eggman-empire-save-v3", JSON.stringify(state));
}, save);
await page.reload({ waitUntil: "networkidle0", timeout: 30_000 });
await clickText(page, "ПРОДОЛЖИТЬ КАМПАНИЮ");
await new Promise((r) => setTimeout(r, 650));
items.push(await shot(page, "02-map-greenhill-dense-base", "Map: Green Hill dense base, infrastructure closed"));
await page.addStyleTag({
  content: `[data-map-tactical],[data-map-routes],[data-map-node],[data-map-hud],[data-atlas-guides]{display:none!important}`,
});
items.push(await elementShot(page, "[data-map-canvas]", "02b-map-base-only", "Map base layer only: atlas/coast/terrain inspection"));
await page.reload({ waitUntil: "networkidle0", timeout: 30_000 });
await clickText(page, "ПРОДОЛЖИТЬ КАМПАНИЮ");
await new Promise((r) => setTimeout(r, 350));

await clickText(page, "ИНФРАСТРУКТУРА");
await new Promise((r) => setTimeout(r, 350));
items.push(await shot(page, "03-map-infrastructure-open", "Map: built infrastructure open"));

await clickText(page, "ЗАВОД");
await new Promise((r) => setTimeout(r, 350));
items.push(await shot(page, "04-build-production", "Build tab: production total cost and energy forecast"));

await clickText(page, "КАРТА");
await new Promise((r) => setTimeout(r, 250));
await clickText(page, "УСИЛИТЬ");
await new Promise((r) => setTimeout(r, 350));
items.push(await shot(page, "05-force-picker-reinforce", "Force picker: compact deployment controls"));

writeGallery(items);
await browser.close();
console.log(`Wrote ${items.length} screenshots to ${OUT_DIR}`);
