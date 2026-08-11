import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
    isActive ? 'bg-chai-50 text-chai-950' : 'text-chai-100/80 hover:bg-chai-900 hover:text-white'
  }`;

function TeaCupLogo() {
  return (
    <svg width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M8 20h26v6c0 7.2-5.8 13-13 13S8 33.2 8 26v-6z" fill="#c17a38" />
      <path d="M34 22h3.5a4.5 4.5 0 1 1 0 9H33" stroke="#e3b97d" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M15 6c0 3-3 3.5-3 6.5M22 6c0 3-3 3.5-3 6.5M29 6c0 3-3 3.5-3 6.5" stroke="#e3b97d" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M6 42h30" stroke="#e3b97d" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-chai-800 bg-chai-950/95 text-chai-50 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <TeaCupLogo />
          <span className="leading-tight">
            <span className="font-display block text-lg font-semibold tracking-wide">Chah Bazaar</span>
            <span className="block text-[10px] uppercase tracking-[0.22em] text-chai-300">
              rare tea auction house
            </span>
          </span>
        </Link>

        <nav className="order-last flex w-full flex-wrap items-center gap-1 sm:order-none sm:w-auto sm:flex-1">
          <NavLink to="/" end className={linkCls}>
            Home
          </NavLink>
          <NavLink to="/shop" className={linkCls}>
            Tea Lots
          </NavLink>
          {user && (
            <NavLink to="/orders" className={linkCls}>
              My Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={linkCls}>
              Auction Desk
            </NavLink>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <Link
            to="/cart"
            className="relative rounded-full border border-chai-700 p-2.5 transition hover:bg-chai-900"
            aria-label="Cart"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-leaf-600 px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden max-w-28 truncate text-sm font-medium text-chai-100 md:block" title={user.email}>
                {user.name.split(' ')[0]}
              </span>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="rounded-full border border-chai-700 px-3.5 py-1.5 text-xs font-semibold text-chai-100 transition hover:bg-chai-900"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-chai-100 px-4 py-2 text-sm font-semibold text-chai-950 transition hover:bg-white"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
