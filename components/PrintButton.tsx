"use client";
// Model sahifasini chop etish yoki PDF sifatida saqlash (brauzerning “Chop etish” oynasi → “PDF sifatida saqlash”).
import { Printer } from "lucide-react";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-ghost">
      <Printer className="h-5 w-5" aria-hidden="true" />{label}
    </button>
  );
}
