import { Order } from './types';

const now = new Date();
const yesterday = new Date(now.getTime() - 86400000);
const twoDaysAgo = new Date(now.getTime() - 2 * 86400000);

export const initialOrders: Order[] = [
  { 
    id: 'PKG-1001', 
    clientId: 'ALICEDUPONT-2603-0001-A1B2',
    customerName: 'Alice Dupont', 
    phone: '06 12 34 56 78', 
    description: 'Ordinateur Portable',
    status: 'PENDING',
    createdAt: twoDaysAgo.toISOString()
  },
  { 
    id: 'PKG-1000', 
    clientId: 'ALICEDUPONT-2603-0001-A1B2',
    customerName: 'Alice Dupont', 
    phone: '06 12 34 56 78', 
    description: 'Clavier Sans Fil',
    status: 'COMPLETED',
    createdAt: twoDaysAgo.toISOString(),
    completedAt: yesterday.toISOString(),
    completionMethod: 'DELIVERY'
  },
  { 
    id: 'PKG-1002', 
    clientId: 'MARCLEMOINE-2603-0002-X9Y8',
    customerName: 'Marc Lemoine', 
    phone: '06 98 76 54 32', 
    description: 'Livres et Papeterie',
    status: 'ARRIVED',
    createdAt: yesterday.toISOString()
  },
  { 
    id: 'PKG-1003', 
    clientId: 'SOPHIEMARTI-2603-0003-7B1A',
    customerName: 'Sophie Martin', 
    phone: '07 11 22 33 44', 
    description: 'Vêtements Hiver',
    status: 'PICKUP_REQUESTED', 
    pickupCode: 'RET-8X9P',
    createdAt: yesterday.toISOString()
  },
  { 
    id: 'PKG-1004', 
    clientId: 'CLI-004',
    customerName: 'Luc Bernard', 
    phone: '06 55 44 33 22', 
    description: 'Matériel de sport',
    status: 'DELIVERY_REQUESTED', 
    deliveryDetails: { 
      address: '15 Rue des Lilas', 
      neighborhood: 'Centre-ville', 
      landmarks: 'Portail bleu, au fond de la cour' 
    },
    createdAt: yesterday.toISOString()
  },
  { 
    id: 'PKG-1005', 
    clientId: 'CLI-001',
    customerName: 'Alice Dupont', 
    phone: '06 12 34 56 78', 
    description: 'Accessoires Bureau',
    status: 'COMPLETED',
    createdAt: yesterday.toISOString(),
    completedAt: now.toISOString(),
    completionMethod: 'PICKUP'
  },
  { 
    id: 'PKG-1006', 
    clientId: 'MICHE-2603-0004-A1B2',
    customerName: 'Miche', 
    phone: '0992370501', 
    description: 'Nouveau Colis',
    status: 'PENDING',
    createdAt: now.toISOString()
  },
  { 
    id: 'PKG-1007', 
    clientId: 'GHERCHOM-2603-0005-A1B2',
    customerName: 'Gherchom', 
    phone: '0779695', 
    description: 'Nouveau Colis',
    status: 'PENDING',
    createdAt: now.toISOString()
  },
  { 
    id: 'PKG-1008', 
    clientId: 'JEANLUC-2603-0006-A1B2',
    customerName: 'Jean Luc', 
    phone: '596593', 
    description: 'Nouveau Colis',
    status: 'PENDING',
    createdAt: now.toISOString()
  },
  { 
    id: 'PKG-1009', 
    clientId: 'MATHEIUR-2603-0007-A1B2',
    customerName: 'Matheiur', 
    phone: '5445', 
    description: 'Nouveau Colis',
    status: 'PENDING',
    createdAt: now.toISOString()
  },
];
