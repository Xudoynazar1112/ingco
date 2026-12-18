import type { ReactNode } from 'react';
import { Check, Heart, Package, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../lib/format';
import { productImage } from '../lib/workshop';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';
import type { Product } from '../types';

export function ProductCard({ product, note, action }: { product: Product; note?: string; action?: ReactNode }) {
  const { language, addToCart, cart, favoriteIds, toggleFavorite } = useAppStore();
  const favorite = favoriteIds.includes(product.id);
  const inCart = cart.some((item) => item.product.id === product.id);
  const title = language === 'ru' ? product.name_ru : product.name_uz;
  const url = '/product/' + product.slug;
  const image = productImage(product);

  return (
    <article className="store-product">
      <div className="product-image">
        <Link to={url} tabIndex={-1} aria-hidden="true">
          {image ? <img src={image} alt="" loading="lazy" /> : <Package size={42} />}
        </Link>
        {product.discount_percent > 0 && <span className="product-discount">−{product.discount_percent}%</span>}
        <button type="button" className="product-heart" onClick={() => toggleFavorite(product)} aria-label={t(language, 'navFavorites') + ' · ' + title} aria-pressed={favorite}>
          <Heart size={19} fill={favorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="product-info">
        <p className="product-model">{product.sku}{product.voltage && ' · ' + product.voltage}</p>
        <Link className="product-title" to={url}>{title}</Link>
        <p className="product-stock" data-in-stock={product.in_stock}>{t(language, product.in_stock ? 'inStock' : 'outOfStock')}</p>
        {note && <p className="job-match">{note}</p>}
        <div className="product-prices">
          <strong>{formatPrice(product.price, language)}</strong>
          {product.old_price != null && Number(product.old_price) > Number(product.price) && <del>{formatPrice(product.old_price, language)}</del>}
        </div>
        {inCart ? (
          <Link to="/cart" className="store-btn product-buy is-added"><Check size={16} />{t(language, 'addedToCart')}</Link>
        ) : (
          <button type="button" className="store-btn product-buy" disabled={!product.in_stock} onClick={() => addToCart(product, 1)}>
            <ShoppingBag size={16} />{t(language, product.in_stock ? 'addToCart' : 'outOfStock')}
          </button>
        )}
        {action}
      </div>
    </article>
  );
}
