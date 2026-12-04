export function StackTags({ stack }: { stack: string[] }) {
  if (stack.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
      {stack.map((s) => (
        <li key={s} className="small-caps rounded-full border border-ink/40 px-2.5 py-1 text-[0.65rem]">
          {s}
        </li>
      ))}
    </ul>
  );
}
