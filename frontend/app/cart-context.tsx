"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  stock?: number;
  size?: string;
  image?: string;
};

type CartContextType = {
  cart: CartItem[];
  buyNowSelection: CartItem[] | null;
  addToCart: (product: CartItem) => boolean;
  removeFromCart: (id: number, size?: string) => void;
  increaseQuantity: (id: number, size?: string, stockLimit?: number) => boolean;
  decreaseQuantity: (id: number, size?: string) => void;
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  setBuyNowSelection: (items: CartItem[] | null) => void;
};

const CART_STORAGE_KEY = "rns_cart";

const CartContext = createContext<CartContextType | undefined>(undefined);

function isSameCartItem(a: CartItem, id: number, size?: string) {
  return a.id === id && (a.size || "") === (size || "");
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCartState] = useState<CartItem[]>([]);
  const [buyNowSelection, setBuyNowSelection] = useState<CartItem[] | null>(
    null
  );
  const [loaded, setLoaded] = useState(false);
  const cartRef = useRef<CartItem[]>([]);
  const setCart = useCallback<React.Dispatch<React.SetStateAction<CartItem[]>>>(
    (nextCart) => {
      const next =
        typeof nextCart === "function" ? nextCart(cartRef.current) : nextCart;
      cartRef.current = next;
      setCartState(next);
    },
    []
  );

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
              stock:
                Number.isInteger(item.stock) && item.stock >= 0
                  ? item.stock
                  : undefined,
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
    const amount =
      Number.isSafeInteger(product.quantity) && product.quantity > 0
        ? product.quantity
        : 1;
    const stockLimit =
      Number.isSafeInteger(product.stock) && Number(product.stock) >= 0
        ? Number(product.stock)
        : undefined;
    const currentCart = cartRef.current;
    const currentQuantity = currentCart
      .filter((item) => item.id === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);

    if (stockLimit !== undefined && currentQuantity + amount > stockLimit) {
      return false;
    }

    setCart((current) => {
      const existing = current.find((item) =>
        isSameCartItem(item, product.id, product.size)
      );

      if (existing) {
        return current.map((item) =>
          isSameCartItem(item, product.id, product.size)
            ? {
                ...item,
                quantity: item.quantity + amount,
                stock: stockLimit ?? item.stock,
                image: product.image ?? item.image,
              }
            : item
        );
      }

      return [...current, { ...product, quantity: amount, stock: stockLimit }];
    });
    return true;
  };

  const removeFromCart = (id: number, size?: string) => {
    setCart((currentCart) =>
      currentCart.filter((item) => !isSameCartItem(item, id, size))
    );
  };

  const increaseQuantity = (
    id: number,
    size?: string,
    stockLimit?: number
  ) => {
    const current = cartRef.current;
    const target = current.find((item) => isSameCartItem(item, id, size));
    const currentQuantity = current
      .filter((item) => item.id === id)
      .reduce((sum, item) => sum + item.quantity, 0);
    const availableStock =
      stockLimit ??
      current.find((item) => item.id === id && item.stock !== undefined)
        ?.stock;

    if (
      !target ||
      (availableStock !== undefined && currentQuantity >= availableStock)
    ) {
      return false;
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        isSameCartItem(item, id, size)
          ? {
              ...item,
              quantity: item.quantity + 1,
              stock: stockLimit ?? item.stock,
            }
          : item
      )
    );
    return true;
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
        buyNowSelection,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        setCart,
        setBuyNowSelection,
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