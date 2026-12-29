import { notFound } from "next/navigation";
import { LessonPlayerClient } from "@/components/LessonPlayerClient";
import { getUnitById } from "@/data/curriculum";

export default async function LearnUnitPage({
  params,
}: {
  params: Promise<{ unitId: string }>;
}) {
  const { unitId } = await params;
  const unit = getUnitById(unitId);

  if (!unit) {
    notFound();
  }

  return <LessonPlayerClient unit={unit} />;
}
