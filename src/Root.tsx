import React, { useMemo } from "react";
import { Sequence, useVideoConfig } from "remotion";
import { VideoScript } from "./script/types";
import { parseScript } from "./script/parser";
import { SceneDispatcher } from "./scenes/registry";

/**
 * Remotion Root 组件
 * 
 * 核心逻辑：读取 JSON 脚本 → 计算场景时间轴 → 通过 Sequence 调度场景
 * 内容与代码完全分离：改 JSON 脚本即可生成不同视频
 */
export const Root: React.FC<{ script: VideoScript }> = ({ script }) => {
  const { fps } = useVideoConfig();

  // 解析脚本，计算每个场景的帧范围
  const parsed = useMemo(() => parseScript(script), [script]);

  return (
    <>
      {parsed.scenes.map((sceneRuntime, i) => (
        <Sequence
          key={i}
          from={sceneRuntime.startFrame}
          durationInFrames={sceneRuntime.durationInFrames}
          name={`${sceneRuntime.scene.type} - ${(sceneRuntime.scene as any).title || ""}`}
        >
          <SceneDispatcher
            scene={sceneRuntime.scene}
            theme={parsed.theme}
            durationInFrames={sceneRuntime.durationInFrames}
            fps={fps}
          />
        </Sequence>
      ))}
    </>
  );
};
