export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
  category: 'haircut' | 'beard' | 'combo' | 'other';
}

export interface Barber {
  id: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  specialties: string[];
}

export interface Appointment {
  id: string;
  serviceId: string;
  barberId: string;
  date: string; // ISO string
  time: string; // HH:mm
  customerName: string;
  customerEmail: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}
