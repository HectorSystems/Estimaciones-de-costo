'use client'

import React, { useState } from 'react'
import { 
  Users, 
  Plus, 
  Search, 
  Mail, 
  MessageCircle, 
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  Save
} from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'

interface Client {
  id: string
  name: string
  email: string
  whatsapp: string
  company: string
}

const initialClients: Client[] = [
  { id: '1', name: 'Juan Pérez', email: 'juan@acme.com', whatsapp: '+51 987 654 321', company: 'Acme Corp' },
  { id: '2', name: 'Maria Garcia', email: 'm.garcia@globaltech.com', whatsapp: '+51 912 345 678', company: 'Global Tech' },
]

export default function ClientManagement() {
  const [clients, setClients] = useState<Client[]>(initialClients)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [newClient, setNewClient] = useState<Partial<Client>>({})

  const handleSave = () => {
    if (editingClient) {
      setClients(clients.map(c => c.id === editingClient.id ? editingClient : c))
      setEditingClient(null)
    } else {
      const clientToAdd = {
        ...newClient,
        id: Math.random().toString(36).substr(2, 9),
      } as Client
      setClients([...clients, clientToAdd])
      setIsModalOpen(false)
      setNewClient({})
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Client Management</h2>
          <p className="text-gray-500">Manage your contacts and their communication details.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} />
          Add Client
        </button>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="p-4 border-b border-border">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search clients..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">WhatsApp</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {clients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-6 py-4 font-medium text-sm">{client.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{client.company}</td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail size={14} className="text-gray-400" />
                      {client.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-2 text-emerald-600">
                      <MessageCircle size={14} className="text-emerald-500" />
                      {client.whatsapp}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setEditingClient(client)}
                        className="p-1.5 bg-white lg:bg-transparent rounded-md border border-border lg:border-transparent hover:border-border text-gray-500"
                      >
                        <Pencil size={16} />
                      </button>
                      <button className="p-1.5 bg-white lg:bg-transparent rounded-md border border-border lg:border-transparent hover:border-border text-rose-500">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Add/Edit */}
      <AnimatePresence>
        {(isModalOpen || editingClient) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsModalOpen(false); setEditingClient(null); }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-border flex justify-between items-center">
                <h3 className="text-lg font-bold">{editingClient ? 'Edit Client' : 'Add New Client'}</h3>
                <button onClick={() => { setIsModalOpen(false); setEditingClient(null); }}>
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase">Full Name</label>
                  <input 
                    type="text" 
                    value={editingClient ? editingClient.name : newClient.name || ''}
                    onChange={(e) => editingClient ? setEditingClient({...editingClient, name: e.target.value}) : setNewClient({...newClient, name: e.target.value})}
                    className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase">Company</label>
                  <input 
                    type="text" 
                    value={editingClient ? editingClient.company : newClient.company || ''}
                    onChange={(e) => editingClient ? setEditingClient({...editingClient, company: e.target.value}) : setNewClient({...newClient, company: e.target.value})}
                    className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase">Email Address</label>
                  <input 
                    type="email" 
                    value={editingClient ? editingClient.email : newClient.email || ''}
                    onChange={(e) => editingClient ? setEditingClient({...editingClient, email: e.target.value}) : setNewClient({...newClient, email: e.target.value})}
                    className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase">WhatsApp / Phone</label>
                  <input 
                    type="text" 
                    value={editingClient ? editingClient.whatsapp : newClient.whatsapp || ''}
                    onChange={(e) => editingClient ? setEditingClient({...editingClient, whatsapp: e.target.value}) : setNewClient({...newClient, whatsapp: e.target.value})}
                    className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm"
                  />
                </div>
              </div>
              <div className="p-6 bg-gray-50 border-t border-border flex justify-end gap-3">
                <button onClick={() => { setIsModalOpen(false); setEditingClient(null); }} className="btn-secondary text-sm">Cancel</button>
                <button onClick={handleSave} className="btn-primary flex items-center gap-2 text-sm">
                  <Save size={16} />
                  Save Client
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
