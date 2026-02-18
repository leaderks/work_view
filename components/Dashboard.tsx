
import React, { useMemo } from 'react';
import { Client, Insurance } from '../types';

interface DashboardProps {
  clients: Client[];
  insurances: Insurance[];
}

const Dashboard: React.FC<DashboardProps> = ({ clients, insurances }) => {
  const totalPremium = insurances.reduce((acc, i) => acc + (i.premium || 0), 0);

  const stats = [
    { label: 'Total Clients', value: clients.length },
    { label: 'Polices Actives', value: insurances.filter(i => i.status === 'Active').length },
    { label: 'Chiffre d\'Affaires', value: `${totalPremium.toLocaleString()} €` },
    { label: 'Succursales', value: '3' },
  ];

  const clientMap = useMemo(() => {
    const m: Record<string, string> = {};
    clients.forEach(c => { m[c.id] = `${c.firstName} ${c.lastName}`; });
    return m;
  }, [clients]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tableau de Bord</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 border border-slate-200">
            <p className="text-slate-600 text-sm">{stat.label}</p>
            <p className="text-2xl font-bold mt-3">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white p-4 border border-slate-200">
          <h2 className="font-semibold mb-3">Clients</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-slate-600">
                  <th className="p-2">Nom</th>
                  <th className="p-2">Email</th>
                  <th className="p-2">Téléphone</th>
                  <th className="p-2">Succursale</th>
                  <th className="p-2">Créé le</th>
                </tr>
              </thead>
              <tbody>
                {clients.map(c => (
                  <tr key={c.id} className="border-t">
                    <td className="p-2">{c.firstName} {c.lastName}</td>
                    <td className="p-2">{c.email}</td>
                    <td className="p-2">{c.phone}</td>
                    <td className="p-2">{c.branch}</td>
                    <td className="p-2">{new Date(c.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
                {clients.length === 0 && (
                  <tr><td colSpan={5} className="p-4 text-center text-slate-500">Aucun client</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white p-4 border border-slate-200">
          <h2 className="font-semibold mb-3">Assurances</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-slate-600">
                  <th className="p-2">Client</th>
                  <th className="p-2">Type</th>
                  <th className="p-2">Prime</th>
                  <th className="p-2">Statut</th>
                  <th className="p-2">Période</th>
                </tr>
              </thead>
              <tbody>
                {insurances.map(i => (
                  <tr key={i.id} className="border-t">
                    <td className="p-2">{clientMap[i.clientId] || i.clientId}</td>
                    <td className="p-2">{i.type}</td>
                    <td className="p-2">{Number(i.premium).toLocaleString()} €</td>
                    <td className="p-2">{i.status}</td>
                    <td className="p-2">{i.startDate} → {i.endDate}</td>
                  </tr>
                ))}
                {insurances.length === 0 && (
                  <tr><td colSpan={5} className="p-4 text-center text-slate-500">Aucune assurance</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
