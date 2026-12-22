import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-32 text-center">
      <p className="gilded font-poster text-6xl leading-none">रास्ता भटक गए?</p>
      <h1 className="mt-5 font-display text-3xl font-bold">This page isn&apos;t on the map</h1>
      <p className="mt-3 text-fog-300">The state, constituency or page you were looking for doesn&apos;t exist.</p>
      <Link href="/" className="mt-8 rounded-xl bg-voter px-5 py-2.5 font-semibold text-ink-950 hover:bg-genda">
        Choose a state
      </Link>
    </div>
  );
}
