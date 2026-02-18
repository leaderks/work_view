import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ClientManagement from './components/ClientManagement';
import InsuranceManagement from './components/InsuranceManagement';
import Login from './components/Login'; 
import { INITIAL_CLIENTS, INITIAL_INSURANCES } from './services/mockData';
import { Client, Insurance } from './types';

const API_BASE = 'http://localhost:3003/api';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [insurances, setInsurances] = useState<Insurance[]>(INITIAL_INSURANCES);
  const [branches, setBranches] = useState<Array<{ id: string; name: string }>>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('accessToken'));

  const getAuthHeader = useCallback(() => {
    const token = localStorage.getItem('accessToken');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    setIsAuthenticated(false);
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    const loadData = async () => {
      try {
        const headers = { ...getAuthHeader() };

        const branchesRes = await fetch(`${API_BASE}/branches`, { headers });
        let currentBranches = [];
        if (branchesRes.ok) {
          const bjson = await branchesRes.json();
          if (bjson.success) {
            currentBranches = bjson.data;
            setBranches(currentBranches);
          }
        }

        const clientsRes = await fetch(`${API_BASE}/clients`, { headers });
        if (clientsRes.ok) {
          const clientsJson = await clientsRes.json();
          if (clientsJson.success) {
            setClients(clientsJson.data.map((c: any) => ({
              id: c.id,
              firstName: c.first_name || '',
              lastName: c.last_name || '',
              email: c.email,
              phone: c.phone,
              address: c.address,
              branch: currentBranches.find((b: any) => b.id === c.branch_id)?.name || 'Direction Générale',
              createdAt: c.created_at
            })));
          }
        }

        const insRes = await fetch(`${API_BASE}/insurances`, { headers });
        if (insRes.ok) {
          const insJson = await insRes.json();
          if (insJson.success) {
            setInsurances(insJson.data.map((i: any) => ({
              id: i.id,
              clientId: i.client_id,
              type: i.type,
              premium: Number(i.premium),
              startDate: i.start_date,
              endDate: i.end_date,
              status: i.status
            })));
          }
        }
      } catch (err: any) {
        console.error('Erreur chargement:', err);
      }
    };

    loadData();
  }, [isAuthenticated, getAuthHeader]);

  const handleAddClient = async (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    try {
      const res = await fetch(`${API_BASE}/clients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({
          first_name: clientData.firstName,
          last_name: clientData.lastName,
          email: clientData.email,
          phone: clientData.phone,
          address: clientData.address,
          branch_id: branches.find(b => b.name === clientData.branch)?.id
        })
      });
      if (res.ok) {
        const json = await res.json();
        const created = json.data;
        const branchName = branches.find(b => b.id === created.branch_id)?.name || 'Direction Générale';
        const client: Client = {
          id: created.id,
          firstName: created.first_name || '',
          lastName: created.last_name || '',
          email: created.email,
          phone: created.phone,
          address: created.address,
          branch: branchName as Client['branch'],
          createdAt: created.created_at
        };
        setClients(prev => [...prev, client]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteClient = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/clients/${id}`, {
        method: 'DELETE',
        headers: { ...getAuthHeader() }
      });
      if (res.ok) {
        setClients(prev => prev.filter(c => c.id !== id));
      } else {
        console.error('Delete failed', await res.text());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditClient = async (clientData: Client) => {
    try {
      const branchId = branches.find(b => b.name === clientData.branch)?.id;
      const res = await fetch(`${API_BASE}/clients/${clientData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({
          first_name: clientData.firstName,
          last_name: clientData.lastName,
          email: clientData.email,
          phone: clientData.phone,
          address: clientData.address,
          branch_id: branchId
        })
      });
      if (res.ok) {
        const json = await res.json();
        const updated = json.data;
        const branchName = branches.find(b => b.id === updated.branch_id)?.name || clientData.branch;
        setClients(prev => prev.map(c => c.id === updated.id ? ({
          id: updated.id,
          firstName: updated.first_name,
          lastName: updated.last_name,
          email: updated.email,
          phone: updated.phone,
          address: updated.address,
          branch: branchName as Client['branch'],
          createdAt: updated.created_at
        }) : c));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard clients={clients} insurances={insurances} />;
      case 'clients': return <ClientManagement clients={clients} onAdd={handleAddClient} onDelete={handleDeleteClient} onEdit={handleEditClient} />;
      case 'insurances': return <InsuranceManagement insurances={insurances} clients={clients} onAdd={() => {}} onDelete={() => {}} />;
      default: return <Dashboard clients={clients} insurances={insurances} />;
    }
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout}>
      {renderContent()}
    </Layout>
  );
};

// LA LIGNE MANQUANTE ETAIT PROBABLEMENT ICI :
export default App;