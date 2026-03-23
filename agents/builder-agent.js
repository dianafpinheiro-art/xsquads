const fs = require("fs");
const path = require("path");

// ============================================
// AGENTE: Scene Builder
// Monta o arquivo Remotion final usando o
// output dos agentes anteriores (layout + codegen)
// ============================================

const codegenPath = path.join(__dirname, "../config/codegen-output.json");
const configPath = path.join(__dirname, "../config/video-config.json");

if (!fs.existsSync(codegenPath)) {
  console.error("❌ [AGENTE BUILDER] Erro: execute o codegen-agent primeiro!");
  process.exit(1);
}

const scenes = JSON.parse(fs.readFileSync(codegenPath, "utf-8"));
const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));

console.log("🔨 [AGENTE BUILDER] Montando composição Remotion final...\n");

const sceneComponents = scenes
  .map((scene) => {
    const sceneConfig = config.scenes.find((s) => s.id === scene.sceneId);
    const hasNeuralNetwork =
      sceneConfig.visualElements.includes("neural-network");
    const hasBrain =
      sceneConfig.visualElements.includes("brain-icon") ||
      sceneConfig.visualElements.includes("brain-alert");
    const hasParticles = sceneConfig.visualElements.includes("particles") || sceneConfig.visualElements.includes("sand-particles");
    const isAlert = sceneConfig.type === "climax";
    const isCta = sceneConfig.type === "cta";

    return `
// CENA ${scene.sceneId}
const Scene${scene.sceneId}: React.FC = () => {
  const frame = useCurrentFrame();
  ${isAlert ? `const dangerFlash = frame > 60 ? interpolate(Math.sin(frame * 0.15), [-1, 1], [0, 0.08]) : 0;` : ""}

  return (
    <SceneContainer background={\`${scene.background}\`}>
      ${hasNeuralNetwork ? `<NeuralNetwork color={COLORS.sage} glowColor={COLORS.peach} opacity={0.15} />` : ""}
      ${hasParticles ? `<Particles count={20} colors={[COLORS.sage, COLORS.peach]} />` : ""}
      ${isAlert ? `<div style={{ position: "absolute", inset: 0, backgroundColor: "#FF0000", opacity: dangerFlash, pointerEvents: "none", zIndex: 5 }} />` : ""}

      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 30,
        zIndex: 10,
        position: "absolute",
        inset: 0,
        padding: "180px 60px",
      }}>
${scene.textBlocks}
      </div>

      ${isCta ? `
      {frame >= 80 && (
        <div style={{
          position: "absolute",
          bottom: 220,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: interpolate(frame, [80, 95], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" }),
          zIndex: 10,
        }}>
          <HeartIcon size={50} color={COLORS.peach} />
        </div>
      )}` : ""}

      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)", pointerEvents: "none" }} />
    </SceneContainer>
  );
};`;
  })
  .join("\n");

const fullFile = `import React from "react";
import {
  useCurrentFrame,
  AbsoluteFill,
  Sequence,
  interpolate,
  Easing,
} from "remotion";
import { Particles } from "./components/Particles";
import { NeuralNetwork } from "./components/NeuralNetwork";
import { BrainIcon } from "./components/BrainIcon";
import { ProgressBar } from "./components/ProgressBar";
import { HeartIcon } from "./components/SensoryIcon";

const COLORS = {
  sage: "#8BA888",
  peach: "#E8B4A2",
  darkGreen: "#2D3B2D",
  lightPeach: "#FDF0EB",
  white: "#FFFFFF",
};

const SceneContainer: React.FC<{
  background: string;
  children: React.ReactNode;
}> = ({ background, children }) => (
  <AbsoluteFill
    style={{
      background,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {children}
  </AbsoluteFill>
);
${sceneComponents}

// COMPOSIÇÃO PRINCIPAL
export const SeletividadeAlimentar: React.FC = () => {
  const frame = useCurrentFrame();

  const scenes = [
${config.scenes.map((s) => `    { start: ${s.startFrame}, duration: ${s.duration} },`).join("\n")}
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.darkGreen }}>
${config.scenes.map((s, i) => `      <Sequence from={scenes[${i}].start} durationInFrames={scenes[${i}].duration}><Scene${s.id} /></Sequence>`).join("\n")}

      <ProgressBar totalFrames={1500} />

      {frame < 20 && (
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#000", opacity: interpolate(frame, [0, 20], [1, 0], { extrapolateRight: "clamp" }), zIndex: 200 }} />
      )}
      {frame > 1470 && (
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#000", opacity: interpolate(frame, [1470, 1500], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), zIndex: 200 }} />
      )}
    </AbsoluteFill>
  );
};
`;

const remotionPath = path.resolve(__dirname, "..", config.remotionProject.path);
const outputFile = path.join(remotionPath, "src/SeletividadeAlimentar.tsx");

fs.writeFileSync(outputFile, fullFile);
console.log(`  ✅ Arquivo gerado: ${outputFile}`);
console.log(`  📝 ${scenes.length} cenas escritas`);
console.log(`\n✅ [AGENTE BUILDER] Composição Remotion montada com sucesso!`);
