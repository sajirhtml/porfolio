export function SceneHeading({ id, numeral, kicker, title }: { id: string; numeral: string; kicker: string; title: string }) {
  return (
    <header className="halo relative mx-auto w-fit text-center">
      <p className="small-caps">
        {numeral} · {kicker}
      </p>
      <h2 id={id} data-split className="mt-3 font-display text-5xl uppercase leading-none md:text-7xl">
        {title}
      </h2>
    </header>
  );
}
