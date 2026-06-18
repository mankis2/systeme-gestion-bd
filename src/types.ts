export type OrderStatus = 
  | 'PENDING' 
  | 'ARRIVED' 
  | 'PICKUP_REQUESTED' 
  | 'DELIVERY_REQUESTED' 
  | 'COMPLETED';

export interface DeliveryDetails {
  address: string;
  neighborhood: string;
  landmarks: string;
}

export interface Order {
  id: string; // Numéro de suivi du colis
  clientId: string; // Numéro Unique du client
  customerName: string;
  phone: string;
  description: string; // Description du colis
  status: OrderStatus;
  deliveryDetails?: DeliveryDetails;
  pickupCode?: string;
  createdAt?: string;
  completedAt?: string;
  completionMethod?: 'PICKUP' | 'DELIVERY';
}
