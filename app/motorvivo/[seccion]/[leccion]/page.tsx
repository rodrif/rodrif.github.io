import type { ComponentType } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { sections } from "../../content";
import { richLessons } from "../../rich-lessons";
import { LessonFooter } from "../../_components/lesson-links";
import { RichLessonView } from "../../_components/rich-lesson";
import { CycleLesson } from "../../_components/cycle-lesson";
import { PiezasLesson } from "../../_components/piezas-lesson";
import { CilindradaLesson } from "../../_components/cilindrada-lesson";
import { ParLesson } from "../../_components/par-lesson";
import { CilindrosLesson } from "../../_components/cilindros-lesson";
import { CapstoneCase, HumeaCase, NoArrancaCase, NoCargaCase, RecalientaCase } from "../../_components/case-lessons";
import { PartesLesson } from "../../_components/partes-lesson";
import { TiposLesson } from "../../_components/tipos-lesson";
import { MandosLesson } from "../../_components/mandos-lesson";
import { LevasLesson } from "../../_components/levas-lesson";
import { DiagramaLesson } from "../../_components/diagrama-lesson";
import { ReglajeLesson } from "../../_components/reglaje-lesson";
import { DosTiemposLesson } from "../../_components/dos-tiempos-lesson";
import { LumbrerasLesson } from "../../_components/lumbreras-lesson";
import { WankelLesson } from "../../_components/wankel-lesson";
import { AireLesson } from "../../_components/aire-lesson";
import { LiquidoLesson } from "../../_components/liquido-lesson";
import { AceiteLesson } from "../../_components/aceite-lesson";
import { AceitesLesson } from "../../_components/aceites-lesson";
import { EngraseLesson } from "../../_components/engrase-lesson";
import { CambioLesson } from "../../_components/cambio-lesson";
import { MezclaLesson } from "../../_components/mezcla-lesson";
import { CarburadorLesson } from "../../_components/carburador-lesson";
import { InyeccionLesson } from "../../_components/inyeccion-lesson";
import { EmisionesLesson } from "../../_components/emisiones-lesson";
import { CircuitoLesson } from "../../_components/circuito-lesson";
import { BateriaLesson } from "../../_components/bateria-lesson";
import { CargaLesson } from "../../_components/carga-lesson";
import { EncendidoLesson } from "../../_components/encendido-lesson";
import { LucesLesson } from "../../_components/luces-lesson";
import { EmbragueLesson } from "../../_components/embrague-lesson";
import { CajaLesson } from "../../_components/caja-lesson";
import { CadenaLesson } from "../../_components/cadena-lesson";
import { ArranqueLesson } from "../../_components/arranque-lesson";
import { GeometriaLesson } from "../../_components/geometria-lesson";
import { HorquillaLesson } from "../../_components/horquilla-lesson";
import { TraseraLesson } from "../../_components/trasera-lesson";
import { RuedasLesson } from "../../_components/ruedas-lesson";
import { FrenosLesson } from "../../_components/frenos-lesson";
import { PlanLesson } from "../../_components/plan-lesson";
import { ApreteLesson } from "../../_components/apriete-lesson";
import { UsadaLesson } from "../../_components/usada-lesson";

const lessonViews: Record<string, ComponentType> = {
  plan: PlanLesson,
  apriete: ApreteLesson,
  usada: UsadaLesson,
  ruedas: RuedasLesson,
  frenos: FrenosLesson,
  geometria: GeometriaLesson,
  horquilla: HorquillaLesson,
  trasera: TraseraLesson,
  embrague: EmbragueLesson,
  caja: CajaLesson,
  cadena: CadenaLesson,
  arranque: ArranqueLesson,
  encendido: EncendidoLesson,
  luces: LucesLesson,
  circuito: CircuitoLesson,
  bateria: BateriaLesson,
  carga: CargaLesson,
  inyeccion: InyeccionLesson,
  emisiones: EmisionesLesson,
  mezcla: MezclaLesson,
  carburador: CarburadorLesson,
  aceites: AceitesLesson,
  engrase: EngraseLesson,
  cambio: CambioLesson,
  aire: AireLesson,
  liquido: LiquidoLesson,
  aceite: AceiteLesson,
  "dos-tiempos": DosTiemposLesson,
  lumbreras: LumbrerasLesson,
  rotativo: WankelLesson,
  levas: LevasLesson,
  diagrama: DiagramaLesson,
  reglaje: ReglajeLesson,
  ciclo: CycleLesson,
  piezas: PiezasLesson,
  cilindrada: CilindradaLesson,
  "par-potencia": ParLesson,
  cilindros: CilindrosLesson,
  "caso-final": CapstoneCase,
  "no-arranca": NoArrancaCase,
  recalienta: RecalientaCase,
  humea: HumeaCase,
  "no-carga": NoCargaCase,
  partes: PartesLesson,
  tipos: TiposLesson,
  mandos: MandosLesson,
};

export const dynamicParams = false;

export function generateStaticParams() {
  return sections.flatMap((section) =>
    (section.lessons ?? [])
      .filter((lesson) => lesson.available)
      .map((lesson) => ({ seccion: section.slug, leccion: lesson.slug }))
  );
}

type Props = { params: Promise<{ seccion: string; leccion: string }> };

function findLesson(seccion: string, leccion: string) {
  const section = sections.find((s) => s.slug === seccion);
  const lesson = section?.lessons?.find((l) => l.slug === leccion && l.available);
  return section && lesson ? { section, lesson } : null;
}

export async function generateMetadata({ params }: Props) {
  const { seccion, leccion } = await params;
  return { title: findLesson(seccion, leccion)?.lesson.title ?? "Lección" };
}

export default async function LeccionPage({ params }: Props) {
  const { seccion, leccion } = await params;
  const found = findLesson(seccion, leccion);
  if (!found) notFound();
  const { section, lesson } = found;
  const View = lessonViews[lesson.slug];
  if (!View && !richLessons[lesson.slug]) notFound();

  return (
    <article className="space-y-8">
      <nav aria-label="Ruta de navegación" className="text-sm text-slate-600">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/motorvivo" className="underline underline-offset-4 hover:text-slate-900">
              Inicio
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href={`/motorvivo/${section.slug}`} className="underline underline-offset-4 hover:text-slate-900">
              {section.title}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="font-medium text-slate-900">
            {lesson.title}
          </li>
        </ol>
      </nav>

      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">{lesson.title}</h1>
        <p className="max-w-2xl text-base leading-relaxed text-slate-700">{lesson.summary}</p>
      </header>

      {View ? <View /> : <RichLessonView slug={lesson.slug} />}
      <LessonFooter slug={lesson.slug} />
    </article>
  );
}
