import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  Heart,
  PlusCircle,
  LayoutDashboard,
  Package,
  LogOut,
  Shield,
  Briefcase,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';

const roleBadge = (role) => {
  if (role === 'admin') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-semibold text-purple-800">
        <Shield className="h-3 w-3" /> Admin
      </span>
    );
  }
  if (role === 'sales_person') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
        <Briefcase className="h-3 w-3" /> Sales Person
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
      <UserIcon className="h-3 w-3" /> User
    </span>
  );
};

export default function Navbar() {
  const { user, logout, isAdmin, isSales, canManageProducts } = useAuth();
  const { cart, wishlist } = useShop();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-indigo-600">
          <ShoppingBag className="h-6 w-6" />
          <span>ShopRole</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-1">
          <NavLink to="/" className={linkClass} end>
            Catalog
          </NavLink>

          {canManageProducts && (
            <NavLink to="/products/manage" className={linkClass}>
              <PlusCircle className="h-4 w-4" />
              Add / Manage Products
            </NavLink>
          )}

          {isSales && (
            <NavLink to="/sales/dashboard" className={linkClass}>
              <LayoutDashboard className="h-4 w-4" />
              Sales Orders
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin/dashboard" className={linkClass}>
              <LayoutDashboard className="h-4 w-4" />
              Admin Dashboard
            </NavLink>
          )}

          {user && (
            <>
              <NavLink to="/orders" className={linkClass}>
                <Package className="h-4 w-4" />
                My Orders
              </NavLink>

              <NavLink to="/wishlist" className={linkClass}>
                <Heart className="h-4 w-4" />
                <span>Wishlist</span>
                {wishlist.length > 0 && (
                  <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-xs font-semibold text-rose-700">
                    {wishlist.length}
                  </span>
                )}
              </NavLink>

              <NavLink to="/cart" className={linkClass}>
                <ShoppingCart className="h-4 w-4" />
                <span>Cart</span>
                {cart.itemCount > 0 && (
                  <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                    {cart.itemCount}
                  </span>
                )}
              </NavLink>
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden items-center gap-2 sm:flex">
                <span className="text-sm font-medium text-slate-700">{user.name}</span>
                {roleBadge(user.role)}
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
