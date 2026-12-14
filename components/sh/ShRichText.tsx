import { RichText } from "@payloadcms/richtext-lexical/react";
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import { Rich } from "@/components/Rich";

// Admin paneldagi bo‘lim matni; bo‘sh bo‘lsa — [TO‘LDIRING] belgisi
export function ShRichText({ data, fallback }: { data: unknown; fallback: string }) {
  const state = data as SerializedEditorState | null;
  const empty = !state?.root?.children?.length || state.root.children.every((c) => !(c as { children?: unknown[] }).children?.length);
  if (empty) return <p className="leading-relaxed"><Rich text={fallback} /></p>;
  return <RichText data={state!} className="prose-afl" />;
}
