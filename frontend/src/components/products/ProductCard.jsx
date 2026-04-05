import { motion } from 'framer-motion';
import { GlassButton } from '../ui/GlassButton.jsx';

export const ProductCard = ({
  product,
  index,
  isFocused,
  onSelect,
  onAddToCart,
  onGetNow,
  registerProductRef
}) => (
  <motion.article
    ref={(element) => registerProductRef(product.id, element)}
    initial={{ opacity: 0, y: 22 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.18 }}
    transition={{ delay: index * 0.03 }}
    className={`glass-panel group rounded-[2rem] p-4 transition ${
      isFocused ? 'focus-ring border-cyan-300/60' : 'border-white/10'
    }`}
  >
    <div className={`mb-4 h-44 rounded-[1.5rem] bg-gradient-to-br ${product.accent} p-4`}>
      <div className="flex h-full items-end rounded-[1.25rem] border border-white/20 bg-black/10 p-4">
        <div>
          <div className="text-xs uppercase tracking-[0.25em] text-white/80">{product.category}</div>
          <div className="mt-2 font-display text-2xl font-semibold text-white">{product.name}</div>
        </div>
      </div>
    </div>
    <h3 className="font-display text-xl font-semibold text-white">{product.name}</h3>
    <p className="mt-2 min-h-12 text-sm leading-6 text-slate-200">{product.shortDescription}</p>
    <div className="mt-4 flex items-center justify-between text-sm text-slate-100">
      <span>Rating {product.rating}</span>
      <span className="text-lg font-semibold">${product.price}</span>
    </div>
    <div className="mt-5 flex flex-wrap gap-2">
      <GlassButton onClick={() => onAddToCart(product)}>Add to Cart</GlassButton>
      <GlassButton className="bg-cyan-400/20" onClick={() => onGetNow(product)}>
        Get Now
      </GlassButton>
      <GlassButton className="bg-transparent" onClick={() => onSelect(product)}>
        Select
      </GlassButton>
    </div>
  </motion.article>
);
