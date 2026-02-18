
import React from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { Client, Branch } from '../types';

interface ClientManagementProps {
  clients: Client[];
  onAdd: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  onDelete: (id: string) => void;
  onEdit: (client: Client) => void;
}

const ClientManagement: React.FC<ClientManagementProps> = ({ clients, onAdd, onDelete, onEdit }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [showModal, setShowModal] = React.useState(false);
  const [formData, setFormData] = React.useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    branch: 'Direction Générale' as Branch
  });

  const filteredClients = clients.filter(c => 
    `${c.firstName} ${c.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
    setShowModal(false);
    setFormData({
        firstName: '', lastName: '', email: '', phone: '', address: '', branch: 'Direction Générale'
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Gestion des Clients</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-slate-800 text-white px-4 py-2 flex items-center gap-2 hover:bg-slate-700"
        >
          <Plus className="w-5 h-5" />
          Nouveau Client
        </button>
      </div>

      <div className="bg-white border border-slate-200">
        <div className="p-4 border-b border-slate-200 flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-0 focus:ring-0 outline-none"
            />
          </div>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 font-medium">
            <tr>
              <th className="px-6 py-3">Nom</th>
              <th className="px-6 py-3">Email</th>
              <th className="px-6 py-3">Téléphone</th>
              <th className="px-6 py-3">Succursale</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredClients.map((client) => (
              <tr key={client.id} className="hover:bg-slate-50">
                <td className="px-6 py-3 font-medium">{client.firstName} {client.lastName}</td>
                <td className="px-6 py-3">{client.email}</td>
                <td className="px-6 py-3">{client.phone}</td>
                <td className="px-6 py-3">{client.branch}</td>
                <td className="px-6 py-3 text-right">
                  <button 
                    onClick={() => onDelete(client.id)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredClients.length === 0 && (
          <div className="p-6 text-center text-slate-500 text-sm">
            Aucun client trouvé.
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-xl font-bold">Nouveau Client</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-500 text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Prénom</label>
                  <input required value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full border border-slate-200 p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Nom</label>
                  <input required value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full border border-slate-200 p-2" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border border-slate-200 p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Téléphone</label>
                <input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border border-slate-200 p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Adresse</label>
                <input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full border border-slate-200 p-2" />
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
                <button type="submit" className="px-4 py-2 bg-slate-800 text-white">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientManagement;
