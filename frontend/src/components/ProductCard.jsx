import { Heart, ShoppingCart } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function ProductCard({ product }) {
  const { addToCart, isInWishlist, toggleWishlist } = useShop();
  const wishlisted = isInWishlist(product._id);

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur">
          {product.category}
        </span>
        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          aria-label="Toggle wishlist"
          className={`absolute right-3 top-3 rounded-full p-2 shadow-sm transition ${
            wishlisted
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-slate-600 hover:bg-rose-50 hover:text-rose-600'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-slate-900">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-500">{product.description}</p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-bold text-slate-900">
                ₹{Number(product.price).toLocaleString('en-IN')}
              </p>
              {product.seller?.name && (
                <p className="text-xs text-slate-400">by {product.seller.name}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => addToCart(product._id, 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              <ShoppingCart className="h-4 w-4" />
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
