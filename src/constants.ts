import { Service, Barber } from './types';

export const SERVICES: Service[] = [
  {
    id: '1',
    name: 'Corte Clásico',
    description: 'Corte de cabello tradicional con acabado a tijera o máquina.',
    price: 25,
    duration: 30,
    category: 'haircut'
  },
  {
    id: '2',
    name: 'Corte Elite & Lavado',
    description: 'Corte premium con lavado refrescante y peinado con productos de alta gama.',
    price: 35,
    duration: 45,
    category: 'haircut'
  },
  {
    id: '3',
    name: 'Perfilado de Barba',
    description: 'Diseño y recorte de barba con toalla caliente y navaja.',
    price: 20,
    duration: 30,
    category: 'beard'
  },
  {
    id: '4',
    name: 'Combo Imperial',
    description: 'Corte Elite + Perfilado de Barba + Tratamiento Facial.',
    price: 50,
    duration: 75,
    category: 'combo'
  },
  {
    id: '5',
    name: 'Coloración / Camuflaje',
    description: 'Tratamiento de color para cubrir canas o cambio de look.',
    price: 40,
    duration: 60,
    category: 'other'
  }
];

export const BARBERS: Barber[] = [
  {
    id: 'b1',
    name: 'Marco "The Blade"',
    role: 'Master Barber',
    avatar: 'https://images.unsplash.com/photo-1503443207922-dff7d543fd0e?w=400&h=400&fit=crop',
    rating: 4.9,
    specialties: ['Fades', 'Razor Cuts']
  },
  {
    id: 'b2',
    name: 'Elena Rossi',
    role: 'Senior Stylist',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop',
    rating: 4.8,
    specialties: ['Scissor Work', 'Beard Design']
  },
  {
    id: 'b3',
    name: 'Julian V.',
    role: 'Barber Specialist',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    rating: 4.7,
    specialties: ['Modern Styles', 'Combos']
  }
];
