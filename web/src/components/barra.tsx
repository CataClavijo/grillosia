"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";

import { CuentaCabecera } from "@/components/cuenta-cabecera";
import { Logo } from "@/components/logo";
import { SiteNav } from "@/components/site-nav";
import { CAMINO } from "@/lib/camino";
import { cn } from "@/lib/utils";

/**
 * Cabecera del sitio. La misma en todas las paginas.
 *
 * Esta ordenada alrededor de lo principal: HACER LA CONSULTA, que es la que
 * le dice al productor que comida conviene. Por eso:
 *  - a la derecha, siempre visible, el boton "Hacer mi consulta" (en celular
 *    tambien, compacto, al lado del menu);
 *  - a la izquierda, separado, lo que se aprende: la guia de cria (caja y
 *    grillos) y "Sobre GrillosIA". Sin el rotulo "Guia" delante: parecia un
 *    enlace y no hacia nada;
 *  - "Mis consultas" junto al boton, porque es volver a lo mismo.
 * "Inicio" no va (el logo lleva al inicio) y "Vea su resultado" tampoco:
 * el resultado se alcanza haciendo o abriendo una consulta.
 *
 * Mientras se contesta la consulta (modo `enfocado`) la cabecera se reduce
 * al logo y a "Salir": cuatro preguntas seguidas se contestan mejor sin un
 * menu que invite a irse a otra parte. Los pasos de la consulta van debajo,
 * en la pagina (ver `Pasos`).
 *
 * El cambio de tema (claro/oscuro) esta en el menu y en el pie.
 */
// Nombres cortos: con la tercera parada de la guia, los titulos completos
// ("Arme su caja", "Conozca sus grillos"...) ya no cabian en la cabecera.
const APRENDER = CAMINO.filter((p) => p.n <= 3).map((p) => ({ href: p.href, titulo: p.corto }));
const PROYECTO = { href: "/proyecto", titulo: "El proyecto" };

export function Barra({
  modo = "sitio",
  className,
}: {
  modo?: "sitio" | "enfocado";
  className?: string;
}) {
  const pathname = usePathname();
  const [bajado, setBajado] = useState(false);

  useEffect(() => {
    const alMover = () => setBajado(window.scrollY > 24);
    alMover();
    window.addEventListener("scroll", alMover, { passive: true });
    return () => window.removeEventListener("scroll", alMover);
  }, []);

  const enfocado = modo === "enfocado";

  const enlace = (href: string, titulo: string) => {
    const activa = pathname === href;
    return (
      <Link
        href={href}
        aria-current={activa ? "page" : undefined}
        className={cn(
          // La pestana activa es una pastilla de fondo suave, no una raya:
          // la raya quedaba flotando a media altura de la cabecera.
          "flex h-9 items-center whitespace-nowrap rounded-md px-3 text-[14.5px] font-medium transition-colors duration-150",
          activa
            ? "bg-foreground/[0.07] text-foreground dark:bg-foreground/[0.1]"
            : "text-subtle hover:bg-foreground/[0.04] hover:text-foreground",
        )}
      >
        {titulo}
      </Link>
    );
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b bg-background/90 backdrop-blur-md transition-[border-color] duration-[var(--dur-media)]",
        // En modo enfocado la linea va siempre: separa la cabecera de los pasos.
        bajado || enfocado ? "border-border" : "border-transparent",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-[1240px] items-center gap-4 px-5 transition-[height] duration-[var(--dur-media)] ease-[var(--ease-natural)] lg:gap-8 lg:px-8",
          bajado ? "h-[60px]" : "h-[64px] lg:h-[72px]",
        )}
      >
        {/* Sin prefetch hacia el inicio: el logo esta en todas las paginas y
            bajaba la portada por adelantado en cada una (unos 8 KB de datos
            moviles), la visiten o no. Al tocarlo abre igual. */}
        <Link href="/" prefetch={false} aria-label="GrillosIA, ir al inicio" className="shrink-0">
          <Logo variante={bajado ? "compacto" : "completo"} prioridad className="hidden lg:inline-flex" />
          <Logo variante="compacto" prioridad className="lg:hidden" />
        </Link>

        {enfocado && (
          <Link
            href="/"
            prefetch={false}
            className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-[14.5px] font-medium text-subtle transition-colors hover:bg-foreground/[0.04] hover:text-foreground"
          >
            <X className="size-4" />
            Salir
          </Link>
        )}

        {/* Lo que se aprende: a la izquierda, junto a la marca. */}
        <nav className={cn("hidden", !enfocado && "lg:block")} aria-label="Guía y proyecto">
          <ul className="flex items-center">
            {APRENDER.map((a) => (
              <li key={a.href}>{enlace(a.href, a.titulo)}</li>
            ))}
            <li aria-hidden className="mx-3 h-4 w-px bg-border-strong" />
            <li>{enlace(PROYECTO.href, PROYECTO.titulo)}</li>
          </ul>
        </nav>

        {/* Lo principal: la consulta, a la derecha. */}
        <div className={cn("ml-auto shrink-0 items-center gap-2", enfocado ? "hidden" : "flex")}>
          <Link
            href="/consultas"
            className={cn(
              "hidden h-9 items-center rounded-md px-3 text-[14.5px] font-medium transition-colors lg:inline-flex",
              pathname === "/consultas"
                ? "bg-foreground/[0.07] text-foreground dark:bg-foreground/[0.1]"
                : "text-subtle hover:bg-foreground/[0.04] hover:text-foreground",
            )}
          >
            Mis consultas
          </Link>
          <div className="hidden lg:block">
            <CuentaCabecera />
          </div>
          {pathname !== "/consulta" && (
            <Link
              href="/consulta"
              className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-[14px] font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary-hover lg:h-10 lg:px-4 lg:text-[14.5px]"
            >
              <span className="lg:hidden">Consultar</span>
              <span className="hidden lg:inline">Hacer mi consulta</span>
              <ArrowRight className="size-4" />
            </Link>
          )}
          <div className="lg:hidden">
            <SiteNav />
          </div>
        </div>
      </div>
    </header>
  );
}
