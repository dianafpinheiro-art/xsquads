const fs = require("fs");
const path = require("path");

// ============================================
// AGENTE: Layout & Timing
// Responsável por calcular tempos de fade-in/out
// para que textos NUNCA se sobreponham
// ============================================

const configPath = path.join(__dirname, "../config/video-config.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));

console.log("🧠 [AGENTE LAYOUT] Iniciando análise de timing...\n");

const sceneTimings = config.scenes.map((scene) => {
  const textCount = scene.text.length;
  const frameBudget = scene.duration;
  const transitionFrames = 15; // fade in/out
  const pauseFrames = 5; // pausa entre textos

  // Divide o tempo igualmente entre os textos da cena
  const availableFrames = frameBudget - transitionFrames; // reserva pra transição final
  const framesPerText = Math.floor(availableFrames / textCount);

  const textTimings = scene.text.map((text, i) => {
    const fadeInStart = i * framesPerText;
    const fadeInEnd = fadeInStart + 15;
    const fadeOutStart = fadeInStart + framesPerText - 20;
    const fadeOutEnd = fadeInStart + framesPerText - 5;

    return {
      text,
      fadeInStart,
      fadeInEnd,
      visibleStart: fadeInEnd,
      visibleEnd: fadeOutStart,
      fadeOutStart,
      fadeOutEnd,
      // Último texto da cena NÃO faz fade out (segura até transição)
      shouldFadeOut: i < textCount - 1,
    };
  });

  console.log(`  Cena ${scene.id} (${scene.type}):`);
  textTimings.forEach((t) => {
    console.log(`    "${t.text.substring(0, 40)}..." → in:${t.fadeInStart}-${t.fadeInEnd} | out:${t.fadeOutStart}-${t.fadeOutEnd} | fadeOut:${t.shouldFadeOut}`);
  });

  return {
    sceneId: scene.id,
    type: scene.type,
    duration: scene.duration,
    textTimings,
  };
});

// Salva resultado para os outros agentes consumirem
const outputPath = path.join(__dirname, "../config/timing-output.json");
fs.writeFileSync(outputPath, JSON.stringify(sceneTimings, null, 2));
console.log(`\n✅ [AGENTE LAYOUT] Timing calculado → ${outputPath}`);
