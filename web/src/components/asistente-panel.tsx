"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { AudioLines, Maximize2, Trash2, X } from "lucide-react";

import { SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Conversacion } from "@/components/conversacion";
import { ManosLibres } from "@/components/manos-libres";
import { animalPorId, etapaPorId } from "@/lib/animals";
import { useProjects } from "@/lib/projects-store";
import { useConversacion } from "@/lib/use-conversacion";
import { useDictado, useLectura } from "@/lib/voz";

/*
 * El contenido del asistente flotante: el panel con la conversacion y el modo
 * manos libres. Vive en su propio archivo para que el telefono lo descargue
 * solo cuando la persona abre el asistente, no en cada pagina. Ver
 * `asistente-flotante.tsx`.
 */

/**
 * Manos libres con su propia instancia de la conversacion: el panel ya se
 * cerro, pero el hilo es el mismo porque `useConversacion` lo guarda y lo
 * comparte.
 */
export function ManosLibresAsistente({ onCerrar }: { onCerrar: () => void }) {
  const conv = useConversacion();
  return <ManosLibres abierto onCerrar={onCerrar} preguntar={conv.preguntar} />;
}

/**
 * Contenido del panel. Va aparte para que la conversacion (y la consulta al
 * modelo que hace) solo exista mientras el panel esta abierto.
 */
export function PanelAsistente({
  pregunta,
  onCerrar,
  onManosLibres,
}: {
  pregunta?: string;
  onCerrar: () => void;
  onManosLibres: () => void;
}) {
  const conv = useConversacion();
  const hayMensajes = conv.messages.length > 0;
  // La consulta de la que se esta hablando, dicha arriba: asi se sabe que
  // las respuestas son sobre ESE animal y ese clima.
  const { active } = useProjects();
  const consulta = useMemo(() => {
    const sel = active?.selection;
    const animal = animalPorId(sel?.animalId);
    const etapa = etapaPorId(animal, sel?.stageId);
    if (!animal || !etapa || sel?.temp == null || sel?.humidity == null) return null;
    return `${animal.name} · ${etapa.name}, ${sel.temp} °C y ${sel.humidity} % HR`;
  }, [active]);
  // Voz: el dictado envia en cuanto la persona termina de hablar.
  const { estado: lectura, leyendo, leer, callar } = useLectura();
  const dictado = useDictado((texto) => void conv.preguntar(texto));
  const hayDictado = dictado.estado !== "no-disponible";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="border-b border-border px-5 pt-4 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Image
              src="/logo.svg"
              alt=""
              width={32}
              height={34}
              aria-hidden
              className="h-auto w-8 shrink-0"
            />
            {/* "Asistente" solo: el logo al lado ya dice GrillosIA, y el
                nombre completo se cortaba junto a los botones. */}
            <SheetTitle className="t-h2 truncate !text-[1.5rem] leading-none text-foreground">
              Asistente
            </SheetTitle>
          </div>
          <div className="-mr-2 flex shrink-0 items-center">
            {hayDictado && (
              <button
                type="button"
                onClick={onManosLibres}
                aria-label="Conversar por voz"
                title="Conversar por voz"
                className="mr-1 inline-flex h-10 items-center gap-1.5 rounded-md border border-border-strong px-3 text-[14px] font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-primary-soft"
              >
                <AudioLines className="size-4 text-primary" aria-hidden />
                <span className="hidden min-[400px]:inline">Hablar</span>
              </button>
            )}
            {hayMensajes && (
              <button
                type="button"
                onClick={() => void conv.borrar()}
                aria-label="Borrar la conversación"
                title="Borrar la conversación"
                className="flex size-11 items-center justify-center rounded-md text-subtle transition-colors hover:bg-surface-2 hover:text-foreground"
              >
                <Trash2 className="size-4" />
              </button>
            )}
            <Link
              href="/chat"
              onClick={onCerrar}
              aria-label="Abrir en pantalla completa"
              title="Abrir en pantalla completa"
              className="flex size-11 items-center justify-center rounded-md text-subtle transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <Maximize2 className="size-4" />
            </Link>
            <button
              type="button"
              onClick={onCerrar}
              aria-label="Cerrar el asistente"
              title="Cerrar"
              className="flex size-11 items-center justify-center rounded-md text-subtle transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>
        <SheetDescription className="t-small mt-2 text-subtle">
          {consulta ? (
            <>
              Responde sobre su consulta:{" "}
              <span className="font-medium text-foreground">{consulta}</span>.
              Le dice de dónde sale cada cifra.
            </>
          ) : (
            <>
              El asistente científico del proyecto. Responde con los datos de
              GrillosIA y le dice de dónde sale cada cifra.
            </>
          )}
        </SheetDescription>
      </header>

      <Conversacion
        conv={conv}
        variante="panel"
        preguntaInicial={pregunta}
        voz={{
          lectura: { estado: lectura, leyendo, leer, callar },
          dictado,
          abrirManosLibres: hayDictado ? onManosLibres : undefined,
        }}
      />
    </div>
  );
}
