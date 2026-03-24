import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star, ShoppingCart, Globe, Monitor } from 'lucide-react';
import { Product } from '../types';
import { Button } from './Button';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-zinc-900 border border-white/5 transition-all hover:border-emerald-500/30 hover:shadow-2xl hover:shadow-emerald-500/10"
    >
      {/* Badge for Trending or Discount */}
      {product.discount && (
        <div className="absolute top-3 left-3 z-10 rounded-lg bg-red-600 px-2 py-1 text-xs font-black text-white shadow-lg">
          -{product.discount}%
        </div>
      )}
      {product.isTrending && !product.discount && (
        <div className="absolute top-3 left-3 z-10 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
          Trending
        </div>
      )}

      {/* Image Container */}
      <Link to={`/product/${product.id}`} state={{ product }} className="aspect-square w-full overflow-hidden bg-zinc-800">
        <img
          src={product.imageUrl}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const img = e.target as HTMLImageElement;
            img.src = 'https://images.igdb.com/igdb/image/upload/t_cover_big/nocover.png';
          }}
        />
        {/* Overlay on Hover */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            variant="primary"
            size="sm"
            className="translate-y-4 transition-transform group-hover:translate-y-0"
            onClick={(e) => {
              e.preventDefault();
              onAddToCart?.(product);
            }}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
          </Button>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-500">
          <span className="flex items-center">
            <Monitor className="mr-1 h-3 w-3" />
            {product.platform}
          </span>
          <span className="flex items-center">
            <Globe className="mr-1 h-3 w-3" />
            {product.region}
          </span>
        </div>

        <Link to={`/product/${product.id}`} state={{ product }}>
          <h3 className="mb-2 line-clamp-1 text-base font-semibold text-white group-hover:text-emerald-400">
            {product.title}
          </h3>
        </Link>

        <div className="mt-auto flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-baseline space-x-2">
              <span className={`text-lg font-bold ${product.discount ? 'text-green-500' : 'text-white'}`}>
                {product.currency === 'USD' ? '$' : '€'}
                {(product.price || 0).toFixed(2)}
              </span>
              {product.oldPrice && (
                <span className="text-xs text-zinc-500 line-through">
                  {product.currency === 'USD' ? '$' : '€'}
                  {(product.oldPrice || 0).toFixed(2)}
                </span>
              )}
            </div>
            <div className="flex items-center text-[10px] text-zinc-400">
              <Star className="mr-1 h-3 w-3 fill-yellow-500 text-yellow-500" />
              {product.rating} ({product.reviewsCount})
            </div>
          </div>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0">
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
