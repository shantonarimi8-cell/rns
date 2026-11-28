"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCart } from "../../../cart-context";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  categoryId: number;
};

export default function ProductDetails() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();

  const productId = params.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDescription, setShowDescription] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        setError("");
        setQuantity(1);

        const response = await fetch(`/api/products/${productId}`);

        if (!response.ok) {
          throw new Error("Product not found");
        }

        const data: Product = await response.json();

        setProduct(data);

        const relatedResponse = await fetch("/api/products");

        if (relatedResponse.ok) {
          const allProducts: Product[] = await relatedResponse.json();
          const others = allProducts.filter((item) => item.id !== data.id);

          // Same category first, then other products to fill up to 3.
          const sameCategory = others.filter(
            (item) => item.categoryId === data.categoryId
          );
          const rest = others.filter(
            (item) => item.categoryId !== data.categoryId
          );

          setRelatedProducts([...sameCategory, ...rest].slice(0, 3));
        }

        // Check whether this product is already in the user's wishlist.
        const wishlistResponse = await fetch("/api/wishlist");

        if (wishlistResponse.ok) {
          const wishlist: { id: number }[] = await wishlistResponse.json();
          setIsWishlisted(wishlist.some((item) => item.id === data.id));
        } else {
          setIsWishlisted(false);
        }
      } catch (error) {
        console.error(error);
        setError("Unable to load this product.");
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [productId]);

  const increaseQuantity = () => {
    if (!product) return;

    if (quantity < product.stock) {
      setQuantity((current) => current + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity((current) => current - 1);
    }
  };

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;

    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
    });

    setAddedToCart(true);

    setTimeout(() => {
      setAddedToCart(false);
    }, 2000);
  };

  const handleBuyNow = () => {
    if (!product || product.stock <= 0) return;

    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
    });

    router.push("/checkout");
  };

  const handleWishlist = async () => {
    if (!product) return;

    try {
      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setIsWishlisted(data.wishlisted);
      }
    } catch (error) {
      console.error("Failed to update wishlist:", error);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen p-6 md:p-10">
        <div className="max-w-7xl mx-auto">
          <p className="text-gray-600">Loading product...</p>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen p-6 md:p-10">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-black">Product not found</h1>

          <p className="text-gray-600 mt-3">
            The product you are looking for does not exist.
          </p>

          <Link
            href="/products"
            className="inline-block mt-6 bg-black text-white px-6 py-3 rounded-lg"
          >
            Back to Products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Product Details */}
      <section className="max-w-7xl mx-auto px-5 py-8 md:px-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* Product Image */}
          <div>
            <div className="relative aspect-square bg-gray-100 rounded-2xl overflow-hidden">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-gray-400 text-lg">Product Image</span>
                </div>
              )}

              <button
                onClick={handleWishlist}
                className="absolute top-4 right-4 w-11 h-11 bg-white rounded-full shadow-md flex items-center justify-center text-2xl text-black"
                aria-label="Add to wishlist"
              >
                {isWishlisted ? "♥" : "♡"}
              </button>
            </div>
          </div>

          {/* Product Information */}
          <div className="flex flex-col">
            <p className="text-sm text-gray-500 uppercase tracking-wide">
              RNS Collection
            </p>

            <h1 className="text-3xl md:text-4xl font-bold text-black mt-3">
              {product.name}
            </h1>

            <p className="text-2xl md:text-3xl font-bold text-black mt-5">
              ৳{product.price}
            </p>

            {product.stock > 0 ? (
              <p className="text-green-600 font-medium mt-3">In Stock</p>
            ) : (
              <p className="text-red-600 font-medium mt-3">Out of Stock</p>
            )}

            {/* Quantity */}
            <div className="mt-8">
              <p className="font-semibold mb-3 text-black">Quantity</p>

              <div className="flex items-center w-fit border rounded-lg overflow-hidden">
                <button
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1}
                  className="w-11 h-11 text-xl text-black disabled:text-gray-300"
                >
                  −
                </button>

                <span className="w-12 text-center font-semibold text-black">
                  {quantity}
                </span>

                <button
                  onClick={increaseQuantity}
                  disabled={quantity >= product.stock || product.stock <= 0}
                  className="w-11 h-11 text-xl text-black disabled:text-gray-300"
                >
                  +
                </button>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mt-8">
              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex-1 bg-black text-white py-3.5 rounded-lg font-semibold hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {addedToCart ? "Added to Cart ✓" : "Add to Cart"}
              </button>

              <button
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                className="flex-1 bg-black text-white py-3.5 rounded-lg font-semibold hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
            </div>

            {/* Wishlist */}
            <button
              onClick={handleWishlist}
              className="mt-4 w-full border border-gray-300 py-3 rounded-lg font-medium text-black"
            >
              {isWishlisted ? "♥ Added to Wishlist" : "♡ Add to Wishlist"}
            </button>

            {/* Description Accordion */}
            <div className="border-t border-b mt-10">
              <button
                onClick={() => setShowDescription((current) => !current)}
                className="w-full flex justify-between items-center py-5 text-left text-black"
              >
                <span className="font-semibold">
                  Product description (click to read)
                </span>

                <span className="text-xl">{showDescription ? "⌃" : "》"}</span>
              </button>

              {showDescription && (
                <div className="pb-5 text-gray-600 leading-7">
                  {product.description || "No product description available."}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* You May Also Like */}
      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 py-10 md:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-black">
            You may also like
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {relatedProducts.map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.id}`}
                className="border rounded-xl overflow-hidden hover:shadow-md transition"
              >
                <div className="h-64 bg-gray-100 flex items-center justify-center">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-gray-400">Product Image</span>
                  )}
                </div>

                <div className="p-5">
                  <h3 className="font-semibold text-lg text-black">
                    {item.name}
                  </h3>

                  <p className="font-bold mt-2 text-black">৳{item.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Why Buy From RNS */}
      <section className="bg-gray-50 border-t mt-8">
        <div className="max-w-7xl mx-auto px-5 py-12 md:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-black">
            Why buy from RNS?
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-5 md:gap-8 mt-8">
            <div className="bg-white border rounded-xl p-5 text-center">
              <div className="text-2xl mb-3 text-black">✓</div>
              <h3 className="font-semibold text-black">
                100% Authentic products
              </h3>
            </div>

            <div className="bg-white border rounded-xl p-5 text-center">
              <div className="text-2xl mb-3 text-black">★</div>
              <h3 className="font-semibold text-black">Trusted By Customers</h3>
            </div>

            <div className="bg-white border rounded-xl p-5 text-center">
              <div className="text-2xl mb-3 text-black">✓</div>
              <h3 className="font-semibold text-black">Original Products</h3>
            </div>

            <div className="bg-white border rounded-xl p-5 text-center">
              <div className="text-2xl mb-3 text-black">▶</div>
              <h3 className="font-semibold text-black">Live products Videos</h3>
            </div>

            <div className="bg-white border rounded-xl p-5 text-center">
              <div className="text-2xl mb-3 text-black">☎</div>
              <h3 className="font-semibold text-black">Customer Support</h3>
            </div>

            <div className="bg-white border rounded-xl p-5 text-center">
              <div className="text-2xl mb-3 text-black">৳</div>
              <h3 className="font-semibold text-black">Cash On Delivery</h3>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}