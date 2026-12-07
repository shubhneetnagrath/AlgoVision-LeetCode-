import { notFound } from "next/navigation";
import { moduleBySlug, neighbours, topicBySlug } from "@/data/curriculum";
import { TopicLearn } from "@/components/learn/TopicLearn";

export default async function TopicPage({ params }: { params: Promise<{ module: string; topic: string }> }) {
  const { module: moduleSlug, topic: topicSlug } = await params;
  const mod = moduleBySlug(moduleSlug);
  const topic = topicBySlug(topicSlug);
  if (!mod || !topic || topic.moduleId !== moduleSlug) notFound();
  const { prev, next } = neighbours(moduleSlug, topicSlug);

  return <TopicLearn topic={topic} prev={prev} next={next} moduleName={mod.title} />;
}
