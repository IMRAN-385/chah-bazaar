import { Link } from 'react-router-dom';
import { isDemoMode } from '../lib/api';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-chai-800 bg-chai-950 text-chai-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <h4 className="font-display text-lg text-chai-50">Chah Bazaar</h4>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-chai-300">
            Limited lots of rare single-estate tea from the hills of Sylhet &amp; Chattogram —
            picked at dawn, graded by hand, auctioned to true lovers of the leaf.
          </p>
        </div>
        <div>
          <h5 className="text-xs font-bold uppercase tracking-widest text-chai-400">Explore</h5>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="transition hover:text-white" to="/shop">All tea lots</Link></li>
            <li><Link className="transition hover:text-white" to="/cart">Your basket</Link></li>
            <li><Link className="transition hover:text-white" to="/orders">Order history</Link></li>
            <li><Link className="transition hover:text-white" to="/admin">Auction desk (admin)</Link></li>
          </ul>
        </div>
        <div>
          <h5 className="text-xs font-bold uppercase tracking-widest text-chai-400">SCIC / EJP-13</h5>
          <p className="mt-3 text-sm leading-relaxed text-chai-300">
            Express.js · TypeScript · Prisma ORM · PostgreSQL · JWT · bcrypt — with a React +
            Vite + Tailwind storefront.
          </p>
          {isDemoMode() && (
            <p className="mt-3 inline-block rounded-lg bg-chai-900 px-3 py-1.5 text-xs text-chai-300">
              🍃 Demo mode — data lives in your browser until the real API is connected.
            </p>
          )}
        </div>
      </div>
      <div className="border-t border-chai-900 py-4 text-center text-xs text-chai-400">
        © {new Date().getFullYear()} Chah Bazaar · brewed with care in Chattogram
      </div>
    </footer>
  );
}
