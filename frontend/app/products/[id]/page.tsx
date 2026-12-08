"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCart } from "../../cart-context";
import {
  formatProductSize,
  getDefaultProductSize,
  getProductSizeOptions,
  KIDS_AGE_SIZES,
} from "../../product-sizing";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  categoryId?: number;
  category?: {
    slug?: string;
    name?: string;
  };
};

const CATEGORY_PRODUCT_IMAGES: Record<string, Record<string, string>> = {
  men: {
    "cotton panjabi":
      "https://i.pinimg.com/736x/de/5b/19/de5b19e597b56e291cf3451975738991.jpg",
    "casual shirt":
      "https://i.pinimg.com/736x/1f/e9/3f/1fe93fdde9848a33f9dd5504423803e9.jpg",
    "classic t-shirt":
      "https://i.pinimg.com/736x/18/e3/26/18e3261aa50ce62d7b456dd005834270.jpg",
    "linen half sleeve shirt":
      "https://i.pinimg.com/736x/9e/02/9b/9e029bc98fe4e4b57378245dd91a5acf.jpg",
    "textured festive panjabi":
      "https://i.pinimg.com/1200x/03/70/d6/0370d6f12285f95116552c236a9610e5.jpg",
    "polo collar tee":
      "https://i.pinimg.com/736x/20/65/6e/20656e3a6ed272ddce5f34e7160fee80.jpg",
    "oxford formal shirt":
      "https://i.pinimg.com/1200x/e1/4b/60/e14b60b66e4bfe87e6e3d2bb00226f9e.jpg",
    "oversized street tee":
      "https://i.pinimg.com/736x/0e/87/d0/0e87d0a36d6da5ee48c6c7762c2485ab.jpg",
    "chino everyday trousers":
      "https://i.pinimg.com/736x/83/84/64/838464fff79e30512269268fddc413ae.jpg",
    "minimalist kurta shirt":
      "https://i.pinimg.com/736x/03/ae/8d/03ae8d779023c46c00d8977efd169f77.jpg",
  },
  women: {
    "floral kurti":
      "https://i.pinimg.com/736x/95/58/62/955862578cbdadd5dee6f4103c81f75b.jpg",
    "cotton saree":
      "https://i.pinimg.com/736x/68/3a/d9/683ad94107f43a347ac5506b4300a3b2.jpg",
    "embroidered three piece":
      "https://i.pinimg.com/736x/fb/80/f9/fb80f9ea1c8b8981dbc4f80476538f14.jpg",
    "linen tunic top":
      "https://i.pinimg.com/736x/fc/b1/68/fcb1687d5bbe2c51aa70fdfa64937cbe.jpg",
    "jamdani cotton saree":
      "https://i.pinimg.com/1200x/62/15/9b/62159b9f35d72ea4800c85a05ca90def.jpg",
    "a-line printed kurti":
      "https://i.pinimg.com/736x/18/af/39/18af39e317615b6c027b2d07162ac7f9.jpg",
    "chiffon dupatta set":
      "https://i.pinimg.com/736x/19/8b/0d/198b0dd0e22bc2f0d0571ff7d16f0646.jpg",
    "relaxed palazzo set":
      "https://i.pinimg.com/736x/7e/3f/20/7e3f20006624e59232e93f9e1509c1fd.jpg",
    "pastel straight kurti":
      "https://i.pinimg.com/736x/7e/f0/2d/7ef02dbc731b289fcb51afe8a522d4ab.jpg",
    "festive silk blend saree":
      "https://i.pinimg.com/736x/de/58/56/de58569e7553554266bbd1e6d7e51f34.jpg",
  },
  kids: {
    "kids cotton shirt":
      "https://i.pinimg.com/736x/16/f0/f3/16f0f3f5992d83b57040f8fd6f69525d.jpg",
    "kids denim shirt":
      "https://i.pinimg.com/736x/45/72/28/457228b29480130c6e4863cb555685ea.jpg",
    "cute toddler outfit":
      "https://i.pinimg.com/736x/f3/f0/45/f3f045adbaaead93ebc189ba9dd920a8.jpg",
    "kids t-shirt":
      "https://i.pinimg.com/736x/9f/fc/e4/9ffce425ea756186e7f9947c313023bd.jpg",
    "baby frock":
      "https://i.pinimg.com/736x/96/2f/6e/962f6e37b25a5676d8bc777816ca926b.jpg",
    "kids festive panjabi":
      "https://i.pinimg.com/736x/f4/bc/5a/f4bc5a08aaafabbff83a8d531531fb50.jpg",
    "kids denim shorts set":
      "https://i.pinimg.com/736x/01/dd/79/01dd79ae47a519cbc25e41af5eda9dc4.jpg",
    "kids striped polo":
      "https://i.pinimg.com/736x/99/0a/fb/990afb2bfbedead23cd7c8c142973b32.jpg",
    "kids hooded cardigan":
      "https://i.pinimg.com/736x/b4/19/ae/b419aef886e780182d371123acad0fdf.jpg",
  },
  bracelets: {
    "silver chain bracelet":
      "https://i.pinimg.com/736x/a6/43/56/a643568023795ebe6c19784bd10f7986.jpg",
    "beaded bracelet":
      "https://i.pinimg.com/736x/8b/21/69/8b2169446009ba0865f75c15523bab2a.jpg",
    "minimalist gold cuff":
      "https://i.pinimg.com/736x/96/fe/a7/96fea7b20202c3b38086dd2ad53a3b57.jpg",
    "pearl charm bracelet":
      "https://i.pinimg.com/1200x/6d/ed/89/6ded899d4f9a994ff5ef71c36085901f.jpg",
    "braided leather band":
      "https://i.pinimg.com/736x/d7/39/c4/d739c47df500d726cfd47d4555f035b2.jpg",
    "layered link bracelet":
      "https://i.pinimg.com/736x/34/c5/9a/34c59a29ff2ccc01a6fc769aabc7c9ae.jpg",
    "natural stone wristband":
      "https://i.pinimg.com/736x/fd/5e/e4/fd5ee4c4dba686574d949b791f5428a1.jpg",
    "dainty heart bracelet":
      "https://i.pinimg.com/1200x/b4/ee/c4/b4eec46a141dde2eee323d4d418152eb.jpg",
    "twisted rope bangle":
      "https://i.pinimg.com/736x/06/af/c4/06afc4a29a38a5f04bc4059ebc2f408b.jpg",
    "woven friendship pack":
      "https://i.pinimg.com/1200x/f1/48/80/f14880e8859d398101c662df5642e671.jpg",
  },
  watches: {
    "classic analog watch":
      "https://i.pinimg.com/736x/86/de/22/86de22dd7cd23bcdfc948d84c0b51376.jpg",
    "digital sports watch":
      "https://i.pinimg.com/736x/3a/46/5b/3a465ba623293cdd7ab447f5ca04a7c0.jpg",
    "minimalist mesh watch":
      "https://i.pinimg.com/736x/b0/ac/27/b0ac2722882470b68f7231447c70953b.jpg",
    "chronograph steel watch":
      "https://i.pinimg.com/736x/b9/f4/db/b9f4db3fe25742f45b0a17a6792852e7.jpg",
    "petite leather watch":
      "https://i.pinimg.com/736x/22/75/32/2275326621d91b08cae0b795b4ba7e3d.jpg",
    "olive field watch":
      "https://i.pinimg.com/736x/5a/33/61/5a336176c671af884a9878d2f81c3cf6.jpg",
    "two-tone dress watch":
      "https://i.pinimg.com/736x/7f/73/a3/7f73a39770646bad564dfae2d8451977.jpg",
    "led fitness band watch":
      "https://i.pinimg.com/1200x/26/4d/fc/264dfccd0695a4e2906f9e594b2219fd.jpg",
    "square vintage watch":
      "https://i.pinimg.com/736x/22/75/32/2275326621d91b08cae0b795b4ba7e3d.jpg",
    "everyday quartz watch":
      "https://i.pinimg.com/1200x/d1/25/69/d12569b4728c639716829ea0a7ff12ac.jpg",
  },
  perfume: {
    "ocean breeze perfume":
      "https://i.pinimg.com/1200x/13/f6/12/13f61298d7a35574964cdd3929808888.jpg",
    "royal oud perfume":
      "https://i.pinimg.com/736x/c1/03/50/c1035070e4269edbf9096ff1d4a03317.jpg",
    "amber woods eau de parfum":
      "https://i.pinimg.com/1200x/26/f6/44/26f6447c6d8e894ac3e7538c9ba57a40.jpg",
    "citrus neroli mist":
      "https://i.pinimg.com/736x/eb/65/39/eb653938e6a623200b59b00887ea3757.jpg",
    "velvet rose perfume":
      "https://i.pinimg.com/736x/8c/44/73/8c44730787180d7c1e620b805cd96b34.jpg",
    "midnight cedar cologne":
      "https://i.pinimg.com/736x/f8/1d/42/f81d4256d4b2b5a1c78c994bce50c4ee.jpg",
    "vanilla musk body mist":
      "https://i.pinimg.com/736x/07/89/16/078916d914935bb1fd12e15fc29c0144.jpg",
    "white tea eau fraiche":
      "https://i.pinimg.com/736x/c2/de/25/c2de258fce7c380b823e184d0355b241.jpg",
    "saffron spice extrait":
      "https://i.pinimg.com/736x/d5/f3/bb/d5f3bba7885674469401d8df375d834b.jpg",
    "pocket travel perfume set":
      "https://i.pinimg.com/736x/d4/86/99/d486998293b9c76e08dba265b546e2e3.jpg",
  },
  bags: {
    "canvas backpack":
      "https://i.pinimg.com/736x/b1/29/b9/b129b924a0f81222235788402a7f1d09.jpg",
    "leather handbag":
      "https://i.pinimg.com/736x/5b/bd/95/5bbd9598b289cfc3ffbfcc2ca530e59d.jpg",
    "everyday canvas tote":
      "https://i.pinimg.com/736x/d7/5b/ee/d75bee38b3aef3f697bc634ca4d9639c.jpg",
    "structured top handle bag":
      "https://i.pinimg.com/1200x/19/d9/e0/19d9e023d8aa04378b0a779ac52bad79.jpg",
    "crossbody sling bag":
      "https://i.pinimg.com/1200x/4c/6e/ea/4c6eeae9766f306151fe8e284f54b803.jpg",
    "laptop messenger bag":
      "https://i.pinimg.com/736x/cb/1f/74/cb1f7428400c9189881b51ea3abfd78d.jpg",
    "mini bucket bag":
      "https://i.pinimg.com/1200x/bf/26/b4/bf26b45a3e98d2ea2353f324887b96c4.jpg",
    "weekend duffle bag":
      "https://i.pinimg.com/736x/71/7c/e5/717ce5fc5acee8f5861cf4f9fdf4ab5c.jpg",
    "zipper pouch organizer":
      "https://i.pinimg.com/736x/9e/28/b7/9e28b75d5c2d5e6471bc58f76e6bcda1.jpg",
    "minimalist rolltop pack":
      "https://i.pinimg.com/736x/e0/2d/a8/e02da855656b3c362a52a280b420402f.jpg",
  },
};

const ALL_PRODUCT_IMAGES: Record<string, string> = Object.values(
  CATEGORY_PRODUCT_IMAGES
).reduce((acc, group) => {
  for (const [name, url] of Object.entries(group)) {
    acc[name.toLowerCase().trim()] = url;
  }
  return acc;
}, {} as Record<string, string>);

function getProductImage(name: string, customImageUrl: string | null) {
  const lower = name.toLowerCase().trim().replace(/\s+/g, " ");
  const mapped = ALL_PRODUCT_IMAGES[lower];

  if (mapped && mapped.trim().length > 0) return mapped.trim();
  if (customImageUrl && customImageUrl.trim().length > 0) {
    return customImageUrl.trim();
  }

  return "https://i.pinimg.com/736x/38/8b/a8/388ba8cdd136eb04057fe5c4af9ef1a1.jpg";
}

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart, setBuyNowSelection } = useCart();

  const productId = Number(params?.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [suggestedProducts, setSuggestedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stockError, setStockError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const addGuardRef = useRef(false);

  useEffect(() => {
    async function fetchDetailsAndSuggestions() {
      if (!productId || Number.isNaN(productId)) {
        setError("Invalid product ID.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      setAdded(false);
      setQuantity(1);
      setSelectedSize(null);

      try {
        const res = await fetch("/api/products");
        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }

        const allProducts: Product[] = await res.json();

        const currentProduct =
          allProducts.find((item) => Number(item.id) === productId) || null;

        if (!currentProduct) {
          setError("Product not found.");
          setProduct(null);
          setSuggestedProducts([]);
          return;
        }

        setProduct(currentProduct);

        const others = allProducts.filter(
          (item) => Number(item.id) !== Number(currentProduct.id)
        );
        setSuggestedProducts(others.slice(0, 4));
      } catch (err) {
        console.error(err);
        setError("Unable to load product details.");
      } finally {
        setLoading(false);
      }
    }

    fetchDetailsAndSuggestions();
  }, [productId]);

  const sizeOptions = product ? getProductSizeOptions(product, null) : null;
  const isKids = sizeOptions === KIDS_AGE_SIZES;
  const activeSize = selectedSize || getDefaultProductSize(sizeOptions);
  const formattedSize = formatProductSize(activeSize, sizeOptions);

  const handleAddToCart = () => {
    if (!product || product.stock <= 0 || addGuardRef.current) return;

    addGuardRef.current = true;
    setIsAdding(true);
    const addedToCart = addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
      stock: product.stock,
      image: getProductImage(product.name, product.imageUrl),
      ...(formattedSize ? { size: formattedSize } : {}),
    });

    if (!addedToCart) {
      addGuardRef.current = false;
      setIsAdding(false);
      setStockError(
        `Only ${product.stock} of this product are available. Reduce the quantity in your cart before adding more.`
      );
      return;
    }

    setStockError("");
    setAdded(true);
    setTimeout(() => {
      addGuardRef.current = false;
      setIsAdding(false);
    }, 500);
  };

  const handleBuyNow = () => {
    if (!product || product.stock <= 0) return;

    setBuyNowSelection([
      {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity,
        stock: product.stock,
        image: getProductImage(product.name, product.imageUrl),
        ...(formattedSize ? { size: formattedSize } : {}),
      },
    ]);

    setStockError("");
    router.push("/checkout");
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl p-6">
        <p className="text-gray-600">Loading product details...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-6xl p-6">
        <p className="font-medium text-red-600">
          {error || "Product not found."}
        </p>
        <Link
          href="/products"
          className="mt-4 inline-block text-black underline"
        >
          Back to Products
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl p-4 md:p-8">
      <Link
        href="/products"
        className="mb-6 inline-block text-sm text-gray-600 hover:text-black"
      >
        ← Back to Products
      </Link>

      {/* Main Product Section */}
      <div className="grid gap-8 rounded-2xl border bg-white p-6 shadow-sm md:grid-cols-2">
        <div className="flex h-80 items-center justify-center overflow-hidden rounded-xl bg-gray-100 md:h-96">
          <img
            src={getProductImage(product.name, product.imageUrl)}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <h1 className="text-3xl font-bold text-black">{product.name}</h1>

            <p className="mt-3 text-2xl font-bold text-black">
              ৳{product.price}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              {product.stock > 0
                ? `In Stock (${product.stock} available)`
                : "Out of Stock"}
            </p>

            {product.description && (
              <p className="mt-4 leading-relaxed text-gray-700">
                {product.description}
              </p>
            )}
          </div>

          <div className="mt-6 space-y-4">
            {sizeOptions && (
              <div>
                <p className="mb-2 text-sm font-medium text-gray-700">
                  {isKids ? "Age (Yrs)" : "Size"}: {formattedSize}
                </p>
                <div className="flex flex-wrap gap-2">
                  {sizeOptions.map((size) => {
                    const selected = activeSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSelectedSize(size)}
                        className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                          selected
                            ? "bg-black text-white"
                            : "border border-gray-300 bg-white text-gray-700 hover:border-black"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {stockError && (
              <p
                role="alert"
                className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
              >
                {stockError}
              </p>
            )}

            {product.stock > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-700">
                  Quantity:
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-9 w-9 rounded-lg border text-black hover:bg-gray-100"
                >
                  -
                </button>
                <span className="w-8 text-center font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, q + 1))
                  }
                  className="h-9 w-9 rounded-lg border text-black hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock <= 0 || isAdding}
                className="flex-1 rounded-lg border border-black bg-white py-3 font-semibold text-black hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {product.stock <= 0
                  ? "Out of Stock"
                  : isAdding
                    ? "Adding..."
                  : added
                    ? "Added to Cart ✓"
                    : "Add to Cart"}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                className="flex-1 rounded-lg bg-black py-3 font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* You May Also Like Section */}
      {suggestedProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-bold text-black">
            You May Also Like
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {suggestedProducts.map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.id}`}
                className="group rounded-xl border bg-white p-3 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-3 flex h-48 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                  <img
                    src={getProductImage(item.name, item.imageUrl)}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>

                <h3 className="font-semibold text-black group-hover:underline">
                  {item.name}
                </h3>

                <p className="mt-1 font-bold text-black">৳{item.price}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}