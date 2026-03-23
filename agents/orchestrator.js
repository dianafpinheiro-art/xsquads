const { execSync } = require("child_process");
const path = require("path");

// ============================================
// ORQUESTRADOR xsquads
// Executa todos os agentes em sequência:
// 1. Layout Agent → calcula timing
// 2. Codegen Agent → gera código das cenas
// 3. Builder Agent → monta arquivo Remotion
// 4. Render Agent → renderiza MP4
// ============================================

const agentsDir = __dirname;

const agents = [
  { name: "Layout Agent", file: "layout-agent.js" },
  { name: "Codegen Agent", file: "codegen-agent.js" },
  { name: "Builder Agent", file: "builder-agent.js" },
  { name: "Render Agent", file: "render-agent.js" },
];

console.log("╔══════════════════════════════════════╗");
console.log("║     🤖 xsquads Video Pipeline 🤖     ║");
console.log("║   Seletividade Com Amor              ║");
console.log("╚══════════════════════════════════════╝\n");

let step = 1;
for (const agent of agents) {
  console.log(`\n${"═".repeat(50)}`);
  console.log(`PASSO ${step}/${agents.length}: ${agent.name}`);
  console.log(`${"═".repeat(50)}\n`);

  try {
    execSync(`node ${path.join(agentsDir, agent.file)}`, {
      stdio: "inherit",
      cwd: path.join(agentsDir, ".."),
    });
    console.log(`\n✅ ${agent.name} concluído!`);
  } catch (error) {
    console.error(`\n❌ ${agent.name} falhou! Abortando pipeline.`);
    process.exit(1);
  }
  step++;
}

console.log(`\n${"═".repeat(50)}`);
console.log("🎉 PIPELINE COMPLETO!");
console.log(`${"═".repeat(50)}`);
