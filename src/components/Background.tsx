import React from "react";
import { Theme } from "../script/types";

const containerStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  position: "relative",
};

const innerStyle: React.CSSProperties = {
  maxWidth: "1200px",
  width: "100%",
  padding: "60px",
  position: "relative",
  zIndex: 2,
};

export const SceneContainer: React.FC<{
  theme: Theme;
  children: React.ReactNode;
}> = ({ theme, children }) => {
  return (
    <div
      style={{
        ...containerStyle,
        background: theme.backgroundColor,
      }}
    >
      {/* 渐变色光晕 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(135deg, ${theme.primaryColor}15 0%, transparent 50%, ${theme.secondaryColor}10 100%)`,
        }}
      />
      {/* 中心模糊光晕 */}
      <div
        style={{
          position: "absolute",
          width: "600px",
          height: "600px",
          background: `radial-gradient(circle, ${theme.primaryColor}12 0%, transparent 70%)`,
          borderRadius: "50%",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          filter: "blur(80px)",
        }}
      />
      <div style={innerStyle}>{children}</div>
    </div>
  );
};

export const cardStyle = (theme: Theme): React.CSSProperties => ({
  background: theme.surfaceColor || "rgba(30, 30, 50, 0.85)",
  borderRadius: "24px",
  border: `1px solid ${theme.primaryColor}40`,
  backdropFilter: "blur(12px)",
  padding: "45px 55px",
});

export const titleStyle = (theme: Theme): React.CSSProperties => ({
  fontFamily: "system-ui, -apple-system, sans-serif",
  fontSize: "42px",
  fontWeight: 700,
  color: theme.textColor || "#ffffff",
  margin: 0,
  marginBottom: "16px",
  lineHeight: 1.2,
});

export const subtitleStyle = (theme: Theme): React.CSSProperties => ({
  fontFamily: "system-ui, -apple-system, sans-serif",
  fontSize: "22px",
  fontWeight: 400,
  color: theme.secondaryTextColor || "rgba(199, 210, 254, 0.7)",
  margin: 0,
  lineHeight: 1.5,
});
