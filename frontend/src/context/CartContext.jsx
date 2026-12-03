import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);

const MAX_QTY = 20;
const EMPTY_CART = { restaurantId: null, restaurantName: "", items: [] };

// read the saved cart when the app starts
function loadSavedCart() {
  try {
    const saved = localStorage.getItem("cart");
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    // broken saved data: ignore it and start with an empty cart
  }
  return EMPTY_CART;
}

export function CartProvider({ children }) {
  const { user, loading } = useAuth();
  const [cart, setCart] = useState(loadSavedCart);

  // save the cart every time it changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // when nobody is logged in, the cart must be empty
  useEffect(() => {
    if (!loading && !user) {
      setCart(EMPTY_CART);
    }
  }, [user, loading]);

  // returns false when the dish belongs to a different restaurant than the cart
  function addItem(restaurant, dish) {
    if (cart.items.length > 0 && cart.restaurantId !== restaurant.id) {
      return false;
    }

    const existing = cart.items.find((item) => item.menu_item_id === dish.id);
    let newItems;

    if (existing) {
      newItems = cart.items.map((item) =>
        item.menu_item_id === dish.id
          ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QTY) }
          : item
      );
    } else {
      newItems = [
        ...cart.items,
        { menu_item_id: dish.id, name: dish.name, price: dish.price, quantity: 1 },
      ];
    }

    setCart({
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      items: newItems,
    });
    return true;
  }

  // throw the old cart away and start a new one with this dish
  function startNewCart(restaurant, dish) {
    setCart({
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      items: [
        { menu_item_id: dish.id, name: dish.name, price: dish.price, quantity: 1 },
      ],
    });
  }

  function removeItem(menuItemId) {
    const items = cart.items.filter((item) => item.menu_item_id !== menuItemId);
    if (items.length === 0) {
      setCart(EMPTY_CART);
    } else {
      setCart({ ...cart, items: items });
    }
  }

  function updateQuantity(menuItemId, quantity) {
    if (quantity < 1) {
      removeItem(menuItemId);
      return;
    }
    const safeQuantity = Math.min(quantity, MAX_QTY);
    setCart({
      ...cart,
      items: cart.items.map((item) =>
        item.menu_item_id === menuItemId ? { ...item, quantity: safeQuantity } : item
      ),
    });
  }

  function clearCart() {
    setCart(EMPTY_CART);
  }

  // numbers shown to the customer
  let itemCount = 0;
  let total = 0;
  for (const item of cart.items) {
    itemCount += item.quantity;
    total += item.price * item.quantity;
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        total,
        maxQty: MAX_QTY,
        addItem,
        startNewCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}