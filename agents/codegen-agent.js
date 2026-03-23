const fs = require("fs");
const path = require("path");

// ============================================
// AGENTE: Code Generator
// Lê o timing calculado pelo Layout Agent e
// gera o código Remotion corrigido
// ============================================

const timingPath = path.join(__dirname, "../config/timing-output.json");
const configPath = path.join(__dirname, "../config/video-config.json");

if (!fs.existsSync(timingPath)) {
  console.error("❌ [AGENTE CODEGEN] Erro: execute o layout-agent primeiro!");
  process.exit(1);
}

const timings = JSON.parse(fs.readFileSync(timingPath, "utf-8"));
const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));

console.log("⚡ [AGENTE CODEGEN] Gerando código das cenas corrigidas...\n");

function generateSceneCode(scene, timing) {
  const bgMap = {
    hook: `radial-gradient(ellipse at 50% 40%, #2D3B2D 0%, #1a2a1a 100%)`,
    content: `linear-gradient(180deg, #2D3B2D 0%, #1e2e1e 50%, #2D3B2D 100%)`,
    climax: `radial-gradient(circle at 50% 50%, #3D2B2B 0%, #2D3B2D 100%)`,
    education: `linear-gradient(180deg, #1e2e1e 0%, #2D3B2D 100%)`,
    empathy: `radial-gradient(ellipse at 50% 50%, #2D4B2D 0%, #2D3B2D 100%)`,
    cta: `radial-gradient(ellipse at 50% 40%, #3B5B3B 0%, #2D3B2D 100%)`,
  };

  const bg = bgMap[scene.type] || bgMap.content;
  const textTimings = timing.textTimings;

  // Gera JSX para cada texto com fade-in E fade-out
  const textBlocks = textTimings
    .map((t, i) => {
      const isLast = i === textTimings.length - 1;
      const fontSize = isLast && scene.type !== "cta" ? 56 : 48;
      const color = isLast && scene.type !== "cta" ? "#E8B4A2" : "#FFFFFF";
      const weight = isLast ? 800 : 600;

      // Texto especial para PERIGO
      if (t.text === "PERIGO.") {
        return `        {/* ${t.text} */}
        {frame >= ${t.fadeInStart} && (
          <div style={{
            opacity: interpolate(frame, [${t.fadeInStart}, ${t.fadeInEnd}${t.shouldFadeOut ? `, ${t.fadeOutStart}, ${t.fadeOutEnd}` : ""}], [0, 1${t.shouldFadeOut ? ", 1, 0" : ""}], { extrapolateRight: "clamp", extrapolateLeft: "clamp" }),
            transform: \`scale(\${interpolate(frame, [${t.fadeInStart}, ${t.fadeInEnd}], [0.5, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp", easing: Easing.out(Easing.back(2)) })})\`,
            textAlign: "center",
          }}>
            <div style={{ fontSize: 90, fontWeight: 900, color: "#FF6B6B", fontFamily: "'Inter', sans-serif", textShadow: "0 0 40px rgba(255,107,107,0.5)" }}>
              ${t.text}
            </div>
          </div>
        )}`;
      }

      return `        {/* ${t.text} */}
        {frame >= ${t.fadeInStart} && (
          <div style={{
            opacity: interpolate(frame, [${t.fadeInStart}, ${t.fadeInEnd}${t.shouldFadeOut ? `, ${t.fadeOutStart}, ${t.fadeOutEnd}` : ""}], [0, 1${t.shouldFadeOut ? ", 1, 0" : ""}], { extrapolateRight: "clamp", extrapolateLeft: "clamp" }),
            transform: \`translateY(\${interpolate(frame, [${t.fadeInStart}, ${t.fadeInEnd}], [30, 0], { extrapolateRight: "clamp", extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) })}px)\`,
            textAlign: "center",
          }}>
            <div style={{ fontSize: ${fontSize}, fontWeight: ${weight}, color: "${color}", fontFamily: "'Inter', sans-serif", lineHeight: 1.4, maxWidth: 900, textShadow: "0 2px 20px rgba(0,0,0,0.3)", letterSpacing: "-0.02em" }}>
              ${t.text}
            </div>
          </div>
        )}`;
    })
    .join("\n\n");

  return { sceneId: scene.id, textBlocks, background: bg };
}

const generatedScenes = config.scenes.map((scene) => {
  const timing = timings.find((t) => t.sceneId === scene.id);
  const result = generateSceneCode(scene, timing);
  console.log(`  ✅ Cena ${scene.id} (${scene.type}) — ${timing.textTimings.length} blocos de texto`);
  return result;
});

const outputPath = path.join(__dirname, "../config/codegen-output.json");
fs.writeFileSync(outputPath, JSON.stringify(generatedScenes, null, 2));
console.log(`\n✅ [AGENTE CODEGEN] Código gerado → ${outputPath}`);
