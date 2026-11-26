export function readCart() {
  try {
    const stored = JSON.parse(localStorage.getItem('shopease.cart') || '{}');
    return Object.fromEntries(Object.entries(stored).filter(([, amount]) =>
      Number.isInteger(amount) && amount >= 1 && amount <= 99
    ));
  } catch {
    return {};
  }
}

export function writeCart(cart) {
  try {
    localStorage.setItem('shopease.cart', JSON.stringify(cart));
  } catch {
    // The cart still works in memory when browser storage is unavailable.
  }
}

