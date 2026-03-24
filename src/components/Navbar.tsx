import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu, Globe, LogOut, LogIn } from 'lucide-react';
import { Button } from './Button';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { totalItems } = useCart();
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-black/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-lg bg-emerald-500 flex items-center justify-center">
            <span className="text-xl font-black text-black">V</span>
          </div>
          <span className="text-xl font-bold tracking-tighter text-white">Vaellum</span>
        </Link>

        {/* Search Bar (Desktop) */}
        <form onSubmit={handleSearch} className="hidden flex-1 max-w-md px-8 md:block">
        <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search games, gift cards..."
            className="h-10 w-full rounded-full bg-zinc-900 pl-10 pr-4 text-sm text-white border border-white/5 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
            />
            </div>
          </form>

        {/* Actions */}
        <div className="flex items-center space-x-4">
          {/* Currency Toggle */}
          <Button variant="ghost" size="sm" className="hidden sm:flex items-center">
            <Globe className="mr-2 h-4 w-4 text-zinc-400" />
            <span className="text-xs font-bold">USD</span>
          </Button>

          {/* User Profile / Login */}
          {user ? (
            <div className="flex items-center space-x-2">
              <Link to="/profile">
                <Button variant="ghost" size="sm" className="h-10 px-4 rounded-full flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span className="hidden sm:inline text-xs font-bold">{user.displayName?.split(' ')[0]}</span>
                </Button>
              </Link>
              <Button variant="ghost" size="sm" className="h-10 w-10 p-0 rounded-full" onClick={logout}>
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          ) : (
            <Button variant="ghost" size="sm" className="h-10 px-4 rounded-full flex items-center space-x-2" onClick={login}>
              <LogIn className="h-5 w-5" />
              <span className="hidden sm:inline text-xs font-bold">Login</span>
            </Button>
          )}

          {/* Cart */}
          <Link to="/cart">
            <Button variant="primary" size="sm" className="relative h-10 w-10 p-0 rounded-full">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-bold text-black">
                  {totalItems}
                </span>
              )}
            </Button>
          </Link>

          {/* Mobile Menu */}
          <Button variant="ghost" size="sm" className="md:hidden h-10 w-10 p-0">
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Categories Sub-menu (Desktop) */}
      <div className="hidden border-t border-white/5 bg-zinc-950/50 md:block">
        <div className="mx-auto flex max-w-7xl items-center space-x-8 px-8 py-2">
          {['Steam', 'PlayStation', 'Xbox', 'Nintendo', 'Gift Cards', 'Top-ups'].map((category) => (
            <Link
              key={category}
              to={`/category/${category.toLowerCase().replace(' ', '-')}`}
              className="text-xs font-medium text-zinc-400 transition-colors hover:text-emerald-400"
            >
              {category}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
};
