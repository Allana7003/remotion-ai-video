import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, CardGridSceneData } from "../script/types";
import { SceneContainer, titleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

// ============================================================
// 卡片网格场景
//
// 视觉效果：网格排列的信息卡片，逐一淡入 + 轻微上浮
//           玻璃拟态风格卡片，不同颜色高亮，适合展示人物/数据点/概念
// ============================================================

const CARD_COLORS = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#3b82f6", "#a855f7", "#14b8a6"];

const CARD_ICONS: Record<string, string> = {
  "person": "👤",
  "company": "🏢",
  "idea": "💡",
  "data": "📊",
  "chart": "📈",
  "world": "🌍",
  "robot": "🤖",
  "brain": "🧠",
  "star": "⭐",
  "heart": "❤️",
  "fire": "🔥",
  "light": "💡",
  "money": "💰",
  "growth": "📈",
  "target": "🎯",
  "award": "🏆",
  "gear": "⚙️",
  "code": "💻",
  "chat": "💬",
};

export const CardGridScene: React.FC<{
  data: CardGridSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const { cards, columns = 3 } = data;
  const titleFadeIn = 20;
  const staggerDelay = 10;
  const cardAnimDuration = 20;

  const titleOpacity = interpolate(frame, [0, titleFadeIn], [0, 1], { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) });

  return (
    <SceneContainer theme={theme}>
      <div style={{ opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath, width: "100%" }}>
        <h2 style={{ ...titleStyle(theme), marginBottom: "36px", fontSize: "36px", textAlign: "center", opacity: titleOpacity }}>
          {data.title}
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${Math.min(columns, cards.length)}, 1fr)`,
            gap: "20px",
            maxWidth: "1100px",
            margin: "0 auto",
          }}
        >
          {cards.map((card, i) => {
            const row = Math.floor(i / columns);
            const cardStart = titleFadeIn + 10 + row * staggerDelay + (i % columns) * 6;
            const opacity = interpolate(frame, [cardStart, cardStart + 12], [0, 1], { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) });

            const show = frame >= cardStart;
            const cardColor = card.color || CARD_COLORS[i % CARD_COLORS.length];
            const icon = card.icon && CARD_ICONS[card.icon] ? CARD_ICONS[card.icon] : null;

            return (
              <div
                key={i}
                style={{
                  display: show ? "block" : "none",
                  opacity,
                  background: `${theme.surfaceColor || "rgba(30, 30, 50, 0.85)"}`,
                  borderRadius: "20px",
                  border: `1px solid ${cardColor}40`,
                  padding: "28px 24px",
                  backdropFilter: "blur(12px)",
                  transition: "transform 0.1s",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* 顶部色条 */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "4px",
                    background: `linear-gradient(90deg, ${cardColor}, ${cardColor}80)`,
                    borderRadius: "20px 20px 0 0",
                  }}
                />

                {/* 图标 */}
                {icon && (
                  <div
                    style={{
                      fontSize: "40px",
                      marginBottom: "12px",
                      lineHeight: 1,
                    }}
                  >
                    {icon}
                  </div>
                )}

                {/* 标题 */}
                <div
                  style={{
                    fontFamily: "system-ui, sans-serif",
                    fontSize: "20px",
                    fontWeight: 700,
                    color: theme.textColor || "#ffffff",
                    marginBottom: card.subtitle || card.value ? "6px" : "0",
                  }}
                >
                  {card.title}
                </div>

                {/* 数值 */}
                {card.value && (
                  <div
                    style={{
                      fontFamily: "system-ui, sans-serif",
                      fontSize: "32px",
                      fontWeight: 900,
                      background: `linear-gradient(135deg, ${cardColor}, ${theme.textColor || "#fff"})`,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      marginBottom: "6px",
                    }}
                  >
                    {card.value}
                  </div>
                )}

                {/* 副标题 */}
                {card.subtitle && (
                  <div
                    style={{
                      fontFamily: "system-ui, sans-serif",
                      fontSize: "14px",
                      fontWeight: 500,
                      color: cardColor,
                      marginBottom: card.description ? "10px" : "0",
                    }}
                  >
                    {card.subtitle}
                  </div>
                )}

                {/* 描述 */}
                {card.description && (
                  <div
                    style={{
                      fontFamily: "system-ui, sans-serif",
                      fontSize: "14px",
                      fontWeight: 400,
                      color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.7)",
                      lineHeight: 1.6,
                      marginTop: "4px",
                    }}
                  >
                    {card.description}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SceneContainer>
  );
};
