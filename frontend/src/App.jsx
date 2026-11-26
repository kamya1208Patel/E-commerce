import { useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Search, ShoppingBag, ShoppingCart, UserRound, X } from 'lucide-react';
import { ProductPage, Storefront } from './components/Storefront';
import { Cart, Checkout, OrderPage, OrdersPage } from './components/Shopping';
import { Account } from './components/Account';
import { useRequest } from './components/Common';
import { api } from './service/api';
import { readCart, writeCart } from './service/cart';

function Header({ user, count }) {
  const { search } = useLocation();
  const query = new URLSearchParams(search).get('q') || '';
  const navigate = useNavigate();
  const [term, setTerm] = useState(query);
  useEffect(() => setTerm(query), [query]);
  return <header className="header">
    <Link className="brand" to="/"><span><ShoppingBag size={22} /></span>ShopEase</Link>
    <nav aria-label="Shop navigation">
      <Link to="/">Home</Link>
      <details className="navigation-menu">
        <summary>Categories <ChevronDown size={14} /></summary>
        <div className="menu">{['Electronics', 'Footwear', 'Accessories'].map(category =>
          <Link key={category} to={'/?category=' + category} onClick={event => { event.currentTarget.closest('details').open = false; }}>{category}</Link>
        )}</div>
      </details>
      <Link to="/?deals=1">Deals</Link>
      <Link to="/?new=1">New Arrivals</Link>
    </nav>
    <form className="search" role="search" onSubmit={event => {
      event.preventDefault();
      navigate(term.trim() ? '/?q=' + encodeURIComponent(term.trim()) : '/');
    }}>
      <button aria-label="Search"><Search size={20} /></button>
      <input value={term} onChange={event => setTerm(event.target.value)} aria-label="Search products" placeholder="Search products..." type="search" />
    </form>
    <div className="header-actions">
      <Link to="/account"><UserRound size={21} /><span>{user ? user.name.split(' ')[0] : 'Account'}</span></Link>
      <Link to="/cart" aria-label={'Cart, ' + count + ' items'}><ShoppingCart size={22} /><span>Cart</span><b>{count}</b></Link>
    </div>
  </header>;
}

export default function App() {
  const location = useLocation();
  const [cart, setCart] = useState(readCart);
  const [toast, setToast] = useState(null);
  const [session, setSession] = useState({ user: null, loading: true, error: null });
  const [sessionAttempt, setSessionAttempt] = useState(0);
  const catalog = useRequest('/products');
  useEffect(() => {
    const controller = new AbortController();
    api('/auth/me', undefined, controller.signal).then(user => setSession({ user, loading: false, error: null }))
      .catch(error => {
        if (!controller.signal.aborted) setSession({ user: null, loading: false, error: error.status === 401 ? null : error });
      });
    return () => controller.abort();
  }, [sessionAttempt]);
  useEffect(() => writeCart(cart), [cart]);
  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, [location.pathname, location.search, location.hash]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  function add(product, amount = 1) {
    const previous = cart[product.id] || 0;
    setCart(current => ({ ...current, [product.id]: Math.min(99, (current[product.id] || 0) + amount) }));
    setToast({ message: previous + amount > 99 ? 'Limit of 99 per product.' : product.name + ' added to cart.' });
  }

  function update(id, quantity) {
    setCart(current => {
      const next = { ...current };
      if (quantity) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }

  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const products = catalog.data ? new Map(catalog.data.map(product => [product.id, product])) : null;
  const lines = products ? Object.entries(cart).map(([id, quantity]) => ({ id, quantity, product: products.get(id) })) : [];
  const total = lines.reduce((sum, line) => sum + (line.product?.price || 0) * line.quantity, 0);
  const shopping = { catalog, lines, total, count, update };
  const auth = { ...session, retry: () => {
    setSession(current => ({ ...current, loading: true, error: null }));
    setSessionAttempt(value => value + 1);
  } };
  return <div className="shell">
    <a href="#main" className="skip">Skip to content</a>
    <Header user={session.user} count={count} />
    <main id="main">
      <Routes>
        <Route path="/" element={<Storefront catalog={catalog} add={add} />} />
        <Route path="/products/:id" element={<ProductPage add={add} />} />
        <Route path="/cart" element={<Cart {...shopping} />} />
        <Route path="/checkout" element={<Checkout {...shopping} auth={auth} onComplete={() => setCart({})} />} />
        <Route path="/account" element={<Account auth={auth} setUser={user => setSession({ user, loading: false, error: null })} />} />
        <Route path="/orders" element={<OrdersPage auth={auth} />} />
        <Route path="/orders/:id" element={<OrderPage auth={auth} />} />
        <Route path="*" element={<div className="page panel centered"><h1>Page not found</h1><Link className="button" to="/">Return to shop</Link></div>} />
      </Routes>
    </main>
    <footer><Link className="brand" to="/"><span><ShoppingBag size={17} /></span>ShopEase</Link><div><Link to="/?deals=1">Deals</Link><Link to="/orders">My orders</Link><Link to="/cart">Cart</Link></div></footer>
    {toast && <aside className="toast" role="status"><Check size={20} />{toast.message}<Link to="/cart" onClick={() => setToast(null)}>View cart</Link><button aria-label="Dismiss" onClick={() => setToast(null)}><X size={18} /></button></aside>}
  </div>;
}

