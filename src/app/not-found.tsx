import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-5 text-center">
      <p className="small-caps">CDIV</p>
      <h1 className="mt-4 font-display text-5xl md:text-7xl">This hall is empty</h1>
      <p className="mt-6 text-xl italic">The page you were looking for isn&apos;t here.</p>
      <Link href="/" className="small-caps mt-10 rounded-full border border-ink px-5 py-2.5 hover:bg-ink hover:text-paper">
        Return to the Academy
      </Link>
    </div>
  );
}
