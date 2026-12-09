import { notFound } from "next/navigation";
import { ASPECTS, ASPECT_LABEL, type Aspect } from "@/content/types";
import { LESSON_BY_ASPECT } from "@/content/lessons";
import { LessonView } from "./lesson-view";

export function generateStaticParams() {
  return ASPECTS.map((aspect) => ({ aspect }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[aspect]">) {
  const { aspect } = await params;
  return { title: ASPECT_LABEL[aspect as Aspect] ?? "Lesson" };
}

export default async function LessonPage({ params }: PageProps<"/learn/[aspect]">) {
  const { aspect } = await params;
  if (!(ASPECTS as readonly string[]).includes(aspect)) notFound();
  return <LessonView lesson={LESSON_BY_ASPECT[aspect as Aspect]} />;
}
