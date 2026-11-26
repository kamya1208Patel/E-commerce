import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Backpack, CreditCard, Headphones, PackageCheck, ShoppingCart, Truck } from 'lucide-react';
import { useState } from 'react';
import { money } from '../service/api';
import { LoadState, ProductCard, ProductImage, Quantity, useRequest } from './Common';

const categories = [
  { name: 'Electronics', icon: Headphones, description: 'Better listening, every day', image: 'headphones' },
  { name: 'Footwear', icon: PackageCheck, description: 'Comfort for wherever you go', image: 'sneakers' },
  { name: 'Accessories', icon: Backpack, description: 'Carry the things that matter', image: 'backpack' },
];

export function Storefront({ catalog, add }) {
  const [params] = useSearchParams();
  const search = params.get('q')?.trim() || '';
  const category = params.get('category');
  const deals = params.has('deals');
  const newest = params.has('new');
  const filtered = Boolean(search || category || deals || newest);
  const products = catalog.data?.filter(product =>
    (!search || [product.name, product.category, product.description].join(' ').toLowerCase().includes(search.toLowerCase())) &&
    (!category || category === product.category) &&
    (!deals || product.originalPrice > product.price)
  );
  if (newest && products) products.reverse();
  const heading = search ? 'Results for “' + search + '”' : category || (deals ? 'Deals' : newest ? 'New arrivals' : 'Featured products');
  return <>
    <section className={filtered ? 'catalog filtered' : 'store-grid'}>
      {!filtered && <div className="hero">
        <div className="hero-copy">
          <h1>Everyday essentials,<br />thoughtfully picked.</h1>
          <p>Quality finds for work, travel, and everything in between.</p>
          <a className="button hero-button" href="#featured">Shop now <ArrowUpRight size={20} /></a>
        </div>
      </div>}
      <div className={filtered ? 'featured browse' : 'featured'} id="featured">
        {filtered && <Link className="back-link" to="/">← Back to shop</Link>}
        <div className="section-title">
          {filtered ? <h1>{heading}</h1> : <h2>{heading}</h2>}
          {!filtered && <Link to="/?new=1">View collection <ArrowUpRight size={15} /></Link>}
        </div>
        {!products ? <LoadState result={catalog} /> : products.length ?
          <div className="products">{products.map(product => <ProductCard product={product} add={add} key={product.id} />)}</div> :
          <div className="notice">No products found. <Link to="/">Browse the full collection</Link></div>}
      </div>
    </section>
    {!filtered && <>
      <section className="benefits" aria-label="Shopping benefits">
        <div><Truck /><span><strong>Free delivery</strong><small>On every order</small></span></div>
        <div><CreditCard /><span><strong>Pay on delivery</strong><small>Pay when your order arrives</small></span></div>
        <div><PackageCheck /><span><strong>Order history</strong><small>Find your purchases in your account</small></span></div>
      </section>
      <section className="category-section" id="categories">
        <div className="section-title"><h2>Shop by category</h2></div>
        <div className="category-grid">{categories.map(({ name, icon: Icon, description, image }) =>
          <Link className="category-card" key={name} to={'/?category=' + encodeURIComponent(name)}>
            <ProductImage image={image} name={name} />
            <div><Icon size={20} /><h3>{name}</h3><p>{description}</p></div><ArrowUpRight className="category-arrow" size={19} />
          </Link>
        )}</div>
      </section>
    </>}
  </>;
}

export function ProductPage({ add }) {
  const { id } = useParams();
  return <ProductDetails key={id} id={id} add={add} />;
}

function ProductDetails({ id, add }) {
  const result = useRequest('/products/' + encodeURIComponent(id));
  const [quantity, setQuantity] = useState(1);
  const product = result.data;
  return <div className="page">
    <Link className="back-link" to="/">← Back to shop</Link>
    {product ? <article className="detail panel">
      <ProductImage image={product.image} name={product.name} />
      <div className="detail-copy">
        <span className="category-label">{product.category}</span>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <div className="price"><strong>{money(product.price)}</strong>{product.originalPrice > product.price && <del>{money(product.originalPrice)}</del>}</div>
        <div className="detail-actions"><Quantity value={quantity} update={setQuantity} name={product.name} />
          <button className="button" onClick={() => add(product, quantity)}><ShoppingCart size={19} /> Add to cart</button>
        </div>
        <p className="delivery"><Truck size={19} /> Free delivery · Cash on delivery available</p>
      </div>
    </article> : <LoadState result={result} />}
  </div>;
}

