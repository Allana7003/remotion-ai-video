import { Composition, registerRoot } from "remotion";
import { Root } from "./Root";
import aiHistoryData from "./data/ai-history.json";
import usIranConflictData from "./data/us-iran-conflict.json";
import biomedicineData from "./data/biomedicine.json";
import { autoDuration } from "./script/parser";
import { SceneData } from "./script/types";

/** 根据脚本数据计算视频总帧数 */
function calcTotalFrames(script: typeof aiHistoryData): number {
  const fps = script.meta.fps || 30;
  const totalSeconds = script.scenes.reduce((acc: number, scene: SceneData) => {
    return acc + (scene.duration ?? autoDuration(scene));
  }, 0);
  return Math.round(totalSeconds * fps);
}

// Remotion 入口
const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AiHistory"
        component={Root}
        durationInFrames={calcTotalFrames(aiHistoryData)}
        fps={aiHistoryData.meta.fps || 30}
        width={1920}
        height={1080}
        defaultProps={{ script: aiHistoryData }}
      />
      <Composition
        id="UsIranConflict"
        component={Root}
        durationInFrames={calcTotalFrames(usIranConflictData)}
        fps={usIranConflictData.meta.fps || 30}
        width={1920}
        height={1080}
        defaultProps={{ script: usIranConflictData }}
      />
      <Composition
        id="BioMedicine"
        component={Root}
        durationInFrames={calcTotalFrames(biomedicineData)}
        fps={biomedicineData.meta.fps || 30}
        width={1920}
        height={1080}
        defaultProps={{ script: biomedicineData }}
      />
    </>
  );
};

// registerRoot 必须被调用，且只调用一次
registerRoot(RemotionRoot);
