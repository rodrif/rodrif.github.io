"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Question } from "../content";
import type { TheoryBlock } from "../theory";
import { Quiz, Workshop } from "./lesson-activities";
import { BlockBody } from "./rich";

const tabTriggerClass = "text-sm sm:text-base";
const tabContentClass = "mt-6 data-[state=inactive]:hidden";

export function LessonShell({
  lessonSlug,
  theory,
  quiz,
  workshop,
  visualLabel,
  visual,
  stage,
}: {
  lessonSlug: string;
  theory: TheoryBlock[];
  quiz: Question[];
  workshop: { story: string; steps: Question[] };
  visualLabel: string;
  visual: (active: boolean) => ReactNode;
  stage?: ReactNode;
}) {
  const [tab, setTab] = useState("teoria");

  const tabs = (
    <Tabs value={tab} onValueChange={setTab} className="w-full min-w-0">
      <TabsList className="grid h-auto! w-full grid-cols-2 sm:grid-cols-4">
        <TabsTrigger value="teoria" className={tabTriggerClass}>
          Teoría
        </TabsTrigger>
        <TabsTrigger value="mirar" className={tabTriggerClass}>
          Mirá y probá
        </TabsTrigger>
        <TabsTrigger value="comprobar" className={tabTriggerClass}>
          Comprobá
        </TabsTrigger>
        <TabsTrigger value="diagnosticar" className={tabTriggerClass}>
          Diagnosticá
        </TabsTrigger>
      </TabsList>
      <TabsContent value="teoria" className="mt-6">
        <div className="max-w-2xl space-y-6">
          {theory.map((block) => (
            <section key={block.title} className="space-y-3">
              <h2 className="text-xl font-semibold">{block.title}</h2>
              <BlockBody block={block} />
            </section>
          ))}
          <Button onClick={() => setTab("mirar")}>{visualLabel}</Button>
        </div>
      </TabsContent>
      <TabsContent value="mirar" forceMount className={tabContentClass}>
        {visual(tab === "mirar")}
      </TabsContent>
      <TabsContent value="comprobar" forceMount className={tabContentClass}>
        <Quiz lessonSlug={lessonSlug} questions={quiz} />
      </TabsContent>
      <TabsContent value="diagnosticar" forceMount className={tabContentClass}>
        <Workshop lessonSlug={lessonSlug} workshop={workshop} />
      </TabsContent>
    </Tabs>
  );

  if (!stage) return tabs;

  return (
    <div data-wide className="lg:grid lg:grid-cols-[minmax(0,57fr)_minmax(0,43fr)] lg:items-start lg:gap-8">
      <div className="min-w-0 min-h-[420px] lg:sticky lg:top-4 lg:h-[min(72vh,680px)]">{stage}</div>
      <div className="min-w-0">{tabs}</div>
    </div>
  );
}
