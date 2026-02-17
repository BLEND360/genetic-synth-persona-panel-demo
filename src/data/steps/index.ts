import type { Step } from "@blend/cinematic-engine";
import { sharedSteps } from "./shared";

export const demoGraph: Record<string, Step> = Object.fromEntries(sharedSteps.map((s) => [s.id, s]));
