"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/*
 * El menu de la cuenta (foto, Mis consultas, Cerrar sesion). Solo lo ve quien
 * entro con Google; va en su propio archivo para que los demas no descarguen
 * el codigo del menu desplegable en cada pagina. Ver `cuenta-cabecera.tsx`.
 */
export function MenuCuenta({
  name,
  email,
  image,
}: {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}) {
  const inicial = (name ?? email ?? "?").trim().charAt(0).toUpperCase();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Su cuenta"
        className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-primary-soft font-display text-[15px] font-semibold text-primary ring-1 ring-border transition-shadow hover:ring-border-strong"
      >
        {image ? (
          // Foto de la cuenta de Google: viene de otro dominio, sin optimizar.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
        ) : (
          inicial
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
          <span className="truncate text-[14.5px] font-semibold text-foreground">{name ?? "Su cuenta"}</span>
          {email && <span className="truncate text-[12.5px] font-normal text-subtle">{email}</span>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/consultas">Mis consultas</Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void signOut({ callbackUrl: "/" })}>
          <LogOut className="size-4" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
