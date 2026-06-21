import React from "react";
import { interpolate, Easing, useCurrentFrame } from "remotion";
import { Theme } from "../script/types";

/**
 * 单行文字动画（逐字出现）
 */
export const AnimatedLine: React.FC<{
  text: string;
  startFrame?: number;
  theme: Theme;
  style?: React.CSSProperties;
  fontSize?: number;
}> = ({ text, startFrame = 0, theme, style, fontSize = 42 }) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 20],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontSize: `${fontSize}px`,
        fontWeight: 700,
        color: theme.primaryColor,
        opacity,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/**
 * 逐字打字机效果
 */
export const TypewriterText: React.FC<{
  text: string;
  startFrame?: number;
  charPerFrame?: number;
  theme: Theme;
  style?: React.CSSProperties;
}> = ({ text, startFrame = 0, charPerFrame = 2, theme, style }) => {
  const frame = useCurrentFrame();

  const visibleCount = Math.max(
    0,
    Math.min(text.length, Math.floor((frame - startFrame) * charPerFrame))
  );

  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 5],
    [0, 1],
    { extrapolateLeft: "clamp" }
  );

  return (
    <span
      style={{
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: theme.textColor || "#ffffff",
        opacity,
        ...style,
      }}
    >
      {text.slice(0, visibleCount)}
      {visibleCount < text.length && (
        <span style={{ color: theme.primaryColor, opacity: 0.7 }}>|</span>
      )}
    </span>
  );
};
