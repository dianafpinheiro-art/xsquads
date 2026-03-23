const { execSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const config = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../config/video-config.json"), "utf-8")
);

const remotionPath = path.resolve(__dirname, config.remotionProject.path);

console.log("=== xsquads Video Preview ===");
console.log(`Opening Remotion Studio for: ${config.project}`);
console.log("");

try {
  execSync("npx remotion studio", {
    cwd: remotionPath,
    stdio: "inherit",
  });
} catch (error) {
  console.error("Preview failed:", error.message);
  process.exit(1);
}
