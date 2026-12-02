import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useShop();

  if (wishlist.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Heart className="mx-auto h-12 w-12 text-slate-300" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Your wishlist is empty</h1>
        <p className="mt-1 text-sm text-slate-500">
          Tap the heart icon on any product to save it for later.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">My Wishlist</h1>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {wishlist.map((product) => (
          <div
            key={product._id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <img
              src={product.imageUrl}
              alt={product.name}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="flex flex-1 flex-col p-4">
              <span className="text-xs font-medium text-indigo-600">{product.category}</span>
              <h3 className="mt-1 line-clamp-1 font-semibold text-slate-900">{product.name}</h3>
              <p className="mt-1 text-lg font-bold text-slate-900">
                ₹{Number(product.price).toLocaleString('en-IN')}
              </p>

              <div className="mt-auto flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => addToCart(product._id, 1)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Move to Cart
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product._id)}
                  className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
