import { Suspense } from "react";
import { FreshOnNavigate, Spinner } from "@/components/ui";
import { InterviewView } from "./interview-view";

export const metadata = { title: "Interview questions" };

export default function InterviewPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <FreshOnNavigate>
        <InterviewView />
      </FreshOnNavigate>
    </Suspense>
  );
}
