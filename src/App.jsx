import { useEffect, useMemo, useState } from 'react';
import bagImage from './assets/linen-carryall.svg';
import candleImage from './assets/citrus-candle.svg';
import lampImage from './assets/task-lamp.svg';
import notebookImage from './assets/planner-notebook.svg';
import planterImage from './assets/stone-planter.svg';
import pourOverImage from './assets/pour-over-kit.svg';

const APP_TITLE = 'create a store with';
const STORE_KEY = 'create-a-store-with-state-v1';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const initialProducts = [
  {
    id: 'linen-carryall',
    name: 'Linen Carryall',
    category: 'Travel',
    price: 64,
    stock: 12,
    reorderAt: 4,
    rating: 4.9,
    badge: 'Best seller',
    image: bagImage,
    description: 'Structured canvas tote with a padded sleeve and brass feet.',
  },
  {
    id: 'task-lamp',
    name: 'Task Lamp',
    category: 'Workspace',
    price: 88,
    stock: 7,
    reorderAt: 3,
    rating: 4.8,
    badge: 'New',
    image: lampImage,
    description: 'A dimmable desk lamp with a warm, focused beam.',
  },
  {
    id: 'pour-over-kit',
    name: 'Pour-over Kit',
    category: 'Kitchen',
    price: 52,
    stock: 9,
    reorderAt: 4,
    rating: 4.7,
    badge: 'Gift pick',
    image: pourOverImage,
    description: 'Ceramic dripper, carafe, and reusable filter for slow mornings.',
  },
  {
    id: 'stone-planter',
    name: 'Stone Planter',
    category: 'Home',
    price: 36,
    stock: 5,
    reorderAt: 5,
    rating: 4.6,
    badge: 'Low stock',
    image: planterImage,
    description: 'Matte tabletop planter sized for herbs, succulents, or stems.',
  },
  {
    id: 'planner-notebook',
    name: 'Planner Notebook',
    category: 'Workspace',
    price: 22,
    stock: 18,
    reorderAt: 6,
    rating: 4.8,
    badge: 'Popular',
    image: notebookImage,
    description: 'Weekly planning pages, project notes, and tear-away lists.',
  },
  {
    id: 'citrus-candle',
    name: 'Citrus Candle',
    category: 'Home',
    price: 28,
    stock: 3,
    reorderAt: 4,
    rating: 4.5,
    badge: 'Restock soon',
    image: candleImage,
    description: 'Soy candle with grapefruit, basil, and soft cedar notes.',
  },
];

const initialOrders = [
  {
    id: 'ORD-1048',
    customer: 'Maya Chen',
    items: 3,
    total: 168,
    status: 'Packing',
    channel: 'Storefront',
    time: 'Today, 10:24 AM',
  },
  {
    id: 'ORD-1047',
    customer: 'Jordan Lee',
    items: 1,
    total: 88,
    status: 'Paid',
    channel: 'Web',
    time: 'Today, 9:12 AM',
  },
  {
    id: 'ORD-1046',
    customer: 'Avery Brooks',
    items: 4,
    total: 142,
    status: 'Ready',
    channel: 'Pickup',
    time: 'Yesterday, 5:40 PM',
  },
  {
    id: 'ORD-1045',
    customer: 'Sam Rivera',
    items: 2,
    total: 80,
    status: 'Delivered',
    channel: 'Web',
    time: 'Yesterday, 1:18 PM',
  },
];

function readSavedState() {
  try {
    const saved = window.localStorage.getItem(STORE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function App() {
  const savedState = readSavedState();
  const [mode, setMode] = useState('storefront');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState(() => savedState?.cart ?? {});
  const [orders, setOrders] = useState(() => savedState?.orders ?? initialOrders);
  const [products, setProducts] = useState(
    () => savedState?.products ?? initialProducts,
  );

  useEffect(() => {
    window.localStorage.setItem(
      STORE_KEY,
      JSON.stringify({ cart, orders, products }),
    );
  }, [cart, orders, products]);

  const categories = useMemo(
    () => ['All', ...new Set(products.map((product) => product.category))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        category === 'All' || product.category === category;
      const matchesQuery =
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.description.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [category, products, query]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([productId, quantity]) => {
        const product = products.find((item) => item.id === productId);
        return product ? { ...product, quantity } : null;
      })
      .filter(Boolean);
  }, [cart, products]);

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const shipping = cartSubtotal === 0 || cartSubtotal >= 100 ? 0 : 8;
  const cartTotal = cartSubtotal + shipping;

  const addToCart = (product) => {
    setCart((currentCart) => {
      const currentQuantity = currentCart[product.id] ?? 0;
      if (currentQuantity >= product.stock) {
        return currentCart;
      }
      return { ...currentCart, [product.id]: currentQuantity + 1 };
    });
  };

  const updateCartQuantity = (productId, nextQuantity) => {
    const product = products.find((item) => item.id === productId);
    if (!product) {
      return;
    }

    setCart((currentCart) => {
      const safeQuantity = Math.min(Math.max(nextQuantity, 0), product.stock);
      const updatedCart = { ...currentCart };
      if (safeQuantity === 0) {
        delete updatedCart[productId];
      } else {
        updatedCart[productId] = safeQuantity;
      }
      return updatedCart;
    });
  };

  const clearCart = () => setCart({});

  const placeDemoOrder = () => {
    if (!cartItems.length) {
      return;
    }

    const newOrderNumber =
      Math.max(
        ...orders.map((order) => Number.parseInt(order.id.replace('ORD-', ''), 10)),
      ) + 1;

    const newOrder = {
      id: `ORD-${newOrderNumber}`,
      customer: 'Demo shopper',
      items: cartCount,
      total: cartTotal,
      status: 'Paid',
      channel: 'Storefront',
      time: 'Just now',
    };

    setProducts((currentProducts) =>
      currentProducts.map((product) => ({
        ...product,
        stock: Math.max(0, product.stock - (cart[product.id] ?? 0)),
      })),
    );
    setOrders((currentOrders) => [newOrder, ...currentOrders]);
    setCart({});
    setMode('admin');
  };

  const restockProduct = (productId, quantity) => {
    setProducts((currentProducts) =>
      currentProducts.map((product) =>
        product.id === productId
          ? { ...product, stock: Math.max(0, product.stock + quantity) }
          : product,
      ),
    );
  };

  const markOrder = (orderId, status) => {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId ? { ...order, status } : order,
      ),
    );
  };

  const resetDemo = () => {
    setProducts(initialProducts);
    setOrders(initialOrders);
    setCart({});
    setQuery('');
    setCategory('All');
    setMode('storefront');
  };

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#main">
          <span className="brand-mark" aria-hidden="true">
            cs
          </span>
          <span>
            <span className="eyebrow">Portfolio commerce tool</span>
            <span className="brand-title">{APP_TITLE}</span>
          </span>
        </a>

        <nav className="view-switch" aria-label="Primary views">
          <button
            className={mode === 'storefront' ? 'is-active' : ''}
            type="button"
            aria-pressed={mode === 'storefront'}
            onClick={() => setMode('storefront')}
          >
            Storefront
          </button>
          <button
            className={mode === 'admin' ? 'is-active' : ''}
            type="button"
            aria-pressed={mode === 'admin'}
            onClick={() => setMode('admin')}
          >
            Admin
          </button>
        </nav>
      </header>

      <main id="main" className="main-shell">
        {mode === 'storefront' ? (
          <Storefront
            cartCount={cartCount}
            cartItems={cartItems}
            cartSubtotal={cartSubtotal}
            cartTotal={cartTotal}
            categories={categories}
            category={category}
            clearCart={clearCart}
            filteredProducts={filteredProducts}
            onAddToCart={addToCart}
            onCheckout={placeDemoOrder}
            onCategoryChange={setCategory}
            onQueryChange={setQuery}
            onQuantityChange={updateCartQuantity}
            query={query}
            shipping={shipping}
          />
        ) : (
          <AdminDashboard
            orders={orders}
            products={products}
            onMarkOrder={markOrder}
            onResetDemo={resetDemo}
            onRestockProduct={restockProduct}
          />
        )}
      </main>
    </div>
  );
}

function Storefront({
  cartCount,
  cartItems,
  cartSubtotal,
  cartTotal,
  categories,
  category,
  clearCart,
  filteredProducts,
  onAddToCart,
  onCategoryChange,
  onCheckout,
  onQueryChange,
  onQuantityChange,
  query,
  shipping,
}) {
  return (
    <div className="storefront-layout">
      <section className="catalog-area" aria-labelledby="catalog-title">
        <div className="store-hero">
          <div>
            <p className="eyebrow">Curated home and work goods</p>
            <h1 id="catalog-title">A ready-to-shop catalog with live cart flow.</h1>
            <p>
              Filter products, build a cart, and place a demo order that appears
              instantly in the admin dashboard.
            </p>
          </div>

          <dl className="hero-stats" aria-label="Store highlights">
            <div>
              <dt>{filteredProducts.length}</dt>
              <dd>Visible items</dd>
            </div>
            <div>
              <dt>{cartCount}</dt>
              <dd>In cart</dd>
            </div>
            <div>
              <dt>{shipping === 0 ? 'Free' : currency.format(shipping)}</dt>
              <dd>Shipping</dd>
            </div>
          </dl>
        </div>

        <div className="filters" aria-label="Catalog filters">
          <label className="search-field">
            <span>Search inventory</span>
            <input
              type="search"
              placeholder="Try lamp, planter, workspace"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
          </label>

          <div className="category-tabs" aria-label="Categories">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? 'is-active' : ''}
                type="button"
                aria-pressed={category === item}
                onClick={() => onCategoryChange(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>

      <CartPanel
        cartItems={cartItems}
        cartSubtotal={cartSubtotal}
        cartTotal={cartTotal}
        clearCart={clearCart}
        onCheckout={onCheckout}
        onQuantityChange={onQuantityChange}
        shipping={shipping}
      />
    </div>
  );
}

function ProductCard({ product, onAddToCart }) {
  const isSoldOut = product.stock === 0;

  return (
    <article className="product-card">
      <div className="product-media">
        <img src={product.image} alt="" loading="lazy" />
        <span className="product-badge">{product.badge}</span>
      </div>
      <div className="product-content">
        <div className="product-heading">
          <div>
            <p className="category-label">{product.category}</p>
            <h2>{product.name}</h2>
          </div>
          <strong>{currency.format(product.price)}</strong>
        </div>
        <p>{product.description}</p>
        <div className="product-meta">
          <span>{product.rating.toFixed(1)} rating</span>
          <span>{product.stock} in stock</span>
        </div>
        <button
          className="primary-button"
          type="button"
          disabled={isSoldOut}
          onClick={() => onAddToCart(product)}
        >
          {isSoldOut ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}

function CartPanel({
  cartItems,
  cartSubtotal,
  cartTotal,
  clearCart,
  onCheckout,
  onQuantityChange,
  shipping,
}) {
  return (
    <aside className="cart-panel" aria-labelledby="cart-title">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Shopper checkout</p>
          <h2 id="cart-title">Live cart</h2>
        </div>
        {cartItems.length > 0 && (
          <button className="text-button" type="button" onClick={clearCart}>
            Clear
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <p>Your cart is ready.</p>
          <span>Add products to preview the checkout and admin order flow.</span>
        </div>
      ) : (
        <>
          <ul className="cart-list" aria-label="Cart items">
            {cartItems.map((item) => (
              <li key={item.id}>
                <img src={item.image} alt="" />
                <div>
                  <strong>{item.name}</strong>
                  <span>{currency.format(item.price)} each</span>
                </div>
                <div className="quantity-control" aria-label={`${item.name} quantity`}>
                  <button
                    type="button"
                    onClick={() => onQuantityChange(item.id, item.quantity - 1)}
                    aria-label={`Decrease ${item.name} quantity`}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => onQuantityChange(item.id, item.quantity + 1)}
                    aria-label={`Increase ${item.name} quantity`}
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <dl className="cart-totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{currency.format(cartSubtotal)}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{shipping === 0 ? 'Free' : currency.format(shipping)}</dd>
            </div>
            <div className="total-row">
              <dt>Total</dt>
              <dd>{currency.format(cartTotal)}</dd>
            </div>
          </dl>

          <button className="primary-button checkout-button" type="button" onClick={onCheckout}>
            Place demo order
          </button>
        </>
      )}
    </aside>
  );
}

function AdminDashboard({
  orders,
  products,
  onMarkOrder,
  onResetDemo,
  onRestockProduct,
}) {
  const totalRevenue = orders.reduce((total, order) => total + order.total, 0);
  const openOrders = orders.filter((order) => order.status !== 'Delivered').length;
  const lowStock = products.filter((product) => product.stock <= product.reorderAt);
  const inventoryValue = products.reduce(
    (total, product) => total + product.stock * product.price,
    0,
  );

  return (
    <div className="admin-layout">
      <section className="admin-main" aria-labelledby="admin-title">
        <div className="admin-header">
          <div>
            <p className="eyebrow">Operations dashboard</p>
            <h1 id="admin-title">Manage orders, stock, and store signals.</h1>
          </div>
          <button className="secondary-button" type="button" onClick={onResetDemo}>
            Reset demo
          </button>
        </div>

        <div className="metric-grid" aria-label="Store metrics">
          <MetricCard label="Revenue" value={currency.format(totalRevenue)} note="Demo order total" />
          <MetricCard label="Open orders" value={openOrders} note="Needs action" />
          <MetricCard label="Low stock" value={lowStock.length} note="At reorder level" />
          <MetricCard
            label="Inventory value"
            value={currency.format(inventoryValue)}
            note="Retail estimate"
          />
        </div>

        <section className="inventory-panel" aria-labelledby="inventory-title">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Inventory control</p>
              <h2 id="inventory-title">Product stock</h2>
            </div>
            <span>{products.length} SKUs</span>
          </div>

          <div className="inventory-table" role="table" aria-label="Product inventory">
            <div className="inventory-row table-head" role="row">
              <span role="columnheader">Product</span>
              <span role="columnheader">Category</span>
              <span role="columnheader">Price</span>
              <span role="columnheader">Stock</span>
              <span role="columnheader">Action</span>
            </div>

            {products.map((product) => (
              <div className="inventory-row" role="row" key={product.id}>
                <span className="inventory-product" role="cell">
                  <img src={product.image} alt="" />
                  <span>{product.name}</span>
                </span>
                <span role="cell">{product.category}</span>
                <span role="cell">{currency.format(product.price)}</span>
                <span role="cell">
                  <span
                    className={
                      product.stock <= product.reorderAt
                        ? 'stock-pill is-low'
                        : 'stock-pill'
                    }
                  >
                    {product.stock}
                  </span>
                </span>
                <span className="row-actions" role="cell">
                  <button type="button" onClick={() => onRestockProduct(product.id, -1)}>
                    -1
                  </button>
                  <button type="button" onClick={() => onRestockProduct(product.id, 5)}>
                    +5
                  </button>
                </span>
              </div>
            ))}
          </div>
        </section>
      </section>

      <aside className="admin-sidebar">
        <section className="orders-panel" aria-labelledby="orders-title">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Fulfillment</p>
              <h2 id="orders-title">Order queue</h2>
            </div>
          </div>

          <div className="order-list">
            {orders.map((order) => (
              <article className="order-item" key={order.id}>
                <div>
                  <span className="order-id">{order.id}</span>
                  <h3>{order.customer}</h3>
                  <p>
                    {order.items} items via {order.channel} - {order.time}
                  </p>
                </div>
                <div className="order-footer">
                  <strong>{currency.format(order.total)}</strong>
                  <select
                    aria-label={`Update status for ${order.id}`}
                    value={order.status}
                    onChange={(event) => onMarkOrder(order.id, event.target.value)}
                  >
                    <option>Paid</option>
                    <option>Packing</option>
                    <option>Ready</option>
                    <option>Delivered</option>
                  </select>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="insight-panel" aria-labelledby="insight-title">
          <p className="eyebrow">Stock priority</p>
          <h2 id="insight-title">Next restock list</h2>
          <div className="restock-list">
            {lowStock.length === 0 ? (
              <p>All products are above reorder level.</p>
            ) : (
              lowStock.map((product) => (
                <div key={product.id}>
                  <span>{product.name}</span>
                  <strong>{product.stock} left</strong>
                </div>
              ))
            )}
          </div>
        </section>
      </aside>
    </div>
  );
}

function MetricCard({ label, note, value }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  );
}

export default App;
