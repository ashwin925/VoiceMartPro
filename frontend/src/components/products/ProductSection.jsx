import { ProductCard } from './ProductCard.jsx';

export const ProductSection = ({
  section,
  focusedProductId,
  onSelect,
  onAddToCart,
  onGetNow,
  registerProductRef
}) => (
  <section className="mb-10">
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-3xl font-semibold text-white">{section.category}</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-200">
          Voice browse this category using focus, next, previous, add to cart, or get now.
        </p>
      </div>
    </div>
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {section.items.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          index={index}
          isFocused={focusedProductId === product.id}
          onSelect={onSelect}
          onAddToCart={onAddToCart}
          onGetNow={onGetNow}
          registerProductRef={registerProductRef}
        />
      ))}
    </div>
  </section>
);
