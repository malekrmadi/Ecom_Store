import React, { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "@/components/store/Navbar";
import Footer from "@/components/store/Footer";
import ProductCard from "@/components/store/ProductCard";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Search, SlidersHorizontal, Package, CheckCircle2, ChevronRight, X } from "lucide-react";

const CategoriesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(1000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [viscosityFilter, setViscosityFilter] = useState("all");
  const [motorTypeFilter, setMotorTypeFilter] = useState("all");
  const [volumeFilter, setVolumeFilter] = useState("all");
  const [packagingFilter, setPackagingFilter] = useState("all");

  const { data: products, isLoading: isLoadingProducts } = useQuery({
    queryKey: ["products"],
    queryFn: () => api.get("/products").then(res => res.data),
  });

  const { data: categories, isLoading: isLoadingCategories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get("/categories").then(res => res.data),
  });

  const activeCategoryId = useMemo(() => {
    if (!slug || slug === "all" || !categories) return "all";
    const cat = categories.find((c: any) => c.slug === slug);
    return cat ? cat.id : "all";
  }, [slug, categories]);

  const categoriesMap = useMemo(() => {
    const map: Record<number, string> = {};
    if (categories) {
      categories.forEach((c: any) => {
        map[c.id] = c.name;
      });
    }
    return map;
  }, [categories]);

  const filterOptions = useMemo(() => {
    const options = {
      viscosities: new Set<string>(),
      motorTypes: new Set<string>(),
      volumes: new Set<string>(),
      packagings: new Set<string>()
    };
    
    if (products) {
      products.forEach((p: any) => {
        if (p.viscosity && p.viscosity !== "N/A") options.viscosities.add(p.viscosity);
        if (p.motor_type && p.motor_type !== "N/A") options.motorTypes.add(p.motor_type);
        if (p.volume && p.volume !== "N/A") options.volumes.add(p.volume);
        if (p.packaging && p.packaging !== "N/A") options.packagings.add(p.packaging);
      });
    }
    
    return {
      viscosities: Array.from(options.viscosities),
      motorTypes: Array.from(options.motorTypes),
      volumes: Array.from(options.volumes),
      packagings: Array.from(options.packagings)
    };
  }, [products]);

  const absoluteMaxPrice = useMemo(() => {
    if (!products?.length) return 1000;
    return Math.ceil(Math.max(...products.map((p: any) => parseFloat(p.price || 0))));
  }, [products]);

  useEffect(() => {
    if (absoluteMaxPrice > 0) setMaxPrice(absoluteMaxPrice);
  }, [absoluteMaxPrice]);

  const filtered = useMemo(() => {
    if (!products) return [];
    let result = products.filter((p: any) => p.is_active);
    
    if (activeCategoryId !== "all") {
      result = result.filter((p: any) => p.category_id === activeCategoryId);
    }
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter((p: any) => p.name.toLowerCase().includes(q));
    }

    result = result.filter((p: any) => parseFloat(p.price) <= maxPrice);

    if (inStockOnly) {
      result = result.filter((p: any) => p.stock > 0);
    }

    if (viscosityFilter !== "all") {
      result = result.filter((p: any) => p.viscosity === viscosityFilter);
    }
    if (motorTypeFilter !== "all") {
      result = result.filter((p: any) => p.motor_type === motorTypeFilter);
    }
    if (volumeFilter !== "all") {
      result = result.filter((p: any) => p.volume === volumeFilter);
    }
    if (packagingFilter !== "all") {
      result = result.filter((p: any) => p.packaging === packagingFilter);
    }

    return result;
  }, [products, activeCategoryId, searchQuery, maxPrice, inStockOnly, viscosityFilter, motorTypeFilter, volumeFilter, packagingFilter]);

  const handleTabClick = (newSlug: string) => {
    if (newSlug === "all") {
      navigate('/categories');
    } else {
      navigate(`/categories/${newSlug}`);
    }
  };

  return (
    <>
      <Navbar />
      <div className="categories-page py-12">
        <div className="container">
          <div className="categories-page-header mb-12 text-center">
            <h1 className="text-4xl lg:text-6xl font-black uppercase tracking-tighter">Catalogue</h1>
            <p className="text-muted mt-2 text-lg">Trouvez l'huile idéale pour votre moteur.</p>
          </div>
          
          <div className="categories-tabs flex flex-wrap justify-center gap-3 mb-12 overflow-x-auto pb-4 scrollbar-hide">
            <button 
              className={`px-8 py-3 rounded-xl font-bold transition-all uppercase tracking-widest text-xs ${!slug || slug === "all" ? "bg-primary text-white shadow-xl shadow-primary/20" : "bg-gray-100 hover:bg-gray-200 text-gray-700"}`} 
              onClick={() => handleTabClick("all")}
            >
              Tous
            </button>
            {(categories || []).map((c: any) => (
              <button 
                key={c.id} 
                className={`px-8 py-3 rounded-xl font-bold transition-all uppercase tracking-widest text-xs whitespace-nowrap ${slug === c.slug ? "bg-primary text-white shadow-xl shadow-primary/20" : "bg-gray-100 hover:bg-gray-200 text-gray-700"}`} 
                onClick={() => handleTabClick(c.slug)}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="categories-page-layout grid grid-cols-1 lg:grid-cols-4 gap-12">
            <aside className="filters-sidebar space-y-8 order-2 lg:order-1">
              <div className="filter-section p-8 bg-white rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 mb-8">
                  <SlidersHorizontal size={20} className="text-primary" />
                  <h4 className="m-0 font-black uppercase tracking-widest text-sm">Filtres Experts</h4>
                </div>
                
                <div className="space-y-8">
                  {/* Viscosity Filter */}
                  {filterOptions.viscosities.length > 0 && (
                    <div className="filter-group">
                      <label className="block text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-gray-400">Viscosité</label>
                      <select 
                        className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-transparent focus:bg-white focus:border-primary/20 outline-none transition-all font-bold text-sm"
                        value={viscosityFilter}
                        onChange={(e) => setViscosityFilter(e.target.value)}
                      >
                        <option value="all">Toutes</option>
                        {filterOptions.viscosities.map(v => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                  )}

                  {/* Motor Type Filter */}
                  {filterOptions.motorTypes.length > 0 && (
                    <div className="filter-group">
                      <label className="block text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-gray-400">Type de Moteur</label>
                      <select 
                        className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-transparent focus:bg-white focus:border-primary/20 outline-none transition-all font-bold text-sm"
                        value={motorTypeFilter}
                        onChange={(e) => setMotorTypeFilter(e.target.value)}
                      >
                        <option value="all">Tous types</option>
                        {filterOptions.motorTypes.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  )}

                  {/* Volume Filter */}
                  {filterOptions.volumes.length > 0 && (
                    <div className="filter-group">
                      <label className="block text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-gray-400">Volume</label>
                      <select 
                        className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-transparent focus:bg-white focus:border-primary/20 outline-none transition-all font-bold text-sm"
                        value={volumeFilter}
                        onChange={(e) => setVolumeFilter(e.target.value)}
                      >
                        <option value="all">Tous volumes</option>
                        {filterOptions.volumes.map(v => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                  )}

                  {/* Packaging Filter */}
                  {filterOptions.packagings.length > 0 && (
                    <div className="filter-group">
                      <label className="block text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-gray-400">Conditionnement</label>
                      <select 
                        className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-transparent focus:bg-white focus:border-primary/20 outline-none transition-all font-bold text-sm"
                        value={packagingFilter}
                        onChange={(e) => setPackagingFilter(e.target.value)}
                      >
                        <option value="all">Tous conditionnements</option>
                        {filterOptions.packagings.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                  )}

                  <div className="filter-group">
                    <div className="flex justify-between mb-4">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Prix Max</label>
                      <span className="font-bold text-primary text-sm">{maxPrice.toLocaleString()} TND</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max={absoluteMaxPrice} 
                      step="1"
                      className="w-full accent-primary h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer"
                      value={maxPrice} 
                      onChange={e => setMaxPrice(parseInt(e.target.value))} 
                    />
                  </div>

                  <div className="filter-group pt-4">
                     <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative">
                          <input 
                            type="checkbox" 
                            className="sr-only" 
                            checked={inStockOnly} 
                            onChange={e => setInStockOnly(e.target.checked)} 
                          />
                          <div className={`w-10 h-5 rounded-full transition-colors ${inStockOnly ? 'bg-primary' : 'bg-gray-200'}`}></div>
                          <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${inStockOnly ? 'translate-x-5' : 'translate-x-0'}`}></div>
                        </div>
                        <span className="font-bold text-xs uppercase tracking-widest text-gray-600 group-hover:text-primary transition-colors">En Stock</span>
                     </label>
                  </div>
                </div>
                
                <button 
                  className="w-full mt-10 py-4 text-primary font-black uppercase tracking-widest text-[10px] bg-primary/5 rounded-2xl hover:bg-primary/10 transition-all flex items-center justify-center gap-2 border border-primary/10"
                  onClick={() => {
                    setSearchQuery("");
                    setMaxPrice(absoluteMaxPrice);
                    setInStockOnly(false);
                    setViscosityFilter("all");
                    setMotorTypeFilter("all");
                    setVolumeFilter("all");
                    setPackagingFilter("all");
                  }}
                >
                  <X size={12} /> Réinitialiser
                </button>
              </div>
            </aside>

            <div className="lg:col-span-3 order-1 lg:order-2">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2 text-muted font-medium">
                   <Package size={18} />
                   <span>{filtered.length} produits trouvés</span>
                </div>
              </div>
              
              {isLoadingProducts || isLoadingCategories ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                   {[1,2,3,4,5,6].map(i => <div key={i} className="aspect-[4/5] bg-gray-100 rounded-2xl animate-pulse"></div>)}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filtered.map((p: any) => <ProductCard key={p.id} product={p} categoryName={categoriesMap[p.category_id]} />)}
                  </div>
                  {filtered.length === 0 && (
                    <div className="py-24 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-sm mb-4">
                         <Search size={32} className="text-muted" />
                      </div>
                      <h3 className="text-xl font-bold mb-2">Aucun produit trouvé</h3>
                      <p className="text-muted">Essayez d'ajuster vos filtres ou vos termes de recherche.</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default CategoriesPage;
