import type { Aspect, Scenario } from "../types";
import { SAMPLE_SCENARIOS } from "./sample";

export const ALL_SCENARIOS: Scenario[] = [...SAMPLE_SCENARIOS];

const byId = new Map(ALL_SCENARIOS.map((s) => [s.id, s]));

export function getScenario(id: string): Scenario | undefined {
  return byId.get(id);
}

export function scenariosFor(aspect: Aspect): Scenario[] {
  return ALL_SCENARIOS.filter((s) => s.aspects.includes(aspect));
}
