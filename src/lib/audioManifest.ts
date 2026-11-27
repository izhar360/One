import fs from "node:fs";
import path from "node:path";

export type AudioSlot =
  | "power-on"
  | "dial-click"
  | "static"
  | "ch1"
  | "ch2"
  | "ch3"
  | "ch4"
  | "ch5"
  | "ch6";

export type CustomAudioMap = Partial<Record<AudioSlot, string>>;

const AUDIO_EXTENSIONS = [".mp3", ".wav", ".ogg", ".m4a", ".webm"];
const KNOWN_SLOTS: AudioSlot[] = [
  "power-on",
  "dial-click",
  "static",
  "ch1",
  "ch2",
  "ch3",
  "ch4",
  "ch5",
  "ch6",
];

/**
 * Synchronously scans `public/audio/` for user-supplied sound files so missing
 * slots never trigger browser 404 requests and custom sounds take over seamlessly.
 */
export function getCustomAudioMap(): CustomAudioMap {
  const audioDir = path.join(process.cwd(), "public", "audio");
  const result: CustomAudioMap = {};

  try {
    const entries = fs.readdirSync(audioDir, { withFileTypes: true });
    const fileSet = new Map<string, string>();

    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const lower = entry.name.toLowerCase();
      const ext = AUDIO_EXTENSIONS.find((e) => lower.endsWith(e));
      if (!ext) continue;
      const base = lower.slice(0, -ext.length);
      if (!fileSet.has(base)) {
        fileSet.set(base, `/audio/${entry.name}`);
      }
    }

    for (const slot of KNOWN_SLOTS) {
      const match = fileSet.get(slot);
      if (match) {
        result[slot] = match;
      }
    }
  } catch {
    // Directory optional; fallback Web Audio synthesizer remains active.
  }

  return result;
}
