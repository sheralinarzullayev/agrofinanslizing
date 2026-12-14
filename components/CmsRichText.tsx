import { RichText } from "@payloadcms/richtext-lexical/react";
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import { Rich } from "@/components/Rich";

/** Admin paneldagi matn bo‘shmi (faqat bo‘sh paragraflar) */
export function isEmptyRich(data: unknown): boolean {
  const s = data as SerializedEditorState | null;
  return !s?.root?.children?.length || s.root.children.every((c) => !(c as { children?: unknown[] }).children?.length);
}

// Admin paneldagi rich text; bo‘sh bo‘lsa — fallback ([TO‘LDIRING] belgisi) yoki hech narsa
export function CmsRichText({ data, fallback, className = "prose-afl" }: { data: unknown; fallback?: string; className?: string }) {
  if (isEmptyRich(data)) return fallback ? <p className="leading-relaxed"><Rich text={fallback} /></p> : null;
  return <RichText data={data as SerializedEditorState} className={className} />;
}
