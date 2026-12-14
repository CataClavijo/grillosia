"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";

import { LogoGoogle } from "@/components/logo-google";
import { useGrillosiaSession } from "@/components/session-gate";
import { AUTH_ENABLED } from "@/lib/auth-flag";

// El menu de quien ya entro se descarga solo si hay sesion.
const MenuCuenta = dynamic(() => import("@/components/cuenta-menu").then((m) => m.MenuCuenta), {
  ssr: false,
});

/**
 * La cuenta en la cabecera de escritorio (en el celular vive en el menu).
 *
 * No va en todas las paginas: en la guia de cria (caja, grillos, donde
 * buscarlos) la persona esta aprendiendo y un "Entrar" la distrae; tampoco
 * en /entrar, que ya es la pantalla de entrar. Sale donde tiene sentido
 * guardar algo: el inicio, Mis consultas, el resultado y El proyecto.
 */
const SIN_CUENTA = ["/caja", "/grillos", "/recoleccion", "/entrar"];

export function CuentaCabecera() {
  const pathname = usePathname() ?? "";
  const { signedIn, loading, name, email, image } = useGrillosiaSession();

  if (!AUTH_ENABLED || loading) return null;
  if (SIN_CUENTA.some((r) => pathname.startsWith(r))) return null;

  if (!signedIn) {
    return (
      <Link
        href="/entrar"
        className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-[14.5px] font-medium text-subtle transition-colors hover:bg-foreground/[0.04] hover:text-foreground"
      >
        <LogoGoogle className="size-4" />
        Entrar
      </Link>
    );
  }

  return <MenuCuenta name={name} email={email} image={image} />;
}
