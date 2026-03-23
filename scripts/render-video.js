const { execSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const config = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../config/video-config.json"), "utf-8")
);

const remotionPath = path.resolve(__dirname, config.remotionProject.path);
const outputPath = path.join(remotionPath, config.remotionProject.outputPath);

console.log("=== xsquads Video Render Agent ===");
console.log(`Project: ${config.project}`);
console.log(`Video: ${config.video.title}`);
console.log(`Format: ${config.video.width}x${config.video.height} @ ${config.video.fps}fps`);
console.log(`Duration: ${config.video.durationSeconds}s (${config.video.durationFrames} frames)`);
console.log(`Scenes: ${config.scenes.length}`);
console.log(`Output: ${outputPath}`);
console.log("");

// Ensure output directory exists
const outDir = path.dirname(outputPath);
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

console.log("Starting Remotion render...");
console.log("");

try {
  execSync(
    `npx remotion render ${config.remotionProject.compositionId} ${outputPath} --codec ${config.video.codec}`,
    {
      cwd: remotionPath,
      stdio: "inherit",
    }
  );

  console.log("");
  console.log("✅ Video rendered successfully!");
  console.log(`Output: ${outputPath}`);

  const stats = fs.statSync(outputPath);
  console.log(`File size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
} catch (error) {
  console.error("❌ Render failed:", error.message);
  process.exit(1);
}
