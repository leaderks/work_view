
export type Branch = 'Direction Générale' | 'Succursale A' | 'Succursale B';

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  branch: Branch;
  createdAt: string;
}

export type InsuranceType = 'Auto' | 'Vie' | 'Habitation' | 'Santé';
export type InsuranceStatus = 'Active' | 'Expirée' | 'Résiliée';

export interface Insurance {
  id: string;
  clientId: string;
  type: InsuranceType;
  premium: number;
  startDate: string;
  endDate: string;
  status: InsuranceStatus;
  branch: Branch;
}
