const fs = require("fs");
const path = require("path");

const root = process.cwd();
const requiredFiles = [
  "project.config.json",
  "package.json",
  "index.html",
  "styles.css",
  "script.js",
  "web-app.js",
  "miniprogram/app.json",
  "miniprogram/app.ts",
  "miniprogram/pages/review/index.ts",
  "miniprogram/pages/history/index.ts",
  "miniprogram/utils/storage.ts",
  "miniprogram/components/mood-picker/index.ts",
  "miniprogram/components/dynamic-text-list/index.ts",
  "miniprogram/components/save-status-bar/index.ts",
  "miniprogram/components/date-sheet/index.ts"
];

const jsonFiles = [
  "project.config.json",
  "package.json",
  "sitemap.json",
  "miniprogram/app.json",
  "miniprogram/pages/review/index.json",
  "miniprogram/pages/history/index.json",
  "miniprogram/components/mood-picker/index.json",
  "miniprogram/components/dynamic-text-list/index.json",
  "miniprogram/components/save-status-bar/index.json",
  "miniprogram/components/date-sheet/index.json"
];

const missingFiles = requiredFiles.filter((file) => !fs.existsSync(path.join(root, file)));

if (missingFiles.length) {
  console.error("Missing required files:");
  missingFiles.forEach((file) => console.error(`- ${file}`));
  process.exit(1);
}

for (const file of jsonFiles) {
  const fullPath = path.join(root, file);
  try {
    JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch (error) {
    console.error(`Invalid JSON in ${file}`);
    console.error(error.message);
    process.exit(1);
  }
}

try {
  // Syntax check for the browser bundle without executing it.
  // eslint-disable-next-line no-new-func
  new Function(fs.readFileSync(path.join(root, "script.js"), "utf8"));
} catch (error) {
  console.error("Invalid JavaScript in script.js");
  console.error(error.message);
  process.exit(1);
}

try {
  // Syntax check for the active web preview bundle.
  // eslint-disable-next-line no-new-func
  new Function(fs.readFileSync(path.join(root, "web-app.js"), "utf8"));
} catch (error) {
  console.error("Invalid JavaScript in web-app.js");
  console.error(error.message);
  process.exit(1);
}

console.log("Validation passed.");
