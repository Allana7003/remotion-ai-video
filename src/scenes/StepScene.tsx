import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, StepSceneData } from "../script/types";
import { SceneContainer, titleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

// ============================================================
// 步骤流程图场景
//
// 视觉效果：横向连接的步骤节点，圆圈数字 + 连接线 + 描述卡片
//           每一步依次出现，连线从左向右生长
// ============================================================

const STEP_ICONS: Record<string, string> = {
  "idea": "💡",
  "search": "🔍",
  "data": "📊",
  "code": "💻",
  "train": "⚙️",
  "test": "🧪",
  "deploy": "🚀",
  "monitor": "📈",
  "brain": "🧠",
  "robot": "🤖",
  "chat": "💬",
  "star": "⭐",
  "target": "🎯",
  "light": "✨",
  "gear": "🔧",
  "rocket": "🚀",
};

export const StepScene: React.FC<{
  data: StepSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const { steps, direction = "horizontal" } = data;
  const isHorizontal = direction === "horizontal";

  const staggerDelay = 20;
  const stepAnimDuration = 15;
  const titleFadeIn = 20;

  const titleOpacity = interpolate(frame, [0, titleFadeIn], [0, 1], { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) });

  return (
    <SceneContainer theme={theme}>
      <div style={{ opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath, width: "100%" }}>
        <h2 style={{ ...titleStyle(theme), marginBottom: "40px", fontSize: "36px", textAlign: "center", opacity: titleOpacity }}>
          {data.title}
        </h2>

        <div
          style={{
            display: "flex",
            flexDirection: isHorizontal ? "row" : "column",
            alignItems: isHorizontal ? "flex-start" : "center",
            justifyContent: "center",
            gap: isHorizontal ? "0" : "30px",
            position: "relative",
            padding: isHorizontal ? "0 20px" : "20px 0",
          }}
        >
          {steps.map((step, i) => {
            const stepStart = titleFadeIn + 10 + i * staggerDelay;
            const opacity = interpolate(frame, [stepStart, stepStart + 10], [0, 1], { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) });

            const show = frame >= stepStart;
            const nextShow = frame >= stepStart + staggerDelay - 5;
            const connectProgress = interpolate(frame, [stepStart + stepAnimDuration - 5, stepStart + staggerDelay - 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

            const icon = step.icon && STEP_ICONS[step.icon] ? STEP_ICONS[step.icon] : `0${i + 1}`.slice(-2);

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: isHorizontal ? "column" : "row",
                  alignItems: "center",
                  position: "relative",
                  opacity: show ? opacity : 0,
                  flexShrink: 0,
                }}
              >
                {/* 步骤数字圆点 */}
                <div
                  style={{
                    width: "64px",
                    height: "64px",
                    borderRadius: "50%",
                    background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "system-ui, sans-serif",
                    fontSize: "26px",
                    fontWeight: 800,
                    color: "#fff",
                    boxShadow: `0 0 30px ${theme.primaryColor}50`,
                    position: "relative",
                    zIndex: 2,
                    flexShrink: 0,
                  }}
                >
                  {step.icon ? icon : i + 1}
                </div>

                {/* 连接线 */}
                {i < steps.length - 1 && (
                  <div
                    style={{
                      position: "absolute",
                      ...(isHorizontal
                        ? { left: "64px", top: "32px", width: `calc(100% + ${staggerDelay > 25 ? 60 : 40}px)`, height: "3px" }
                        : { top: "64px", left: "32px", height: `calc(100% + ${30}px)`, width: "3px" }
                      ),
                      background: `linear-gradient(90deg, ${theme.primaryColor}80, ${theme.secondaryColor}40)`,
                      zIndex: 0,
                    }}
                  >
                    {/* 连接线生长动画 */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: `linear-gradient(90deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
                        transform: nextShow ? `scaleX(${connectProgress})` : "scaleX(0)",
                        transformOrigin: "left center",
                        borderRadius: "2px",
                      }}
                    />
                  </div>
                )}

                {/* 描述卡片 */}
                <div
                  style={{
                    ...(isHorizontal
                      ? { marginTop: "16px" }
                      : { marginLeft: "24px" }
                    ),
                    background: `${theme.surfaceColor || "rgba(30, 30, 50, 0.85)"}`,
                    borderRadius: "16px",
                    border: `1px solid ${theme.primaryColor}30`,
                    padding: isHorizontal ? "16px 20px" : "14px 20px",
                    minWidth: isHorizontal ? "160px" : "260px",
                    maxWidth: isHorizontal ? "200px" : "400px",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: "17px", fontWeight: 700, color: theme.textColor || "#fff", marginBottom: "6px" }}>
                    {step.title}
                  </div>
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: "14px", fontWeight: 400, color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.7)", lineHeight: 1.5 }}>
                    {step.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneContainer>
  );
};
