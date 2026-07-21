export default function IndependentBanner() {
  return (
    <section className="flex flex-col gap-8 bg-[#4d5fe3] px-6 py-16 text-white md:flex-row md:items-end md:justify-between md:px-8">
      <h2 className="max-w-xl font-serif text-4xl italic leading-tight md:text-6xl">
        Independent by nature.
        <br />
        Backed by Shipyard.
      </h2>
      <div className="max-w-sm">
        <p className="text-lg leading-snug">
          An independent creative studio within Shipyard, crafting thoughtful identities,
          campaigns, and experiences for ambitious brands.
        </p>
        <a href="#" className="mt-4 inline-flex items-center gap-2 font-medium hover:opacity-80">
          <span aria-hidden>↳</span> Explore Shipyard
        </a>
      </div>
    </section>
  );
}
