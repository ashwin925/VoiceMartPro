export const Footer = () => (
  <footer className="glass-panel mt-12 rounded-[2rem] px-6 py-8">
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div>
        <div className="font-display text-xl font-semibold tracking-[0.28em] text-white">VOICE MART</div>
        <p className="mt-2 max-w-xl text-sm text-slate-200">
          Voice-first shopping with accessibility modes, AI help, and responsive commerce flows.
        </p>
      </div>
      <div className="grid gap-1 text-sm text-slate-300">
        <span>Smart shopping</span>
        <span>Accessible navigation</span>
        <span>Wishlist requests and AI support</span>
      </div>
    </div>
  </footer>
);
