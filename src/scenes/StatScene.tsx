import React from "react";
import { useCurrentFrame, interpolate, Easing, spring } from "remotion";
import { Theme, StatSceneData } from "../script/types";
import { SceneContainer } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

/**
 * 大数字展示场景
 *
 * 核心效果：标题淡入 → 数字从 0 滚动到目标值 → 副标题淡入
 */
export const StatScene: React.FC<{
  data: StatSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  const decimalPlaces = data.decimalPlaces ?? 0;
  const counterStart = 25;

  // 数字滚动动画：从 0 增长到目标值
  const counterProgress = spring({
    frame: frame - counterStart,
    fps,
    config: { damping: 12, mass: 0.5, stiffness: 50 },
  });
  const currentValue = interpolate(
    counterProgress,
    [0, 1],
    [0, data.value],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const displayValue = data.prefix
    ? `${data.prefix}${currentValue.toFixed(decimalPlaces)}`
    : currentValue.toFixed(decimalPlaces);

  // 标题淡入
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) });

  // 数字淡入（稍晚）
  const numberOpacity = interpolate(frame, [counterStart, counterStart + 15], [0, 1], { extrapolateLeft: "clamp" });

  // 副标题淡入（更晚）
  const subOpacity = interpolate(frame, [counterStart + 30, counterStart + 50], [0, 1], { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) });

  // 单位 / 后缀
  const unitOpacity = interpolate(frame, [counterStart + 10, counterStart + 25], [0, 1], { extrapolateLeft: "clamp" });

  return (
    <SceneContainer theme={theme}>
      <div
        style={{
          opacity: anim.opacity,
          transform: anim.transform,
          filter: anim.filter,
          clipPath: anim.clipPath,
          textAlign: "center",
          width: "100%",
        }}
      >
        {/* 标题 */}
        <div
          style={{
            opacity: titleOpacity,
            fontFamily: "system-ui, sans-serif",
            fontSize: "32px",
            fontWeight: 600,
            color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.7)",
            marginBottom: "20px",
          }}
        >
          {data.title}
        </div>

        {/* 大数字 */}
        <div
          style={{
            opacity: numberOpacity,
            fontFamily: "system-ui, sans-serif",
            fontSize: "120px",
            fontWeight: 900,
            lineHeight: 1,
            background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            marginBottom: "10px",
            letterSpacing: "2px",
          }}
        >
          {displayValue}
        </div>

        {/* 单位 */}
        {data.unit && (
          <div
            style={{
              opacity: unitOpacity,
              fontFamily: "system-ui, sans-serif",
              fontSize: "28px",
              fontWeight: 600,
              color: theme.textColor || "#ffffff",
              marginBottom: "30px",
            }}
          >
            {data.unit}
          </div>
        )}

        {/* 装饰线 */}
        <div
          style={{
            width: "100px",
            height: "4px",
            borderRadius: "2px",
            background: `linear-gradient(90deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
            margin: "0 auto 30px auto",
            opacity: subOpacity,
          }}
        />

        {/* 副标题 */}
        {data.subtitle && (
          <div
            style={{
              opacity: subOpacity,
              fontFamily: "system-ui, sans-serif",
              fontSize: "20px",
              fontWeight: 400,
              color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.5)",
            }}
          >
            {data.subtitle}
          </div>
        )}
      </div>
    </SceneContainer>
  );
};
