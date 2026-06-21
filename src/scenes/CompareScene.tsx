import React, { useMemo } from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, CompareSceneData } from "../script/types";
import { SceneContainer, titleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

export const CompareScene: React.FC<{
  data: CompareSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const sides = [data.leftSide, data.rightSide];
  const maxItems = Math.max(sides[0].items.length, sides[1].items.length);

  // 每个 item 的累计起始帧（两边共享同一个时间轴，交错出现）
  const itemFrames = useMemo(() => {
    const frames: number[] = new Array(maxItems);
    let cursor = 20;
    for (let i = 0; i < maxItems; i++) {
      frames[i] = cursor;
      cursor += 12; // 每个 item 间隔 12 帧
    }
    return frames;
  }, [maxItems]);

  // VS 标志出场
  const vsOpacity = interpolate(frame, [10, 25], [0, 1], { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) });

  return (
    <SceneContainer theme={theme}>
      <div style={{ opacity: anim.opacity, transform: anim.transform, filter: anim.filter, clipPath: anim.clipPath, width: "100%" }}>
        <h2 style={{ ...titleStyle(theme), marginBottom: "40px", fontSize: "36px", textAlign: "center" }}>
          {data.title}
        </h2>

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", gap: "30px", position: "relative" }}>
          {/* VS 标志 */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 10,
              opacity: vsOpacity,
            }}
          >
            <div
              style={{
                width: "70px",
                height: "70px",
                borderRadius: "50%",
                background: `linear-gradient(135deg, ${data.leftSide.color}, ${data.rightSide.color})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "system-ui, sans-serif",
                fontSize: "22px",
                fontWeight: 900,
                color: "#fff",
                boxShadow: "0 0 40px rgba(0,0,0,0.4)",
                transform: "scale(1)",
              }}
            >
              VS
            </div>
          </div>

          {sides.map((side, sideIdx) => (
            <div
              key={sideIdx}
              style={{
                flex: "1",
                maxWidth: "420px",
                background: `${theme.surfaceColor || "rgba(30,30,50,0.85)"}`,
                borderRadius: "20px",
                border: `1px solid ${side.color}40`,
                padding: "30px 28px",
                backdropFilter: "blur(12px)",
              }}
            >
              {/* 侧标题 */}
              <div
                style={{
                  fontFamily: "system-ui, sans-serif",
                  fontSize: "22px",
                  fontWeight: 700,
                  color: side.color,
                  textAlign: "center",
                  marginBottom: "24px",
                  paddingBottom: "14px",
                  borderBottom: `2px solid ${side.color}30`,
                }}
              >
                {side.label}
              </div>

              {/* Items */}
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {side.items.map((item, i) => {
                  const itemStart = itemFrames[i] ?? 9999;
                  const show = frame >= itemStart;

                  const itemOpacity = interpolate(
                    frame, [itemStart, itemStart + 10], [0, 1],
                    { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
                  );

                  if (!show) return null;

                  return (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        opacity: itemOpacity,
                      }}
                    >
                      {/* 色条 */}
                      <div
                        style={{
                          width: "4px",
                          height: "28px",
                          borderRadius: "2px",
                          background: side.color,
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          fontFamily: "system-ui, sans-serif",
                          fontSize: "16px",
                          fontWeight: 500,
                          color: theme.textColor || "#fff",
                          lineHeight: 1.5,
                        }}
                      >
                        {item}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SceneContainer>
  );
};
