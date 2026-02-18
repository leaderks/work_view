
import React from 'react';
import { Plus } from 'lucide-react';
import { Insurance, Client, InsuranceType, InsuranceStatus, Branch } from '../types';

interface InsuranceManagementProps {
  insurances: Insurance[];
  clients: Client[];
  onAdd: (insurance: Omit<Insurance, 'id'>) => void;
  onDelete: (id: string) => void;
}

const InsuranceManagement: React.FC<InsuranceManagementProps> = ({ insurances, clients, onAdd, onDelete }) => {
  const [showModal, setShowModal] = React.useState(false);
  const [formData, setFormData] = React.useState({
    clientId: '',
    type: 'Auto' as InsuranceType,
    premium: 0,
    startDate: '',
    endDate: '',
    status: 'Active' as InsuranceStatus,
    branch: 'Direction Générale' as Branch
  });

  const getClientName = (id: string) => {
    const client = clients.find(c => c.id === id);
    return client ? `${client.firstName} ${client.lastName}` : 'Client Inconnu';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
    setShowModal(false);
    setFormData({
      clientId: '',
      type: 'Auto' as InsuranceType,
      premium: 0,
      startDate: '',
      endDate: '',
      status: 'Active' as InsuranceStatus,
      branch: 'Direction Générale' as Branch
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Gestion des Assurances</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-slate-800 text-white px-4 py-2 flex items-center gap-2 hover:bg-slate-700"
        >
          <Plus className="w-5 h-5" />
          Nouveau Contrat
        </button>
      </div>

      <div className="bg-white border border-slate-200">
        <div className="divide-y divide-slate-200">
          {insurances.length === 0 ? (
            <div className="p-6 text-center text-slate-500">Aucune police d'assurance</div>
          ) : (
            insurances.map((policy) => (
              <div key={policy.id} className="p-4 hover:bg-slate-50 flex justify-between items-start">
                <div>
                  <p className="font-medium">{policy.type}</p>
                  <p className="text-sm text-slate-600">{getClientName(policy.clientId)}</p>
                  <p className="text-sm text-slate-500 mt-1">{policy.branch}</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="font-medium">{policy.premium} €</p>
                  <p className="text-sm text-slate-600">{policy.status}</p>
                  <button 
                    onClick={() => onDelete(policy.id)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-xl font-bold">Nouveau Contrat</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-500 text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Client</label>
                <select required value={formData.clientId} onChange={e => setFormData({...formData, clientId: e.target.value})} className="w-full border border-slate-200 p-2">
                  <option value="">Choisir un client</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as InsuranceType})} className="w-full border border-slate-200 p-2">
                    <option>Auto</option>
                    <option>Vie</option>
                    <option>Habitation</option>
                    <option>Santé</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Prime (€)</label>
                  <input required type="number" value={formData.premium} onChange={e => setFormData({...formData, premium: Number(e.target.value)})} className="w-full border border-slate-200 p-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Début</label>
                  <input required type="date" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} className="w-full border border-slate-200 p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Fin</label>
                  <input required type="date" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} className="w-full border border-slate-200 p-2" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Succursale</label>
                <select value={formData.branch} onChange={e => setFormData({...formData, branch: e.target.value as Branch})} className="w-full border border-slate-200 p-2">
                  <option>Direction Générale</option>
                  <option>Succursale A</option>
                  <option>Succursale B</option>
                </select>
              </div>
              <div className="pt-4 flex justify-end gap-2 border-t border-slate-200">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-slate-800 text-white">Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InsuranceManagement;
