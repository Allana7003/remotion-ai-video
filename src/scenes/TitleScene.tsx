import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Theme, TitleSceneData } from "../script/types";
import { SceneContainer, subtitleStyle } from "../components/Background";
import { useSceneAnimation } from "../hooks/useAnimation";

export const TitleScene: React.FC<{
  data: TitleSceneData;
  theme: Theme;
  durationInFrames: number;
  fps?: number;
}> = ({ data, theme, durationInFrames, fps = 30 }) => {
  const frame = useCurrentFrame();

  // 统一动画调度：从 JSON 的 animation 字段读取配置
  const anim = useSceneAnimation(frame, durationInFrames, data.animation, fps);

  // 副标题淡入（无上滑）
  const subtitleOpacity = interpolate(
    frame,
    [40, 60],
    [0, 1],
    { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
  );

  // 第三行淡入
  const line3Opacity = interpolate(
    frame,
    [60, 80],
    [0, 1],
    { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
  );

  // 底部装饰线展开
  const lineWidth = interpolate(
    frame,
    [25, 45],
    [0, 200],
    { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
  );

  return (
    <SceneContainer theme={theme}>
      <div
        style={{
          textAlign: "center",
          opacity: anim.opacity,
          transform: anim.transform,
          filter: anim.filter,
          clipPath: anim.clipPath,
        }}
      >
        {/* 装饰线 */}
        <div
          style={{
            width: `${lineWidth}px`,
            height: "3px",
            background: `linear-gradient(90deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
            borderRadius: "2px",
            margin: "0 auto 40px auto",
          }}
        />

        {/* 主标题 */}
        <h1
          style={{
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontSize: "72px",
            fontWeight: 800,
            color: theme.textColor || "#ffffff",
            margin: 0,
            lineHeight: 1.1,
            background: `linear-gradient(135deg, ${theme.textColor || "#fff"} 0%, ${theme.primaryColor} 100%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {data.title}
        </h1>

        {/* 副标题——只有淡入 */}
        {data.subtitle && (
          <p
            style={{
              ...subtitleStyle(theme),
              fontSize: "28px",
              marginTop: "24px",
              opacity: subtitleOpacity,
            }}
          >
            {data.subtitle}
          </p>
        )}

        {/* 第三行 */}
        {data.subtitle2 && (
          <p
            style={{
              fontFamily: "system-ui, -apple-system, sans-serif",
              fontSize: "18px",
              color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.5)",
              marginTop: "12px",
              opacity: line3Opacity,
              letterSpacing: "3px",
            }}
          >
            {data.subtitle2}
          </p>
        )}
      </div>
    </SceneContainer>
  );
};
