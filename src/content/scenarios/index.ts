import type { Aspect, Scenario } from "../types";
import { SAMPLE_SCENARIOS } from "./sample";
import { SET_2 } from "./set2";
import { SET_3 } from "./set3";
import { SET_4 } from "./set4";

export const ALL_SCENARIOS: Scenario[] = [...SAMPLE_SCENARIOS, ...SET_2, ...SET_3, ...SET_4];

const byId = new Map(ALL_SCENARIOS.map((s) => [s.id, s]));

export function getScenario(id: string): Scenario | undefined {
  return byId.get(id);
}

export function scenariosFor(aspect: Aspect): Scenario[] {
  return ALL_SCENARIOS.filter((s) => s.aspects.includes(aspect));
}
