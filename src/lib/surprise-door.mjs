// The password on the Surprise me website. Thomas gives it to people who ask.
// This repository is public, so the password itself is not here. To change it, run
//   node src/lib/surprise-door.mjs "the new password"
// and paste what it prints over the two lines below. Everybody then has to type the new one.
import { createHash, scryptSync, timingSafeEqual } from "node:crypto";

const SALT = "a60c1efec71fc904ffdec83426ce0066";
const CHECK = "eed8d758553e14200b768e4a32cf13cb4bf27d819a4a3bdaa20d3b15aee9ccf6";

export const COOKIE = "surprise_me";
/** Capitals, spaces, accents and punctuation don't matter: phones add them. @param {string} s */
export const tidy = (s) => s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g, "");
/** What the browser keeps once the password was right. @param {string} password */
export const tokenFor = (password, salt = SALT) => scryptSync(tidy(password), salt, 32).toString("base64url");
/** @param {string} token */
const checkFor = (token) => createHash("sha256").update(token).digest("hex");
/** @param {string | undefined} token */
export const fits = (token) => !!token && timingSafeEqual(Buffer.from(checkFor(token), "hex"), Buffer.from(CHECK, "hex"));

// The App Store listing links to the help and privacy page. The door page and a shared drink need their letters and pictures.
/** @param {string} path */
export const isOpen = (path) => /^\/surprise-me\/(privacy\.html|door\.html|door\.webp|app\.css|app\.webmanifest|sw\.js|(a|f|icon)\/[\w.-]+)$/.test(path);
/** @param {string} path */
export const isPage = (path) => /^\/surprise-me\/?(index\.html)?$/.test(path);

if (process.argv[1]?.endsWith("surprise-door.mjs") && process.argv[2]) {
  const salt = createHash("sha256").update(String(Date.now() + Math.random())).digest("hex").slice(0, 32);
  console.log(`const SALT = "${salt}";\nconst CHECK = "${checkFor(tokenFor(process.argv[2], salt))}";`);
}
