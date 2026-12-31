import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Scheduled Maintenance | ADADI",
  description:
    "ADADI is temporarily unavailable while we carry out scheduled improvements. We'll be back on January 5, 2027.",
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAF8F6] px-5 py-16 text-[#21171A]">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#8B1E3F]/[0.07] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#D4A017]/[0.09] blur-3xl" />

      <section className="relative w-full max-w-xl text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#8B1E3F] text-2xl font-black tracking-tight text-white shadow-lg shadow-[#8B1E3F]/20">
          A
        </div>

        <p className="mt-8 text-xs font-bold uppercase tracking-[0.24em] text-[#8B1E3F]">
          ADADI · Scheduled maintenance
        </p>

        <h1 className="mt-4 text-4xl font-black tracking-tight text-[#24191D] sm:text-5xl">
          We’ll be right back.
        </h1>

        <p className="mx-auto mt-5 max-w-md text-base leading-7 text-gray-600 sm:text-lg">
          We’re making a few improvements behind the scenes to make your
          experience better. ADADI is temporarily unavailable while this work
          is underway.
        </p>

        <div className="mx-auto mt-9 max-w-sm rounded-2xl border border-[#8B1E3F]/10 bg-white/80 px-6 py-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gray-500">
            Expected return
          </p>
          <p className="mt-2 text-2xl font-extrabold text-[#8B1E3F]">
            January 5, 2027
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Maintenance: January 1–4, 2027
          </p>
        </div>

        <p className="mt-8 text-sm text-gray-500">
          Thank you for your patience. We look forward to welcoming you back.
        </p>
        <p className="mt-10 text-xs font-semibold tracking-[0.18em] text-[#8B1E3F]/70">
          DISCOVER. SHOP. SELL.
        </p>
      </section>
    </main>
  );
}
