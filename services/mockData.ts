
import { Client, Insurance } from '../types';

export const INITIAL_CLIENTS: Client[] = [
  {
    id: '1',
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean.dupont@email.com',
    phone: '0612345678',
    address: '123 Rue de Paris',
    branch: 'Direction Générale',
    createdAt: '2023-10-01',
  },
  {
    id: '2',
    firstName: 'Marie',
    lastName: 'Curie',
    email: 'marie.curie@email.com',
    phone: '0687654321',
    address: '45 Ave de Lyon',
    branch: 'Succursale A',
    createdAt: '2023-11-15',
  },
  {
    id: '3',
    firstName: 'Paul',
    lastName: 'Lefebvre',
    email: 'paul.lefebvre@email.com',
    phone: '0711223344',
    address: '8 Impasse du Sud',
    branch: 'Succursale B',
    createdAt: '2024-01-20',
  }
];

export const INITIAL_INSURANCES: Insurance[] = [
  {
    id: 'i1',
    clientId: '1',
    type: 'Auto',
    premium: 1200,
    startDate: '2023-10-01',
    endDate: '2024-10-01',
    status: 'Active',
    branch: 'Direction Générale',
  },
  {
    id: 'i2',
    clientId: '2',
    type: 'Habitation',
    premium: 450,
    startDate: '2023-11-15',
    endDate: '2024-11-15',
    status: 'Active',
    branch: 'Succursale A',
  }
];
