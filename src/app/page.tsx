import { getCustomAudioMap } from "@/lib/audioManifest";
import { OneExperience } from "@/components/OneExperience";

export default function Home() {
  const customAudioMap = getCustomAudioMap();

  return <OneExperience customAudioMap={customAudioMap} />;
}
