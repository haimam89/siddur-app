// Copies the web app (one folder up) into www/ for the Android build.
import { cpSync, rmSync, mkdirSync } from "node:fs";
rmSync("www", { recursive: true, force: true }); mkdirSync("www");
for (const p of ["index.html", "manifest.webmanifest", "css", "js", "img", "icons", "data"]) cpSync(`../${p}`, `www/${p}`, { recursive: true });
console.log("web files copied to www/");
