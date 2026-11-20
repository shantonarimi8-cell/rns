"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

export type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  image?: string;
};

type CartContextType = {
  cart: CartItem[];
  addToCart: (product: CartItem) => void;
  removeFromCart: (id: number, size?: string) => void;
  increaseQuantity: (id: number, size?: string) => void;
  decreaseQuantity: (id: number, size?: string) => void;
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
};

const CART_STORAGE_KEY = "rns_cart";

const CartContext = createContext<CartContextType | undefined>(undefined);

function isSameCartItem(a: CartItem, id: number, size?: string) {
  return a.id === id && (a.size || "") === (size || "");
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Restore the saved cart once when the app starts.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          const normalized: CartItem[] = parsed
            .filter((item) => item && typeof item.id === "number")
            .map((item) => ({
              ...item,
              price: Number(item.price) || 0,
              quantity: Number(item.quantity) || 0,
              image: typeof item.image === "string" ? item.image : undefined,
            }))
            .filter((item) => item.quantity > 0);

          setCart(normalized);
        }
      }
    } catch (error) {
      console.error("Failed to restore cart:", error);
    } finally {
      setLoaded(true);
    }
  }, []);

  // Save the cart whenever it changes (only after the first load).
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error("Failed to save cart:", error);
    }
  }, [cart, loaded]);

  const addToCart = (product: CartItem) => {
    const amount = product.quantity > 0 ? product.quantity : 1;

    setCart((currentCart) => {
      const existing = currentCart.find((item) =>
        isSameCartItem(item, product.id, product.size)
      );

      if (existing) {
        return currentCart.map((item) =>
          isSameCartItem(item, product.id, product.size)
            ? {
                ...item,
                quantity: item.quantity + amount,
                image: product.image ?? item.image,
              }
            : item
        );
      }

      return [...currentCart, { ...product, quantity: amount }];
    });
  };

  const removeFromCart = (id: number, size?: string) => {
    setCart((currentCart) =>
      currentCart.filter((item) => !isSameCartItem(item, id, size))
    );
  };

  const increaseQuantity = (id: number, size?: string) => {
    setCart((currentCart) =>
      currentCart.map((item) =>
        isSameCartItem(item, id, size)
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (id: number, size?: string) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          isSameCartItem(item, id, size)
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        setCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}