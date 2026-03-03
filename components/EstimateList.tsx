'use client'

import React, { useState } from 'react'
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  Download,
  ExternalLink,
  Plus,
  Pencil,
  X,
  Save
} from 'lucide-react'
import { format } from 'date-fns'
import { motion, AnimatePresence } from 'motion/react'

const initialEstimates = [
  { id: 'EST-2024-001', client: 'Acme Corp', project: 'Website Redesign', amount: 12500, status: 'Approved', date: new Date('2024-02-15') },
  { id: 'EST-2024-002', client: 'Global Tech', project: 'Mobile App MVP', amount: 24000, status: 'Pending', date: new Date('2024-02-18') },
  { id: 'EST-2024-003', client: 'Starlight Inc', project: 'SEO Campaign', amount: 3500, status: 'Draft', date: new Date('2024-02-20') },
  { id: 'EST-2024-004', client: 'Nexus Systems', project: 'Cloud Migration', amount: 45000, status: 'Rejected', date: new Date('2024-02-22') },
  { id: 'EST-2024-005', client: 'Blue Horizon', project: 'Brand Identity', amount: 8200, status: 'Approved', date: new Date('2024-02-25') },
]

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Approved': return 'bg-emerald-50 text-emerald-700 border-emerald-100'
    case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-100'
    case 'Rejected': return 'bg-rose-50 text-rose-700 border-rose-100'
    default: return 'bg-gray-50 text-gray-700 border-gray-100'
  }
}

export default function EstimateList() {
  const [estimates, setEstimates] = useState(initialEstimates)
  const [editingEstimate, setEditingEstimate] = useState<typeof initialEstimates[0] | null>(null)

  const handleEdit = (estimate: typeof initialEstimates[0]) => {
    setEditingEstimate({ ...estimate })
  }

  const handleSave = () => {
    if (!editingEstimate) return
    setEstimates(prev => prev.map(est => est.id === editingEstimate.id ? editingEstimate : est))
    setEditingEstimate(null)
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Estimates</h2>
          <p className="text-gray-500">Manage and track all your project proposals.</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          New Estimate
        </button>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="p-4 border-b border-border flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search estimates, clients..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all text-sm"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button className="btn-secondary flex items-center gap-2 text-sm">
              <Filter size={16} />
              Filters
            </button>
            <button className="btn-secondary flex items-center gap-2 text-sm">
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Client / Project</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {estimates.map((est) => (
                <tr key={est.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-6 py-4 text-sm font-mono text-gray-600">{est.id}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-sm">{est.client}</div>
                    <div className="text-xs text-gray-500">{est.project}</div>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold">
                    ${est.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(est.status)}`}>
                      {est.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {format(est.date, 'MMM d, yyyy')}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleEdit(est)}
                        className="p-1.5 bg-white lg:bg-transparent rounded-md border border-border lg:border-transparent hover:border-border text-gray-500 transition-all"
                        title="Edit Estimate"
                      >
                        <Pencil size={16} />
                      </button>
                      <button className="p-1.5 hover:bg-white rounded-md border border-transparent hover:border-border text-gray-500">
                        <ExternalLink size={16} />
                      </button>
                      <button className="p-1.5 hover:bg-white rounded-md border border-transparent hover:border-border text-gray-500">
                        <MoreHorizontal size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-border flex justify-between items-center text-sm text-gray-500">
          <p>Showing {estimates.length} of 42 estimates</p>
          <div className="flex gap-2">
            <button className="px-3 py-1 rounded border border-border hover:bg-gray-50 disabled:opacity-50" disabled>Previous</button>
            <button className="px-3 py-1 rounded border border-border hover:bg-gray-50">Next</button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingEstimate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingEstimate(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-border flex justify-between items-center">
                <h3 className="text-lg font-bold">Edit Estimate {editingEstimate.id}</h3>
                <button 
                  onClick={() => setEditingEstimate(null)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Client</label>
                    <input 
                      type="text" 
                      value={editingEstimate.client}
                      onChange={(e) => setEditingEstimate({ ...editingEstimate, client: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Status</label>
                    <select 
                      value={editingEstimate.status}
                      onChange={(e) => setEditingEstimate({ ...editingEstimate, status: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all text-sm bg-white"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase">Project Name</label>
                  <input 
                    type="text" 
                    value={editingEstimate.project}
                    onChange={(e) => setEditingEstimate({ ...editingEstimate, project: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase">Amount ($)</label>
                  <input 
                    type="number" 
                    value={editingEstimate.amount}
                    onChange={(e) => setEditingEstimate({ ...editingEstimate, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all text-sm"
                  />
                </div>
              </div>

              <div className="p-6 bg-gray-50 border-t border-border flex justify-end gap-3">
                <button 
                  onClick={() => setEditingEstimate(null)}
                  className="btn-secondary text-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <Save size={16} />
                  Save Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
