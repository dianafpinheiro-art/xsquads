const { execSync } = require("child_process");
const path = require("path");
const fs = require("fs");

// ============================================
// AGENTE: Render
// Renderiza o vídeo final usando Remotion
// ============================================

const configPath = path.join(__dirname, "../config/video-config.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
const remotionPath = path.resolve(__dirname, "..", config.remotionProject.path);
const outputPath = path.join(remotionPath, config.remotionProject.outputPath);

console.log("🎬 [AGENTE RENDER] Iniciando renderização...\n");
console.log(`  Projeto: ${config.project}`);
console.log(`  Formato: ${config.video.width}x${config.video.height} @ ${config.video.fps}fps`);
console.log(`  Duração: ${config.video.durationSeconds}s`);
console.log(`  Output: ${outputPath}\n`);

const outDir = path.dirname(outputPath);
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

try {
  execSync(
    `npx remotion render ${config.remotionProject.compositionId} ${outputPath} --codec ${config.video.codec}`,
    { cwd: remotionPath, stdio: "inherit" }
  );

  const stats = fs.statSync(outputPath);
  console.log(`\n✅ [AGENTE RENDER] Vídeo renderizado!`);
  console.log(`  📁 ${outputPath}`);
  console.log(`  📦 ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
} catch (error) {
  console.error(`\n❌ [AGENTE RENDER] Falha: ${error.message}`);
  process.exit(1);
}
