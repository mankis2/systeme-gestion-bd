import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Order, OrderStatus } from '../types';
import { PackageSearch, LogOut, Check, Navigation, Store, Clock, Plus, X, CheckCircle2, Upload, Search, FileSpreadsheet, Edit, Warehouse, ClipboardList, Calendar, Truck, ArrowRight, TrendingUp, Download } from 'lucide-react';
import * as XLSX from 'xlsx';

// Client ID Generator based on rules
const generateUniqueId = (name: string, allOrders: Order[]) => {
  const cleanName = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .substring(0, 15) || "CLIENT";
  
  const now = new Date();
  const yy = String(now.getFullYear()).substring(2);
  const jj = String(now.getDate()).padStart(2, '0');
  const datePart = `${yy}${jj}`;
  
  const allClientIds = Array.from(new Set(allOrders.map(o => o.clientId)));
  const todayClientIds = allClientIds.filter(id => {
     const parts = id.split('-');
     return parts.length === 4 && parts[1] === datePart;
  });
  
  const countPart = String(todayClientIds.length + 1).padStart(4, '0');
  
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let securityPart = "";
  for (let i = 0; i < 4; i++) {
     securityPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return `${cleanName}-${datePart}-${countPart}-${securityPart}`;
};

interface AdminDashboardProps {
  orders: Order[];
  onUpdateOrder: (order: Order) => void;
  onAddOrder: (order: Order) => void;
  onAddBulkOrders: (orders: Order[]) => void;
  onLogout: () => void;
}

type TabType = 'ALL' | 'PENDING' | 'PICKUP' | 'DELIVERY';

export function AdminDashboard({ orders, onUpdateOrder, onAddOrder, onAddBulkOrders, onLogout }: AdminDashboardProps) {
  const [mainView, setMainView] = useState<'WORKFLOW' | 'INVENTORY'>('WORKFLOW');
  const [stockTab, setStockTab] = useState<'IN_DEPOT' | 'EN_ROUTE' | 'OUTBOUND'>('IN_DEPOT');
  const [outboundFilter, setOutboundFilter] = useState<'TODAY' | 'YESTERDAY' | 'ALL'>('TODAY');

  const [activeTab, setActiveTab] = useState<TabType>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  
  const [isNewClient, setIsNewClient] = useState(true);
  const [generatedClientId, setGeneratedClientId] = useState<string | null>(null);
  
  const [clientSearch, setClientSearch] = useState('');
  
  const [orderSearch, setOrderSearch] = useState('');

  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  const isToday = (dateString?: string) => {
    if (!dateString) return false;
    const d = new Date(dateString);
    const today = new Date();
    return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
  };

  const isYesterday = (dateString?: string) => {
    if (!dateString) return false;
    const d = new Date(dateString);
    const yest = new Date();
    yest.setDate(yest.getDate() - 1);
    return d.getDate() === yest.getDate() && d.getMonth() === yest.getMonth() && d.getFullYear() === yest.getFullYear();
  };

  const formatDateTime = (isoString?: string) => {
    if (!isoString) return 'Date inconnue';
    const date = new Date(isoString);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  
  const uniqueClients = Array.from(new Map(orders.map(o => [o.clientId, { clientId: o.clientId, customerName: o.customerName, phone: o.phone }])).values());
  const filteredClients = uniqueClients.filter(c => 
    c.clientId.toLowerCase().includes(clientSearch.toLowerCase()) || 
    c.customerName.toLowerCase().includes(clientSearch.toLowerCase())
  );

  // New Order Form State
  const [newOrder, setNewOrder] = useState<Partial<Order>>({
    clientId: '',
    customerName: '',
    phone: '',
    description: '',
  });

  const [articles, setArticles] = useState<string[]>(['']);

  const addArticleField = () => {
    setArticles([...articles, '']);
  };

  const updateArticle = (index: number, value: string) => {
    const newArticles = [...articles];
    newArticles[index] = value;
    setArticles(newArticles);
  };
  
  const removeArticle = (index: number) => {
    const newArticles = articles.filter((_, i) => i !== index);
    if (newArticles.length === 0) newArticles.push('');
    setArticles(newArticles);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json<any>(ws);

        const newOrders: Order[] = [];
        data.forEach(row => {
          const name = row['Nom'] || row['Nom du client'] || 'Client Ancien';
          const phone = row['Téléphone'] || row['Telephone'] || 'Non renseigné';
          const description = row['Articles'] || row['Marchandises'] || row['Description'] || 'Ancien colis';

          const existingOrdersForGen = [...orders, ...newOrders];
          const clientId = generateUniqueId(name, existingOrdersForGen);
          const pkgId = 'PKG-' + Math.floor(1000 + Math.random() * 9000) + newOrders.length;

          newOrders.push({
            id: pkgId,
            clientId,
            customerName: name,
            phone: String(phone),
            description: String(description),
            status: 'PENDING',
            createdAt: new Date().toISOString()
          });
        });

        if (newOrders.length > 0) {
          onAddBulkOrders(newOrders);
          setShowImportModal(false);
          alert(`${newOrders.length} clients importés avec succès !`);
        } else {
          alert('Le fichier semble vide ou ne correspond pas au format attendu.');
        }
      } catch (err) {
        console.error(err);
        alert('Erreur lors de la lecture du fichier Excel.');
      }
    };
    reader.readAsBinaryString(file);
  };

  const filteredOrders = orders.filter(order => {
    let matchesTab = true;
    switch (activeTab) {
      case 'PENDING': matchesTab = order.status === 'PENDING'; break;
      case 'PICKUP': matchesTab = order.status === 'PICKUP_REQUESTED'; break;
      case 'DELIVERY': matchesTab = order.status === 'DELIVERY_REQUESTED'; break;
      default: matchesTab = true; break;
    }

    let matchesSearch = true;
    if (orderSearch.trim()) {
      const term = orderSearch.toLowerCase();
      matchesSearch = 
        order.clientId.toLowerCase().includes(term) ||
        order.customerName.toLowerCase().includes(term) ||
        order.id.toLowerCase().includes(term) ||
        order.description.toLowerCase().includes(term);
    }

    return matchesTab && matchesSearch;
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'PENDING': return <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs rounded-full font-medium flex items-center gap-1 w-fit"><Clock className="w-3 h-3"/> En attente</span>;
      case 'ARRIVED': return <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium w-fit">Au Dépôt</span>;
      case 'PICKUP_REQUESTED': return <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs rounded-full font-medium flex items-center gap-1 w-fit"><Store className="w-3 h-3"/> Retrait Guichet</span>;
      case 'DELIVERY_REQUESTED': return <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs rounded-full font-medium flex items-center gap-1 w-fit"><Navigation className="w-3 h-3"/> À Livrer</span>;
      case 'COMPLETED': return <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium flex items-center gap-1 w-fit"><Check className="w-3 h-3"/> Terminé</span>;
    }
  };

  const handleMarkArrived = (order: Order) => {
    onUpdateOrder({ ...order, status: 'ARRIVED' });
  };

  const handleMarkCompleted = (order: Order) => {
    onUpdateOrder({ 
      ...order, 
      status: 'COMPLETED',
      completedAt: new Date().toISOString(),
      completionMethod: order.status === 'DELIVERY_REQUESTED' ? 'DELIVERY' : 'PICKUP'
    });
  };

  // INVENTORY COMPUTATIONS
  const enRouteOrders = orders.filter(o => o.status === 'PENDING');
  const inDepotOrders = orders.filter(o => ['ARRIVED', 'PICKUP_REQUESTED', 'DELIVERY_REQUESTED'].includes(o.status));
  const completedOrders = orders.filter(o => o.status === 'COMPLETED');
  
  const completedToday = completedOrders.filter(o => isToday(o.completedAt));
  const completedYesterday = completedOrders.filter(o => isYesterday(o.completedAt));

  let displayedStockOrders: Order[] = [];
  if (stockTab === 'IN_DEPOT') displayedStockOrders = inDepotOrders;
  else if (stockTab === 'EN_ROUTE') displayedStockOrders = enRouteOrders;
  else if (stockTab === 'OUTBOUND') {
    if (outboundFilter === 'TODAY') displayedStockOrders = completedToday;
    else if (outboundFilter === 'YESTERDAY') displayedStockOrders = completedYesterday;
    else displayedStockOrders = completedOrders;
  }

  const exportToExcel = () => {
    const data = displayedStockOrders.map(order => ({
      'N° Colis': order.id,
      'N° Unique Client': order.clientId,
      'Nom Client': order.customerName,
      'Téléphone': order.phone,
      'Description': order.description,
      'Statut': order.status,
      'Sorti le': order.completedAt ? new Date(order.completedAt).toLocaleString('fr-FR') : '',
      'Mode de sortie': order.completionMethod === 'DELIVERY' ? 'Livraison' : (order.completionMethod === 'PICKUP' ? 'Guichet' : '')
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Historique");
    XLSX.writeFile(wb, `Historique_Sorties_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalDescription = articles.filter(a => a.trim() !== '').join(' • ');
    if (!finalDescription) return;

    let finalClientId = '';
    let finalName = '';
    let finalPhone = '';

    if (isNewClient) {
      if (!newOrder.customerName) return;
      finalClientId = generateUniqueId(newOrder.customerName, orders);
      finalName = newOrder.customerName;
      finalPhone = newOrder.phone || 'Non renseigné';
    } else {
      if (!newOrder.clientId) return;
      finalClientId = newOrder.clientId.toUpperCase().trim();
      const existingOrder = orders.find(o => o.clientId === finalClientId);
      finalName = existingOrder ? existingOrder.customerName : 'Inconnu';
      finalPhone = existingOrder ? existingOrder.phone : 'Non renseigné';
    }

    const generatedPkgId = 'PKG-' + Math.floor(1000 + Math.random() * 9000);
    
    onAddOrder({
      id: generatedPkgId,
      clientId: finalClientId,
      customerName: finalName,
      phone: finalPhone,
      description: finalDescription,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    });

    if (isNewClient) {
      setGeneratedClientId(finalClientId);
    } else {
      closeModal();
    }
  };

  const closeModal = () => {
    setShowAddModal(false);
    setNewOrder({ clientId: '', customerName: '', phone: '', description: '' });
    setArticles(['']);
    setIsNewClient(true);
    setGeneratedClientId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Admin Header */}
      <header className="bg-slate-900 text-white sticky top-0 z-10 shadow-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-xl">
              <PackageSearch className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <h2 className="font-semibold leading-tight">Vue Gestionnaire</h2>
              <p className="text-xs text-slate-400">Gestion des flux et aiguillage</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowImportModal(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
            >
              <Upload className="w-4 h-4" /> <span className="hidden sm:inline">Importer Excel</span>
            </button>
            <div className="w-px h-6 bg-slate-700"></div>
            <button 
              onClick={() => setShowAddModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Ajouter Colis</span>
            </button>
            <div className="w-px h-6 bg-slate-700"></div>
            <button 
              onClick={onLogout}
              className="p-2 text-slate-400 hover:text-white transition-colors flex items-center gap-2 text-sm"
            >
              <span className="hidden sm:inline">Quitter</span> <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Main View Selector */}
        <div className="flex gap-6 mb-8 border-b border-slate-200">
           <button 
              onClick={() => setMainView('WORKFLOW')} 
              className={`pb-3 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${mainView === 'WORKFLOW' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
            >
              <ClipboardList className="w-5 h-5"/> Flux Opérationnel
            </button>
           <button 
              onClick={() => setMainView('INVENTORY')} 
              className={`pb-3 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${mainView === 'INVENTORY' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
            >
              <Warehouse className="w-5 h-5"/> État des Stocks & Historique
            </button>
        </div>

        {mainView === 'WORKFLOW' ? (
          <>
            {/* Search Bar */}
            <div className="mb-6 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher par nom, n° client, n° colis ou description..."
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm text-sm"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
              />
            </div>

            {/* Navigation Tabs */}
            <div className="flex space-x-1 bg-slate-200/50 p-1 rounded-2xl mb-8 overflow-x-auto custom-scrollbar">
              {(['ALL', 'PENDING', 'PICKUP', 'DELIVERY'] as TabType[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-3 px-6 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                    activeTab === tab 
                      ? 'bg-white text-slate-900 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                  }`}
                >
                  {tab === 'ALL' && 'Toutes les commandes'}
                  {tab === 'PENDING' && 'En Acheminement'}
                  {tab === 'PICKUP' && 'Flux Guichet (Retraits)'}
                  {tab === 'DELIVERY' && 'Flux Livreurs (Livraisons)'}
                </button>
              ))}
            </div>

            {/* Orders List */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence>
                {filteredOrders.map(order => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={order.id} 
                    className="bg-white rounded-3xl p-6 border border-slate-100 flex flex-col shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-mono font-medium text-slate-900">{order.id}</h4>
                        <p className="text-sm font-medium text-indigo-600 mb-1">{order.clientId}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {getStatusBadge(order.status)}
                        <button 
                          onClick={() => setEditingOrder(order)} 
                          className="text-slate-400 hover:text-indigo-600 transition-colors p-1"
                          title="Modifier les informations"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Order Specific Details */}
                    <div className="flex-1 mt-2 mb-6 bg-slate-50 rounded-2xl p-4 border border-slate-100">
                      <p className="text-sm font-medium text-slate-900 mb-2 pb-2 border-b border-slate-200">{order.description}</p>
                      <p className="text-xs text-slate-600"><span className="text-slate-400">Nom:</span> {order.customerName}</p>
                      <p className="text-xs text-slate-600 mt-1"><span className="text-slate-400">Contact:</span> {order.phone}</p>
                      
                      {order.status === 'PICKUP_REQUESTED' && order.pickupCode && (
                        <div className="mt-3 bg-white p-3 rounded-xl border border-slate-200">
                          <span className="text-xs text-slate-500 uppercase tracking-wider block mb-1">Code client attendu :</span>
                          <span className="font-mono text-lg font-bold text-slate-900">{order.pickupCode}</span>
                        </div>
                      )}

                      {order.status === 'DELIVERY_REQUESTED' && order.deliveryDetails && (
                        <div className="mt-3 space-y-1">
                           <span className="block border-t border-slate-200 pt-3 font-medium text-slate-900 text-xs">Destination :</span>
                           <p className="text-sm text-slate-700">{order.deliveryDetails.address}</p>
                           <p className="text-xs uppercase text-slate-500 font-medium">{order.deliveryDetails.neighborhood}</p>
                           {order.deliveryDetails.landmarks && (
                             <p className="text-xs italic mt-1 text-slate-400">"{order.deliveryDetails.landmarks}"</p>
                           )}
                        </div>
                      )}
                    </div>

                    {/* Admin Actions */}
                    <div className="flex gap-2">
                      {order.status === 'PENDING' && (
                        <button 
                          onClick={() => handleMarkArrived(order)}
                          className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-medium transition-colors"
                        >
                          Marquer "Arrivé au dépôt"
                        </button>
                      )}
                      
                      {(order.status === 'PICKUP_REQUESTED' || order.status === 'DELIVERY_REQUESTED') && (
                        <button 
                          onClick={() => handleMarkCompleted(order)}
                          className="w-full py-2.5 bg-green-50 hover:bg-green-100 text-green-700 rounded-xl text-sm font-medium transition-colors border border-green-200"
                        >
                          Marquer comme Résolu/Remis
                        </button>
                      )}

                      {(order.status === 'ARRIVED' || order.status === 'COMPLETED') && (
                         <div className="w-full py-2.5 bg-slate-50 text-slate-400 rounded-xl text-sm text-center font-medium border border-slate-100 cursor-not-allowed">
                           Aucune action requise
                         </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {filteredOrders.length === 0 && (
              <div className="text-center py-20 text-slate-400">
                <PackageSearch className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Aucune commande ne correspond à ce filtre.</p>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-8">
            {/* Inventory Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4 shadow-sm">
                <div className="bg-amber-100 p-3 rounded-2xl text-amber-600"><Truck className="w-6 h-6"/></div>
                <div>
                  <p className="text-slate-500 text-sm font-medium">En route vers dépôt</p>
                  <p className="text-2xl font-bold text-slate-900">{enRouteOrders.length}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4 shadow-sm">
                <div className="bg-blue-100 p-3 rounded-2xl text-blue-600"><Warehouse className="w-6 h-6"/></div>
                <div>
                  <p className="text-slate-500 text-sm font-medium">En stock au dépôt</p>
                  <p className="text-2xl font-bold text-slate-900">{inDepotOrders.length}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4 shadow-sm">
                <div className="bg-emerald-100 p-3 rounded-2xl text-emerald-600"><CheckCircle2 className="w-6 h-6"/></div>
                <div>
                  <p className="text-slate-500 text-sm font-medium">Sortis Aujourd'hui</p>
                  <p className="text-2xl font-bold text-slate-900">{completedToday.length}</p>
                </div>
              </div>
            </div>

            {/* Inventory Tabs */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
              <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
                <button onClick={() => setStockTab('IN_DEPOT')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${stockTab === 'IN_DEPOT' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>En Stock ({inDepotOrders.length})</button>
                <button onClick={() => setStockTab('EN_ROUTE')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${stockTab === 'EN_ROUTE' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>En Route ({enRouteOrders.length})</button>
                <button onClick={() => setStockTab('OUTBOUND')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${stockTab === 'OUTBOUND' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>Sorties & Historique</button>
              </div>

              {stockTab === 'OUTBOUND' && (
                <div className="flex items-center gap-4">
                  <div className="bg-white border border-slate-200 rounded-lg flex overflow-hidden">
                    <button onClick={() => setOutboundFilter('TODAY')} className={`px-3 py-1.5 text-xs font-medium ${outboundFilter === 'TODAY' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}>Aujourd'hui</button>
                    <div className="w-px bg-slate-200"></div>
                    <button onClick={() => setOutboundFilter('YESTERDAY')} className={`px-3 py-1.5 text-xs font-medium ${outboundFilter === 'YESTERDAY' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}>Hier</button>
                    <div className="w-px bg-slate-200"></div>
                    <button onClick={() => setOutboundFilter('ALL')} className={`px-3 py-1.5 text-xs font-medium ${outboundFilter === 'ALL' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}>Tous</button>
                  </div>
                  <button onClick={exportToExcel} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors">
                    <Download className="w-4 h-4" /> Exporter
                  </button>
                </div>
              )}
            </div>

            {/* Inventory List */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase text-[10px] font-semibold tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Colis & Client</th>
                      <th className="px-6 py-4">Description</th>
                      <th className="px-6 py-4">Statut Actuel</th>
                      <th className="px-6 py-4">Informations Temporelles</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayedStockOrders.map(order => (
                      <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <p className="font-mono font-medium text-slate-900">{order.id}</p>
                          <p className="text-xs text-indigo-600 mt-0.5">{order.customerName}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-slate-700">{order.description}</p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(order.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs">
                          {stockTab === 'OUTBOUND' && order.status === 'COMPLETED' ? (
                            <div className="flex flex-col gap-1">
                              <span className="text-green-600 font-medium flex items-center gap-1">
                                <ArrowRight className="w-3 h-3"/> Sorti le {formatDateTime(order.completedAt)}
                              </span>
                              <span className="text-slate-400 font-medium">Par : {order.completionMethod === 'DELIVERY' ? 'Livreur' : 'Retrait Guichet'}</span>
                            </div>
                          ) : (
                            order.createdAt ? <span className="text-slate-500">Ajouté le {formatDateTime(order.createdAt)}</span> : <span className="text-slate-400 italic">Date inconnue</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {displayedStockOrders.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                          <Warehouse className="w-10 h-10 mx-auto mb-3 opacity-20" />
                          <p>Aucun stock trouvé pour ce filtre.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Add Order Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-md shadow-xl overflow-hidden"
            >
              <div className="bg-slate-50 px-6 py-4 flex justify-between items-center border-b border-slate-100">
                <h3 className="font-semibold text-slate-900">Enregistrer un Colis</h3>
                <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5"/>
                </button>
              </div>
              
              {generatedClientId ? (
                <div className="p-8 text-center bg-white">
                  <div className="w-16 h-16 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">Inscription Réussie</h3>
                  <p className="text-sm text-slate-500 mb-6">Remettez ce Numéro Unique définitif au client. Il lui servira pour tous ses futurs achats.</p>
                  
                  <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 mb-8 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)]">
                    <p className="font-mono text-xl md:text-2xl font-bold tracking-tight text-indigo-700 break-all select-all">
                      {generatedClientId}
                    </p>
                  </div>
                  
                  <button 
                    onClick={closeModal}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3.5 rounded-xl transition-colors"
                  >
                    Fermer
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAddSubmit} className="p-6">
                  
                  <div className="flex gap-4 mb-6 border-b border-slate-100 pb-px">
                    <button 
                      type="button"
                      onClick={() => setIsNewClient(true)}
                      className={`pb-3 px-2 text-sm font-medium transition-colors border-b-2 ${isNewClient ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
                    >
                      Nouveau Client
                    </button>
                    <button 
                      type="button"
                      onClick={() => setIsNewClient(false)}
                      className={`pb-3 px-2 text-sm font-medium transition-colors border-b-2 ${!isNewClient ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
                    >
                      Client Existant
                    </button>
                  </div>

                  <div className="space-y-4">
                    {isNewClient ? (
                      <>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">Nom du client (requis)*</label>
                          <input required placeholder="Ex: Jean Dupont"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newOrder.customerName} onChange={e => setNewOrder({...newOrder, customerName: e.target.value})}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">Téléphone</label>
                          <input placeholder="Optionnel"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newOrder.phone} onChange={e => setNewOrder({...newOrder, phone: e.target.value})}
                          />
                        </div>
                      </>
                    ) : (
                       <div className="relative">
                         <label className="block text-xs font-medium text-slate-700 mb-1">Recherche Client (Nom ou Numéro)*</label>
                         
                         {!newOrder.clientId ? (
                           <>
                             <div className="relative">
                               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                               <input 
                                 placeholder="Rechercher un client..."
                                 className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                 value={clientSearch} 
                                 onChange={e => setClientSearch(e.target.value)}
                               />
                             </div>
                             
                             {clientSearch && filteredClients.length > 0 && (
                               <div className="mt-2 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto absolute w-full z-10 custom-scrollbar">
                                 {filteredClients.map(c => (
                                   <button 
                                     key={c.clientId}
                                     type="button"
                                     onClick={() => {
                                       setNewOrder({...newOrder, clientId: c.clientId});
                                       setClientSearch('');
                                     }}
                                     className="w-full text-left px-4 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-b-0"
                                   >
                                     <p className="text-sm font-medium text-slate-900">{c.customerName}</p>
                                     <p className="text-xs text-slate-500 font-mono">{c.clientId}</p>
                                   </button>
                                 ))}
                               </div>
                             )}
                           </>
                         ) : (
                           <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between">
                             <div>
                               <p className="text-xs text-indigo-500 font-medium mb-0.5">Client Sélectionné :</p>
                               <p className="text-sm font-mono text-indigo-900 font-bold">{newOrder.clientId}</p>
                             </div>
                             <button type="button" onClick={() => setNewOrder({...newOrder, clientId: ''})} className="text-indigo-400 hover:text-indigo-600 bg-white p-1 rounded-md shadow-sm">
                               <X className="w-4 h-4" />
                             </button>
                           </div>
                         )}
                       </div>
                    )}
                    
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-2">Marchandises (Articles)*</label>
                      <div className="space-y-2">
                        {articles.map((article, index) => (
                          <div key={index} className="flex gap-2">
                            <input 
                              required={index === 0}
                              placeholder={index === 0 ? "Ex: Ordinateur Portable" : "Ex: Souris sans fil"}
                              className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                              value={article} 
                              onChange={e => updateArticle(index, e.target.value)}
                            />
                            {articles.length > 1 && (
                              <button 
                                type="button" 
                                onClick={() => removeArticle(index)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent shrink-0"
                              >
                                <X className="w-5 h-5"/>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      <button 
                        type="button" 
                        onClick={addArticleField}
                        className="mt-3 text-xs font-medium text-indigo-600 flex items-center gap-1 hover:text-indigo-700"
                      >
                        <Plus className="w-4 h-4" /> Ajouter un autre article
                      </button>
                    </div>
                  </div>
                  
                  <button type="submit" className="w-full mt-8 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition-colors">
                    {isNewClient ? "Générer Numéro et Acheminer" : "Ajouter au dossier et Acheminer"}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Edit Order Modal */}
      <AnimatePresence>
        {editingOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-md shadow-xl overflow-hidden"
            >
              <div className="bg-slate-50 px-6 py-4 flex justify-between items-center border-b border-slate-100">
                <h3 className="font-semibold text-slate-900">Modifier Informations</h3>
                <button onClick={() => setEditingOrder(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5"/>
                </button>
              </div>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateOrder(editingOrder);
                  setEditingOrder(null);
                }} 
                className="p-6 space-y-4"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Nom du client</label>
                  <input required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={editingOrder.customerName} 
                    onChange={e => setEditingOrder({...editingOrder, customerName: e.target.value})}
                  />
                  <p className="text-[10px] text-slate-500 mt-1">La modification s'appliquera à tous les colis de ce client.</p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Téléphone</label>
                  <input
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={editingOrder.phone} 
                    onChange={e => setEditingOrder({...editingOrder, phone: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Description (Colis {editingOrder.id})</label>
                  <input required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={editingOrder.description} 
                    onChange={e => setEditingOrder({...editingOrder, description: e.target.value})}
                  />
                </div>
                
                <button type="submit" className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition-colors">
                  Enregistrer les modifications
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Import Modal */}
      <AnimatePresence>
        {showImportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-md shadow-xl overflow-hidden"
            >
              <div className="bg-slate-50 px-6 py-4 flex justify-between items-center border-b border-slate-100">
                <h3 className="font-semibold text-slate-900">Importer des Anciens Clients</h3>
                <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5"/>
                </button>
              </div>
              <div className="p-6">
                <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl mb-6 flex gap-3 text-sm text-blue-800">
                  <FileSpreadsheet className="w-5 h-5 shrink-0" />
                   <div>
                     <p className="font-medium mb-1">Format Excel attendu :</p>
                     <ul className="list-disc list-inside text-blue-700/80 space-y-0.5 text-xs">
                       <li>Nom (ou Nom du client)</li>
                       <li>Téléphone (ou Telephone)</li>
                       <li>Articles (ou Marchandises)</li>
                     </ul>
                   </div>
                </div>
                
                <p className="text-sm text-slate-500 mb-6">
                  Le système génerera automatiquement un Numéro Unique pour chaque client de votre fichier Excel 
                  et créera un colis en attente pour lui.
                </p>

                <div className="relative border-2 border-dashed border-emerald-200 hover:border-emerald-400 bg-emerald-50 rounded-2xl p-8 text-center transition-colors">
                  <input 
                    type="file" 
                    accept=".xlsx, .xls, .csv"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload className="w-8 h-8 text-emerald-500 mx-auto mb-3" />
                  <p className="font-medium text-emerald-800">Cliquez pour importer votre fichier</p>
                  <p className="text-xs text-emerald-600 mt-1">.xlsx, .xls ou .csv</p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
