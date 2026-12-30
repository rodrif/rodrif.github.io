"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Question } from "../content";
import { Quiz, Workshop } from "./lesson-activities";

const tabTriggerClass = "text-sm sm:text-base";
const tabContentClass = "mt-6 data-[state=inactive]:hidden";

export function LessonShell({
  lessonSlug,
  theory,
  quiz,
  workshop,
  visualLabel,
  visual,
}: {
  lessonSlug: string;
  theory: { title: string; paragraphs: string[] }[];
  quiz: Question[];
  workshop: { story: string; steps: Question[] };
  visualLabel: string;
  visual: (active: boolean) => ReactNode;
}) {
  const [tab, setTab] = useState("teoria");

  return (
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
            <section key={block.title} className="space-y-2">
              <h2 className="text-xl font-semibold">{block.title}</h2>
              {block.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-base leading-relaxed text-slate-700">
                  {paragraph}
                </p>
              ))}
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
}
