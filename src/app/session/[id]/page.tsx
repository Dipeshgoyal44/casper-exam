import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ALL_SCENARIOS, getScenario } from "@/content/scenarios";
import { FreshOnNavigate, Spinner } from "@/components/ui";
import { SessionView } from "./session-view";

export function generateStaticParams() {
  return ALL_SCENARIOS.map((s) => ({ id: s.id }));
}

export const metadata = { title: "Practice" };

export default async function SessionPage({ params }: PageProps<"/session/[id]">) {
  const { id } = await params;
  const scenario = getScenario(id);
  if (!scenario) notFound();
  return (
    <Suspense fallback={<Spinner />}>
      <FreshOnNavigate>
        <SessionView scenarioId={scenario.id} />
      </FreshOnNavigate>
    </Suspense>
  );
}
