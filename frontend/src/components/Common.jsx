import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { api, money } from '../service/api';

export function useRequest(path) {
  const [result, setResult] = useState({ path: '', data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api(path, undefined, controller.signal)
      .then(data => setResult({ path, data, error: null }))
      .catch(error => {
        if (!controller.signal.aborted) setResult({ path, data: null, error });
      });
    return () => controller.abort();
  }, [path, attempt]);
  function retry() {
    setResult({ path: '', data: null, error: null });
    setAttempt(value => value + 1);
  }
  return { data: result.path === path ? result.data : null, error: result.path === path ? result.error : null, retry };
}

export function LoadState({ result }) {
  if (!result.error) return <p className="notice" role="status">Loading…</p>;
  return <div className="notice" role="alert">{result.error.message} <button className="text-button" onClick={result.retry}>Try again</button></div>;
}

export function Quantity({ value, update, name }) {
  return <div className="quantity" aria-label={'Quantity for ' + name}>
    <button type="button" disabled={value <= 1} onClick={() => update(value - 1)} aria-label={'Decrease ' + name + ' quantity'}><Minus size={16} /></button>
    <output>{value}</output>
    <button type="button" disabled={value >= 99} onClick={() => update(value + 1)} aria-label={'Increase ' + name + ' quantity'}><Plus size={16} /></button>
  </div>;
}

export function ProductImage({ image, name }) {
  return <div role="img" aria-label={name} className={'product-image image-' + image} />;
}

export function ProductCard({ product, add }) {
  const sale = product.originalPrice > product.price;
  return <article className="product-card">
    <Link className="product-photo" to={'/products/' + product.id} aria-label={product.name}>
      <ProductImage image={product.image} name={product.name} />
      {sale && <span className="sale">{Math.round(100 * (1 - product.price / product.originalPrice))}% off</span>}
    </Link>
    <div className="product-copy">
      <span className="category-label">{product.category}</span>
      <Link className="product-name" to={'/products/' + product.id}>{product.name}</Link>
      <div className="price"><strong>{money(product.price)}</strong>{sale && <del>{money(product.originalPrice)}</del>}</div>
      <button className="button card-button" onClick={() => add(product)}><ShoppingCart size={17} /> Add to cart</button>
    </div>
  </article>;
}

export function SignInPrompt() {
  const { pathname } = useLocation();
  return <div className="panel centered">
    <h1>Sign in to continue</h1><p>Use your ShopEase account to place and view orders.</p>
    <Link className="button" to="/account" state={{ next: pathname }}>Sign in or register</Link>
  </div>;
}

