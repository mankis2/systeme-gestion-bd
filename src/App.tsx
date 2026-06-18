/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { initialOrders } from './mockData';
import { Order } from './types';
import { Login } from './components/Login';
import { ClientDashboard } from './components/ClientDashboard';
import { AdminDashboard } from './components/AdminDashboard';

type ViewMode = 'LOGIN' | 'CLIENT' | 'ADMIN';

export default function App() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [currentView, setCurrentView] = useState<ViewMode>('LOGIN');
  const [activeClientId, setActiveClientId] = useState<string | null>(null);

  // Handlers
  const handleLoginClient = (clientId: string) => {
    const exists = orders.some(o => o.clientId === clientId);
    if (!exists) {
      return false;
    }
    setActiveClientId(clientId);
    setCurrentView('CLIENT');
    return true;
  };

  const handleLoginAdmin = () => {
    setCurrentView('ADMIN');
  };

  const handleLogout = () => {
    setActiveClientId(null);
    setCurrentView('LOGIN');
  };

  const updateOrder = (updatedOrder: Order) => {
    setOrders(orders.map(o => {
      if (o.id === updatedOrder.id) {
        return updatedOrder;
      }
      if (o.clientId === updatedOrder.clientId) {
        return {
          ...o,
          customerName: updatedOrder.customerName,
          phone: updatedOrder.phone
        };
      }
      return o;
    }));
  };

  const addOrder = (newOrder: Order) => {
    setOrders([...orders, newOrder]);
  };

  const addBulkOrders = (newOrders: Order[]) => {
    setOrders([...orders, ...newOrders]);
  };

  return (
    <>
      {currentView === 'LOGIN' && (
        <Login 
          onLoginClient={handleLoginClient} 
          onLoginAdmin={handleLoginAdmin} 
        />
      )}
      
      {currentView === 'CLIENT' && activeClientId && (
        <ClientDashboard 
          orders={orders}
          clientId={activeClientId}
          onUpdateOrder={updateOrder} 
          onLogout={handleLogout} 
        />
      )}

      {currentView === 'ADMIN' && (
        <AdminDashboard 
          orders={orders} 
          onUpdateOrder={updateOrder} 
          onAddOrder={addOrder}
          onAddBulkOrders={addBulkOrders}
          onLogout={handleLogout} 
        />
      )}
    </>
  );
}
