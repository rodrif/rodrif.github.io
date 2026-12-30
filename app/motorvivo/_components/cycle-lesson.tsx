"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { quiz, theory, workshopCase } from "../content";
import { CycleAnimation } from "./cycle-animation";
import { QuestionCard } from "./question-card";

const tabTriggerClass = "text-sm sm:text-base";
const tabContentClass = "mt-6 data-[state=inactive]:hidden";

function Quiz() {
  const [results, setResults] = useState<(boolean | null)[]>(() => quiz.map(() => null));
  const [round, setRound] = useState(0);
  const answered = results.filter((r) => r !== null).length;
  const hits = results.filter((r) => r === true).length;

  const recordFirstAttempt = (index: number, correct: boolean) => {
    setResults((prev) => prev.map((r, i) => (i === index ? correct : r)));
  };

  const restart = () => {
    setResults(quiz.map(() => null));
    setRound((n) => n + 1);
  };

  return (
    <div className="space-y-6">
      {quiz.map((question, index) => (
        <QuestionCard
          key={`${round}-${index}`}
          question={question}
          label={`Pregunta ${index + 1} de ${quiz.length}`}
          onAnswer={(correct, firstAttempt) => {
            if (firstAttempt) recordFirstAttempt(index, correct);
          }}
        />
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <div className="text-sm">
          <p>
            Respondiste {answered} de {quiz.length}.
          </p>
          {answered === quiz.length && (
            <p className="mt-1 text-base font-semibold">
              Puntaje: {hits} de {quiz.length} a la primera.
            </p>
          )}
        </div>
        <Button variant="outline" onClick={restart}>
          <RotateCcw />
          Reiniciar
        </Button>
      </div>
    </div>
  );
}

function Workshop() {
  const [stepOneSolved, setStepOneSolved] = useState(false);
  const [firstStep, secondStep] = workshopCase.steps;

  return (
    <div className="space-y-6">
      <p className="rounded-xl bg-slate-100 p-4 text-base leading-relaxed">{workshopCase.story}</p>
      <QuestionCard
        question={firstStep}
        label="Paso 1 de 2"
        onAnswer={(correct) => {
          if (correct) setStepOneSolved(true);
        }}
      />
      {stepOneSolved && <QuestionCard question={secondStep} label="Paso 2 de 2" />}
    </div>
  );
}

export function CycleLesson() {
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
          <Button onClick={() => setTab("mirar")}>Ver la animación</Button>
        </div>
      </TabsContent>
      <TabsContent value="mirar" forceMount className={tabContentClass}>
        <CycleAnimation active={tab === "mirar"} />
      </TabsContent>
      <TabsContent value="comprobar" forceMount className={tabContentClass}>
        <Quiz />
      </TabsContent>
      <TabsContent value="diagnosticar" forceMount className={tabContentClass}>
        <Workshop />
      </TabsContent>
    </Tabs>
  );
}
