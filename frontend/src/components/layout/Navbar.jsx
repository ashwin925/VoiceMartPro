import { Heart, List, Search, ShoppingCart } from 'lucide-react';

export const Navbar = ({
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenGetNow,
  onOpenWishlist
}) => (
  <header className="sticky top-0 z-30 mb-8">
    <div className="glass-panel mx-auto flex max-w-7xl flex-col gap-4 rounded-[2rem] px-5 py-4 md:flex-row md:items-center">
      <div className="min-w-48">
        <div className="font-display text-2xl font-semibold tracking-[0.3em] text-white">VOICE MART</div>
        <div className="text-xs uppercase tracking-[0.32em] text-cyan-200">Accessible commerce</div>
      </div>

      <label className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cyan-100" size={18} />
        <input
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search products or say open search"
          className="w-full rounded-full border border-white/10 bg-slate-900/55 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-cyan-300/60"
        />
      </label>

      <div className="flex items-center gap-2 self-end md:self-auto">
        <button
          onClick={onOpenCart}
          className="rounded-full border border-white/10 bg-white/10 p-3 text-white transition hover:bg-white/20"
          aria-label="Open cart"
        >
          <ShoppingCart size={18} />
        </button>
        <button
          onClick={onOpenGetNow}
          className="rounded-full border border-white/10 bg-white/10 p-3 text-white transition hover:bg-white/20"
          aria-label="Open get now"
        >
          <List size={18} />
        </button>
        <button
          onClick={onOpenWishlist}
          className="rounded-full border border-white/10 bg-white/10 p-3 text-white transition hover:bg-white/20"
          aria-label="Open wishlist"
        >
          <Heart size={18} />
        </button>
      </div>
    </div>
  </header>
);
