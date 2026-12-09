import { Suspense } from "react";
import { FreshOnNavigate, Spinner } from "@/components/ui";
import { DriveView } from "./drive-view";

export const metadata = { title: "Drive & hike" };

export default function DrivePage() {
  return (
    <Suspense fallback={<Spinner />}>
      <FreshOnNavigate>
        <DriveView />
      </FreshOnNavigate>
    </Suspense>
  );
}
