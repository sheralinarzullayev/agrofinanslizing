// Matndagi [TO‘LDIRING …] / [TASDIQLANG] / [YUKLANG] belgilarini sariq rangda ko‘rsatadi.
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((p, i) =>
        /^\[.+\]$/.test(p) ? <Todo key={i}>{p.slice(1, -1)}</Todo> : <span key={i}>{p}</span>
      )}
    </>
  );
}

export function Todo({ children }: { children: React.ReactNode }) {
  return (
    <mark className="todo" data-todo="">
      [{children}]
    </mark>
  );
}
