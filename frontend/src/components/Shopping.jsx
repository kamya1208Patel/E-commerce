import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronRight, CreditCard, MapPin, Package, ShoppingCart, Trash2 } from 'lucide-react';
import { api, money } from '../service/api';
import { LoadState, ProductImage, Quantity, SignInPrompt, useRequest } from './Common';

function EmptyCart() {
  return <div className="panel centered empty"><ShoppingCart size={38} /><h1>Your cart is empty</h1>
    <p>Find something you love and add it to your cart.</p><Link className="button" to="/">Browse products</Link></div>;
}

function Summary({ lines, total, children }) {
  return <aside className="panel summary">
    <h2>Order summary</h2>
    {lines.map(({ id, quantity, product }) => product && <div className="summary-line" key={id}><span>{product.name} × {quantity}</span><strong>{money(product.price * quantity)}</strong></div>)}
    <div className="summary-line"><span>Delivery</span><strong>Free</strong></div>
    <div className="summary-line total"><span>Total</span><strong>{money(total)}</strong></div>
    {children}
  </aside>;
}

export function Cart({ catalog, count, lines, total, update }) {
  return <div className="page">
    <Link className="back-link" to="/">← Continue shopping</Link>
    {!count ? <EmptyCart /> : !catalog.data ? <LoadState result={catalog} /> : <>
      <h1>Shopping cart</h1>
      <div className="shopping-grid">
        <section className="panel cart-list" aria-label="Cart items">
          {lines.map(({ id, product, quantity }) => <article className="cart-line" key={id}>
            {product && <Link to={'/products/' + id}><ProductImage image={product.image} name={product.name} /></Link>}
            <div className="cart-product">
              {product ? <><Link to={'/products/' + id}>{product.name}</Link><span>{money(product.price)}</span>
                <Quantity value={quantity} update={amount => update(id, amount)} name={product.name} /></> : <strong>Product no longer available</strong>}
            </div>
            <button className="icon-button" onClick={() => update(id, 0)} aria-label={'Remove ' + (product?.name || id)}><Trash2 size={20} /></button>
          </article>)}
        </section>
        <Summary lines={lines} total={total}>
          {lines.every(line => line.product) ? <Link className="button wide" to="/checkout">Checkout <ChevronRight size={19} /></Link> :
            <p>Remove unavailable items to check out.</p>}
        </Summary>
      </div>
    </>}
  </div>;
}

const addressFields = [
  ['name', 'Full name', 'name', 80], ['street', 'Street address', 'street-address', 200],
  ['city', 'City', 'address-level2', 80], ['state', 'State', 'address-level1', 80],
  ['postalCode', 'PIN code', 'postal-code', 6, '[1-9][0-9]{5}'],
  ['phone', 'Mobile number', 'tel', 14, '(?:[+]91[ ]?)?[6-9][0-9]{9}'],
];

export function Checkout({ auth, catalog, count, lines, total, onComplete }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(null);
  const navigate = useNavigate();
  if (!count) return <div className="page"><EmptyCart /></div>;
  if (!catalog.data || auth.loading || auth.error) return <div className="page"><LoadState result={auth.loading || auth.error ? auth : catalog} /></div>;
  if (!auth.user) return <div className="page"><SignInPrompt /></div>;
  if (lines.some(line => !line.product)) return <div className="page panel centered"><h1>Review your cart</h1><p>Remove unavailable items before checkout.</p><Link className="button" to="/cart">Back to cart</Link></div>;

  async function submit(event) {
    event.preventDefault();
    const address = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, value.trim()]));
    const items = lines.map(({ id, quantity }) => ({ productId: id, quantity }));
    const signature = JSON.stringify({ address, items });
    if (request.current?.signature !== signature) request.current = { signature, id: crypto.randomUUID() };
    setBusy(true);
    setError('');
    try {
      const order = await api('/orders', { requestId: request.current.id, address, items });
      navigate('/orders/' + order.id, { replace: true });
      onComplete();
    } catch (failure) {
      if (failure.status === 401) auth.retry();
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="page">
    <Link className="back-link" to="/cart">← Back to cart</Link><h1>Checkout</h1>
    <form className="shopping-grid" onSubmit={submit}>
      <div className="checkout-fields">
        <section className="panel">
          <h2><MapPin size={21} /> Shipping address</h2>
          <div className="fields address-fields">{addressFields.map(([name, label, autocomplete, max, pattern]) =>
            <label key={name} className={name === 'street' ? 'full' : ''}>{label}
              <input name={name} autoComplete={autocomplete} maxLength={max} pattern={pattern}
                inputMode={name === 'phone' ? 'tel' : name === 'postalCode' ? 'numeric' : undefined}
                defaultValue={name === 'name' ? auth.user.name : undefined} required />
            </label>)}</div>
        </section>
        <section className="panel">
          <h2><CreditCard size={21} /> Payment method</h2>
          <div className="payment"><span className="radio-dot" /><div><strong>Cash on delivery</strong><small>Pay when you receive your order.</small></div></div>
        </section>
      </div>
      <Summary lines={lines} total={total}>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button wide" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
      </Summary>
    </form>
  </div>;
}

export function OrdersPage({ auth }) {
  const result = useRequest(auth.user ? '/orders' : null);
  return <div className="page">
    <Link className="back-link" to="/account">← Back to account</Link>
    {auth.loading || auth.error ? <LoadState result={auth} /> : !auth.user ? <SignInPrompt /> : <>
      <h1>My orders</h1>
      {!result.data ? <LoadState result={result} /> : !result.data.length ?
        <div className="panel centered empty"><Package size={35} /><h2>No orders yet</h2><Link className="button" to="/">Start shopping</Link></div> :
        <div className="orders">{result.data.map(order => <Link className="panel order-row" to={'/orders/' + order.id} key={order.id}>
          <Package size={23} /><div><strong>Order #{order.id.slice(0, 8).toUpperCase()}</strong><small>{new Date(order.placedAt).toLocaleDateString('en-IN')} · Confirmed</small></div>
          <strong>{money(order.total)}</strong><ChevronRight size={20} />
        </Link>)}</div>}
    </>}
  </div>;
}

export function OrderPage({ auth }) {
  const { id } = useParams();
  const result = useRequest(auth.user ? '/orders/' + encodeURIComponent(id) : null);
  return <div className="page order-page">
    <Link className="back-link" to="/orders">← My orders</Link>
    {auth.loading || auth.error ? <LoadState result={auth} /> : !auth.user ? <SignInPrompt /> : !result.data ?
      <LoadState result={result} /> : <ConfirmedOrder order={result.data} />}
  </div>;
}

function ConfirmedOrder({ order }) {
  const { address } = order;
  const lines = order.items.map(item => ({ id: item.productId, quantity: item.quantity, product: { name: item.name, price: item.unitPrice } }));
  return <>
    <section className="panel centered confirmation">
      <span className="confirmation-icon"><Check size={32} /></span><h1>Order confirmed</h1>
      <p>Thank you for shopping with ShopEase.</p>
      <div className="order-number"><span>Order number</span><strong>{order.id.toUpperCase()}</strong></div>
    </section>
    <div className="shopping-grid">
      <section className="panel"><h2><MapPin size={21} /> Shipping address</h2>
        <address><strong>{address.name}</strong><br />{address.street}<br />{address.city}, {address.state} {address.postalCode}<br />{address.phone}</address>
        <p>{order.paymentMethod}</p>
      </section>
      <Summary lines={lines} total={order.total}><Link className="button wide" to="/">Continue shopping</Link></Summary>
    </div>
  </>;
}

