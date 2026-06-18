import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Order, DeliveryDetails } from '../types';
import { Package, Truck, Store, MapPin, CheckCircle2, Navigation, Clock, LogOut, ArrowRight, ChevronDown } from 'lucide-react';

interface ClientDashboardProps {
  orders: Order[];
  clientId: string;
  onUpdateOrder: (order: Order) => void;
  onLogout: () => void;
}

export function ClientDashboard({ orders, clientId, onUpdateOrder, onLogout }: ClientDashboardProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [showDeliveryForm, setShowDeliveryForm] = useState(false);
  const [deliveryData, setDeliveryData] = useState<DeliveryDetails>({
    address: '',
    neighborhood: '',
    landmarks: ''
  });

  const clientOrders = orders.filter(o => o.clientId === clientId);
  const activeOrders = clientOrders.filter(o => o.status !== 'COMPLETED');
  const historyOrders = clientOrders.filter(o => o.status === 'COMPLETED');
  const customerName = clientOrders.length > 0 ? clientOrders[0].customerName : 'Client';

  const [showHistory, setShowHistory] = useState(false);

  const handlePickup = (order: Order) => {
    const randomCode = 'RET-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    onUpdateOrder({
      ...order,
      status: 'PICKUP_REQUESTED',
      pickupCode: randomCode
    });
    setSelectedOrderId(null);
  };

  const handleDeliverySubmit = (e: React.FormEvent, order: Order) => {
    e.preventDefault();
    onUpdateOrder({
      ...order,
      status: 'DELIVERY_REQUESTED',
      deliveryDetails: deliveryData
    });
    setShowDeliveryForm(false);
    setSelectedOrderId(null);
  };

  const getStatusDisplay = (status: Order['status']) => {
    switch (status) {
      case 'PENDING': return { text: "En cours d'acheminement", color: "text-amber-600", bg: "bg-amber-100", icon: <Clock className="w-5 h-5"/> };
      case 'ARRIVED': return { text: "Arrivé au dépôt - Action requise", color: "text-blue-600", bg: "bg-blue-100", icon: <CheckCircle2 className="w-5 h-5"/> };
      case 'PICKUP_REQUESTED': return { text: "Retrait au guichet programmé", color: "text-purple-600", bg: "bg-purple-100", icon: <Store className="w-5 h-5"/> };
      case 'DELIVERY_REQUESTED': return { text: "Livraison en cours d'organisation", color: "text-indigo-600", bg: "bg-indigo-100", icon: <Navigation className="w-5 h-5"/> };
      case 'COMPLETED': return { text: "Terminé", color: "text-green-600", bg: "bg-green-100", icon: <CheckCircle2 className="w-5 h-5"/> };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900 leading-tight">Espace Client</h2>
              <p className="text-xs text-slate-500">Bonjour, {customerName} ({clientId})</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="p-2 text-slate-400 hover:bg-slate-50 rounded-full transition-colors flex items-center gap-2 text-sm font-medium"
          >
            <span className="hidden sm:inline">Déconnexion</span>
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8 space-y-6">
        <h3 className="text-lg font-medium text-slate-900">Vos Colis en Cours</h3>

        {activeOrders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm">
            <Package className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Vous n'avez aucun colis en cours de traitement.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {activeOrders.map(order => {
              const status = getStatusDisplay(order.status);
              const isSelectedForAction = selectedOrderId === order.id;

              return (
                <motion.div 
                  layout
                  key={order.id}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100"
                >
                  <div className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-mono font-medium text-slate-900">{order.id}</h4>
                          <span className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 ${status.bg} ${status.color}`}>
                            {status.icon} {status.text}
                          </span>
                        </div>
                        <p className="text-slate-600">{order.description}</p>
                      </div>
                      
                      {order.status === 'ARRIVED' && !isSelectedForAction && (
                        <button 
                          onClick={() => {
                            setSelectedOrderId(order.id);
                            setShowDeliveryForm(false);
                          }}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition-colors shrink-0"
                        >
                          Choisir le mode de récupération
                        </button>
                      )}
                    </div>

                    {/* Active States Post-Choice */}
                    {order.status === 'PICKUP_REQUESTED' && (
                       <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 mt-4 flex items-center justify-between">
                         <div>
                            <p className="text-indigo-900 font-medium text-sm">Code de Retrait Guichet :</p>
                            <p className="text-2xl font-mono font-bold text-indigo-700 tracking-wider mt-1">{order.pickupCode}</p>
                         </div>
                         <Store className="w-8 h-8 text-indigo-200" />
                       </div>
                    )}

                    {order.status === 'DELIVERY_REQUESTED' && order.deliveryDetails && (
                       <div className="bg-slate-50 rounded-2xl p-4 mt-4 border border-slate-100 flex gap-4">
                         <div className="bg-white p-2 rounded-xl text-slate-400 shrink-0 h-fit border border-slate-100">
                           <Truck className="w-5 h-5" />
                         </div>
                         <div className="text-sm text-slate-600 space-y-1">
                           <p className="font-medium text-slate-900">Livraison prévue à :</p>
                           <p>{order.deliveryDetails.address}, {order.deliveryDetails.neighborhood}</p>
                           {order.deliveryDetails.landmarks && <p className="italic text-slate-500">Repères : {order.deliveryDetails.landmarks}</p>}
                         </div>
                       </div>
                    )}

                    {/* Action Panel for ARRIVED order */}
                    <AnimatePresence>
                      {isSelectedForAction && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-6 border-t border-slate-100 pt-6"
                        >
                          {!showDeliveryForm ? (
                            <div className="grid md:grid-cols-2 gap-4">
                              <button 
                                onClick={() => handlePickup(order)}
                                className="group relative bg-slate-50 rounded-2xl p-4 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all text-left"
                              >
                                <div className="flex items-center gap-4">
                                  <div className="bg-white w-12 h-12 rounded-xl flex items-center justify-center text-slate-500 shadow-sm group-hover:text-indigo-600 transition-colors shrink-0">
                                    <Store className="w-6 h-6" />
                                  </div>
                                  <div>
                                    <h5 className="font-medium text-slate-900">Retrait sur place</h5>
                                    <p className="text-slate-500 text-xs mt-1">Générer un code de retrait pour le guichet.</p>
                                  </div>
                                </div>
                              </button>

                              <button 
                                onClick={() => setShowDeliveryForm(true)}
                                className="group relative bg-slate-50 rounded-2xl p-4 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all text-left"
                              >
                                <div className="flex items-center gap-4">
                                  <div className="bg-white w-12 h-12 rounded-xl flex items-center justify-center text-slate-500 shadow-sm group-hover:text-indigo-600 transition-colors shrink-0">
                                    <Truck className="w-6 h-6" />
                                  </div>
                                  <div>
                                    <h5 className="font-medium text-slate-900">Livraison à domicile</h5>
                                    <p className="text-slate-500 text-xs mt-1">Renseignez votre adresse pour la livraison.</p>
                                  </div>
                                </div>
                              </button>
                            </div>
                          ) : (
                            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                              <div className="flex items-center gap-3 mb-4">
                                <button 
                                  onClick={() => setShowDeliveryForm(false)}
                                  className="p-1 -ml-1 rounded-md hover:bg-slate-200 text-slate-500"
                                >
                                  <ArrowRight className="w-4 h-4 rotate-180" />
                                </button>
                                <h5 className="font-medium text-slate-900">Détails de livraison pour {order.id}</h5>
                              </div>
                              <form onSubmit={(e) => handleDeliverySubmit(e, order)} className="space-y-4">
                                <div>
                                  <label className="block text-xs font-medium text-slate-700 mb-1">Adresse complète</label>
                                  <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input required type="text" 
                                      className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                      value={deliveryData.address}
                                      onChange={e => setDeliveryData({...deliveryData, address: e.target.value})}
                                    />
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-slate-700 mb-1">Quartier / Commune</label>
                                  <div className="relative">
                                    <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input required type="text"
                                      className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                      value={deliveryData.neighborhood}
                                      onChange={e => setDeliveryData({...deliveryData, neighborhood: e.target.value})}
                                    />
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-slate-700 mb-1">Points de repère (Optionnel)</label>
                                  <textarea rows={2}
                                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none"
                                    value={deliveryData.landmarks}
                                    onChange={e => setDeliveryData({...deliveryData, landmarks: e.target.value})}
                                  />
                                </div>
                                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg text-sm transition-colors mt-2">
                                  Confirmer la livraison
                                </button>
                              </form>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* History Section */}
        {historyOrders.length > 0 && (
          <div className="mt-12 pt-8 border-t border-slate-200">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center justify-between w-full p-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl transition-colors"
            >
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-slate-400" />
                <span className="font-medium text-slate-700">Historique des commandes terminées ({historyOrders.length})</span>
              </div>
              <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${showHistory ? 'rotate-180' : ''}`} />
            </button>
            
            <AnimatePresence>
              {showHistory && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 grid gap-4 opacity-80 hover:opacity-100 transition-opacity">
                    {historyOrders.map(order => (
                      <div key={order.id} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-mono text-sm font-medium text-slate-900">{order.id}</h4>
                          </div>
                          <p className="text-sm text-slate-600">{order.description}</p>
                        </div>
                        <span className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-600 flex items-center gap-1.5 shrink-0 w-fit">
                          <CheckCircle2 className="w-4 h-4" /> Réglé / Terminé
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
