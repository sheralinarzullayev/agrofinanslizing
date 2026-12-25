// Qoralama ko‘rinishi paneli: sahifa hali e’lon qilinmagan ma’lumot bilan ochilganini eslatadi (faqat admin ko‘radi).
export function DraftBar({ path, status }: { path: string; status: "draft" | "published" }) {
  return (
    <div role="status" className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-[#F5B800] px-4 py-2 text-center text-sm font-semibold text-black print:hidden">
      <span>
        Ko‘rish rejimi: {status === "draft" ? "bu qoralama — saytga hali chiqmagan, uni faqat siz ko‘ryapsiz." : "oxirgi saqlangan versiya ko‘rsatilmoqda."}
      </span>
      <a href={`/api/preview/?exit=1&path=${encodeURIComponent(path)}`} className="underline underline-offset-2">Ko‘rishdan chiqish</a>
    </div>
  );
}
