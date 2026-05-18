import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import Navbar from "@/components/store/Navbar";
import Footer from "@/components/store/Footer";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useStoreSettings } from "@/contexts/StoreSettingsContext";
import { CreditCard, AlertTriangle, Check, X, Loader2, ShieldCheck, Wallet } from "lucide-react";

const CheckoutPage: React.FC = () => {
  const { items, totalPrice, clearCart } = useCart();
  const { getImageUrl } = useStoreSettings();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'online'>('cash');
  const [form, setForm] = useState({ fullName: "", phone: "", address: "", governorate: "", city: "", notes: "" });
  const [cardForm, setCardForm] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCardForm(prev => ({ ...prev, [name]: value }));
  };

  const delivery = 7;

  const createOrderMutation = useMutation({
    mutationFn: (data: any) => api.post("/orders", data),
    onSuccess: (res: any) => {
      const orderId = res.data.id;
      clearCart();
      navigate("/order-confirmation", { state: { orderId, paymentMethod } });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || err.message || "An error occurred";
      setErrorMsg(msg);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setErrorMsg("");

    if (paymentMethod === 'online') {
      if (!cardForm.number || !cardForm.expiry || !cardForm.cvv) {
        setErrorMsg("Veuillez remplir les informations de carte bancaire");
        return;
      }
    }

    const orderPayload = {
      customer_name: form.fullName,
      customer_phone: form.phone,
      governorate: form.governorate,
      city: form.city,
      address: form.address,
      note: form.notes,
      items: items.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity
      }))
    };
    createOrderMutation.mutate(orderPayload);
  };

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <div className="container py-24 text-center">
          <h2>Votre panier est vide</h2>
          <p className="text-muted mt-2">Vous ne pouvez pas passer commande sans articles.</p>
          <Link to="/categories" className="btn btn-primary mt-6">Retour à la boutique</Link>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="checkout-page">
        <div className="container">
          <h1>Finaliser la Commande</h1>
          <div className="checkout-layout">
            <form onSubmit={handleSubmit} className="checkout-form">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                  <span className="font-bold">1</span>
                </div>
                <h2 className="m-0">Livraison</h2>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Nom complet*</label>
                  <input className="form-input" placeholder="Ex: Ahmed Ben Ali" required name="fullName" value={form.fullName} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Téléphone*</label>
                  <input className="form-input" placeholder="Ex: 55 123 456" required name="phone" value={form.phone} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label>Adresse*</label>
                <textarea className="form-input" placeholder="Votre adresse complète..." required name="address" value={form.address} onChange={handleChange} rows={2} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Ville*</label>
                  <input className="form-input" placeholder="Ex: Tunis" required name="city" value={form.city} onChange={handleChange} />
                </div>
              </div>

              <div className="flex items-center gap-3 mt-10 mb-6">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                  <span className="font-bold">2</span>
                </div>
                <h2 className="m-0">Paiement</h2>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div 
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col gap-3 ${paymentMethod === 'cash' ? 'border-primary bg-primary/5' : 'border-gray-100 hover:border-gray-200'}`}
                  onClick={() => setPaymentMethod('cash')}
                >
                  <Wallet size={24} className={paymentMethod === 'cash' ? 'text-primary' : 'text-gray-400'} />
                  <span className="font-bold">Espèces à la livraison</span>
                </div>
                <div 
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col gap-3 ${paymentMethod === 'online' ? 'border-primary bg-primary/5' : 'border-gray-100 hover:border-gray-200'}`}
                  onClick={() => setPaymentMethod('online')}
                >
                  <CreditCard size={24} className={paymentMethod === 'online' ? 'text-primary' : 'text-gray-400'} />
                  <span className="font-bold">Carte Bancaire (Simulé)</span>
                </div>
              </div>

              {paymentMethod === 'online' && (
                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4 animate-in slide-in-from-top-2 duration-300">
                   <div className="form-group">
                      <label>Numéro de Carte</label>
                      <input className="form-input" placeholder="0000 0000 0000 0000" name="number" value={cardForm.number} onChange={handleCardChange} />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="form-group">
                        <label>Expiration</label>
                        <input className="form-input" placeholder="MM/YY" name="expiry" value={cardForm.expiry} onChange={handleCardChange} />
                      </div>
                      <div className="form-group">
                        <label>CVV</label>
                        <input className="form-input" type="password" placeholder="***" name="cvv" value={cardForm.cvv} onChange={handleCardChange} />
                      </div>
                   </div>
                   <div className="flex items-center gap-2 text-[10px] text-green-600 font-bold uppercase">
                      <ShieldCheck size={14} /> Paiement sécurisé (SSL)
                   </div>
                </div>
              )}

              {errorMsg && <div className="bg-red-50 text-red-600 p-4 rounded-lg mt-6 text-sm border border-red-100">{errorMsg}</div>}
              
              <button type="submit" className="btn btn-primary btn-lg w-full mt-8 h-16 text-lg font-bold shadow-xl" disabled={createOrderMutation.isPending}>
                {createOrderMutation.isPending ? "Traitement..." : "Confirmer la Commande"}
              </button>
            </form>

            <div className="checkout-summary">
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm sticky top-24">
                <h3 className="mb-8 font-bold text-xl">Récapitulatif</h3>
                <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2">
                  {items.map(item => {
                    const price = item.product.is_on_promo && item.product.promo_price ? item.product.promo_price : item.product.price;
                    return (
                      <div key={item.product.id} className="flex gap-4 items-center">
                        <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden flex-shrink-0">
                          <img src={item.product.image_url ? getImageUrl(item.product.image_url) : "https://via.placeholder.com/100"} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-sm line-clamp-1">{item.product.name}</div>
                          <div className="text-[12px] font-bold text-primary">{item.quantity} x {parseFloat(String(price)).toLocaleString()} TND</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="space-y-4 pt-6 border-t border-gray-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted font-medium">Sous-total</span>
                    <span className="font-bold">{totalPrice.toLocaleString()} TND</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted font-medium">Livraison</span>
                    <span className="font-bold">7.000 TND</span>
                  </div>
                  <div className="flex justify-between text-2xl font-black mt-4 pt-4 border-t-2 border-gray-100 text-secondary">
                    <span>TOTAL</span>
                    <span className="text-primary">{(totalPrice + 7).toLocaleString()} <small className="text-sm">TND</small></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default CheckoutPage;
