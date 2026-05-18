import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import Navbar from "@/components/store/Navbar";
import Footer from "@/components/store/Footer";
import { useQuery } from "@tanstack/react-query";
import { api, getPlaceholderImage } from "@/lib/api";
import { ProductService, Product } from "@/lib/services";
import { useStoreSettings } from "@/contexts/StoreSettingsContext";
import { Check, X, AlertTriangle, ShoppingCart, ArrowLeft, Loader2, Gauge, Container, Droplets } from "lucide-react";

const ProductPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCart();
  const { getImageUrl } = useStoreSettings();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Fetch single product
  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["product", id],
    queryFn: () => ProductService.getById(id!),
    enabled: !!id,
  });

  const handleAddToCart = () => {
    if (!product) return;
    // We pass a dummy variant object for compatibility with existing CartContext if not refactored yet
    // Or we update addItem to accept product and optional variant
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (isLoading) return <><Navbar /><div className="container py-24 text-center"><Loader2 className="animate-spin mx-auto mb-4" /> Chargement...</div><Footer /></>;
  if (!product) return <><Navbar /><div className="container py-24 text-center"><h1>Produit non trouvé</h1><Link to="/categories" className="btn btn-primary mt-4">Retour au catalogue</Link></div><Footer /></>;

  const currentPrice = product.is_on_promo && product.promo_price ? product.promo_price : product.price;
  const hasPromo = product.is_on_promo && product.promo_price;
  const stock = product.stock;

  const stockStatus = stock === 0
    ? { text: "Rupture de stock", cls: "text-red-700 bg-red-50 border-red-200", icon: X }
    : stock <= 5
    ? { text: `${stock} restants seulement !`, cls: "text-orange-700 bg-orange-50 border-orange-200 animate-pulse", icon: AlertTriangle }
    : { text: "En stock", cls: "text-green-700 bg-green-50 border-green-200", icon: Check };

  return (
    <>
      <Navbar />
      <div className="product-page py-12">
        <div className="container">
          <Link to="/categories" className="flex items-center gap-2 text-muted hover:text-primary mb-8 transition-colors">
            <ArrowLeft size={16} /> Retour au catalogue
          </Link>
          
          <div className="product-page-layout grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div className="product-gallery">
              <div className="aspect-square bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm relative group">
                <img 
                  src={product.image_url ? getImageUrl(product.image_url) : getPlaceholderImage(String(product.id))} 
                  alt={product.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                />
                {product.is_on_promo && (
                  <span className="absolute top-6 left-6 bg-primary text-white font-bold px-4 py-2 rounded-full shadow-lg z-10 animate-bounce">
                    PROMO
                  </span>
                )}
              </div>
            </div>

            <div className="product-details flex flex-col">
              <div className="mb-6">
                <h1 className="text-4xl lg:text-5xl font-bold mb-4">{product.name}</h1>
                <div className="flex items-baseline gap-4 mb-6">
                   <span className="text-3xl font-bold text-primary">{parseFloat(currentPrice.toString()).toLocaleString()} TND</span>
                   {hasPromo && <span className="text-xl text-muted line-through">{parseFloat(product.price.toString()).toLocaleString()} TND</span>}
                </div>
                <p className="text-muted leading-relaxed text-lg mb-8">{product.description}</p>
                
                {/* Oil Specifications Grid */}
                {(product.viscosity || product.motor_type || product.volume || product.packaging) && (
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    {product.viscosity && (
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-3">
                        <Gauge className="text-primary" size={20} />
                        <div>
                          <p className="text-[10px] uppercase font-bold text-gray-400">Viscosité</p>
                          <p className="font-bold">{product.viscosity}</p>
                        </div>
                      </div>
                    )}
                    {product.motor_type && (
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-3">
                        <Droplets className="text-primary" size={20} />
                        <div>
                          <p className="text-[10px] uppercase font-bold text-gray-400">Moteur</p>
                          <p className="font-bold">{product.motor_type}</p>
                        </div>
                      </div>
                    )}
                    {product.volume && (
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-3">
                        <Container className="text-primary" size={20} />
                        <div>
                          <p className="text-[10px] uppercase font-bold text-gray-400">Volume</p>
                          <p className="font-bold">{product.volume}</p>
                        </div>
                      </div>
                    )}
                    {product.packaging && (
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-3">
                        <Check className="text-primary" size={20} />
                        <div>
                          <p className="text-[10px] uppercase font-bold text-gray-400">Format</p>
                          <p className="font-bold">{product.packaging}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className={`inline-flex items-center gap-3 px-5 py-3 rounded-2xl border font-bold w-fit mb-10 shadow-sm ${stockStatus.cls}`}>
                <stockStatus.icon size={20} />
                <span className="text-lg">{stockStatus.text}</span>
              </div>

              {stock > 0 && (
                <div className="action-section flex flex-col sm:flex-row gap-4">
                  <div className="quantity-selector flex items-center bg-gray-100 rounded-2xl p-1 h-14 w-full sm:w-auto">
                    <button 
                      className="w-12 h-12 flex items-center justify-center hover:bg-white rounded-xl transition-all font-bold text-xl"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >
                      −
                    </button>
                    <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                    <button 
                      className="w-12 h-12 flex items-center justify-center hover:bg-white rounded-xl transition-all font-bold text-xl"
                      onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                    >
                      +
                    </button>
                  </div>
                  <button 
                    className={`btn btn-primary btn-lg flex-1 h-14 flex items-center justify-center gap-3 transition-all ${added ? "bg-green-600 border-green-600" : ""}`} 
                    onClick={handleAddToCart}
                  >
                    {added ? <Check size={20} /> : <ShoppingCart size={20} />}
                    {added ? "Ajouté !" : "Commander maintenant"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ProductPage;
