'use client'

import React, { useState } from 'react'
import { 
  Database, 
  HardHat, 
  Truck, 
  Package, 
  Plus, 
  Search, 
  Pencil, 
  Trash2,
  X,
  Save,
  ChevronRight,
  Calculator
} from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'

type ResourceType = 'material' | 'equipment' | 'personnel' | 'apu'

interface Resource {
  id: string
  name: string
  unit: string
  price: number
  type: ResourceType
  category?: string
}

interface APUItem {
  resourceId: string
  quantity: number
  performance: number
}

interface APU extends Resource {
  items: APUItem[]
}

const initialResources: Resource[] = [
  { id: 'm1', name: 'Cemento Portland Tipo I', unit: 'bol', price: 28.50, type: 'material', category: 'Agregados' },
  { id: 'm2', name: 'Arena Gruesa', unit: 'm3', price: 65.00, type: 'material', category: 'Agregados' },
  { id: 'e1', name: 'Mezcladora de Concreto 9-11p3', unit: 'hm', price: 15.00, type: 'equipment' },
  { id: 'p1', name: 'Operario', unit: 'hh', price: 24.50, type: 'personnel' },
  { id: 'p2', name: 'Peón', unit: 'hh', price: 18.20, type: 'personnel' },
]

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`

export default function APUManagement() {
  const [activeTab, setActiveTab] = useState<ResourceType>('material')
  const [resources, setResources] = useState<Resource[]>(initialResources)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingResource, setEditingResource] = useState<Resource | null>(null)
  
  // Modal state
  const [resourceName, setResourceName] = useState('')
  const [resourceUnit, setResourceUnit] = useState('')
  const [resourcePrice, setResourcePrice] = useState(0)
  const [resourceCategory, setResourceCategory] = useState('Agregados')

  // APU specific state
  const [apuItems, setApuItems] = useState<APUItem[]>([])
  const [apuName, setApuName] = useState('')
  const [apuUnit, setApuUnit] = useState('m3')

  const filteredResources = resources.filter(r => r.type === activeTab)

  const tabs = [
    { id: 'material', label: 'Materials', icon: Package },
    { id: 'equipment', label: 'Equipment', icon: Truck },
    { id: 'personnel', label: 'Personnel', icon: HardHat },
    { id: 'apu', label: 'APUs', icon: Calculator },
  ]

  const handleAddResourceToAPU = (resourceId: string) => {
    if (apuItems.find(item => item.resourceId === resourceId)) return
    setApuItems([...apuItems, { resourceId, quantity: 1, performance: 1 }])
  }

  const handleRemoveResourceFromAPU = (resourceId: string) => {
    setApuItems(apuItems.filter(item => item.resourceId !== resourceId))
  }

  const handleUpdateAPUItem = (resourceId: string, field: keyof APUItem, value: number) => {
    setApuItems(apuItems.map(item => 
      item.resourceId === resourceId ? { ...item, [field]: value } : item
    ))
  }

  const getAPUPrice = (apu: APU) => {
    if (!apu.items) return apu.price
    return apu.items.reduce((total, item) => {
      const resource = resources.find(r => r.id === item.resourceId)
      if (!resource) return total
      return total + (item.quantity * resource.price) / (item.performance || 1)
    }, 0)
  }

  const calculateAPUTotal = () => {
    return apuItems.reduce((total, item) => {
      const resource = resources.find(r => r.id === item.resourceId)
      if (!resource) return total
      return total + (item.quantity * resource.price) / (item.performance || 1)
    }, 0)
  }

  const handleSaveAPU = () => {
    const id = editingResource?.id || generateId('apu')
    const newAPU: APU = {
      id,
      name: apuName,
      unit: apuUnit,
      price: calculateAPUTotal(),
      type: 'apu',
      items: apuItems
    }

    if (editingResource) {
      setResources(resources.map(r => r.id === editingResource.id ? newAPU : r))
    } else {
      setResources([...resources, newAPU])
    }
    
    closeModal()
  }

  const handleSaveResource = () => {
    const id = editingResource?.id || generateId(activeTab)
    const newResource: Resource = {
      id,
      name: resourceName,
      unit: resourceUnit,
      price: resourcePrice,
      type: activeTab,
      category: activeTab === 'material' ? resourceCategory : undefined
    }

    if (editingResource) {
      setResources(resources.map(r => r.id === editingResource.id ? newResource : r))
    } else {
      setResources([...resources, newResource])
    }
    
    closeModal()
  }

  const openModal = (resource?: Resource) => {
    if (resource) {
      setEditingResource(resource)
      if (resource.type === 'apu') {
        const apu = resource as APU
        setApuName(apu.name)
        setApuUnit(apu.unit)
        setApuItems(apu.items || [])
      } else {
        setResourceName(resource.name)
        setResourceUnit(resource.unit)
        setResourcePrice(resource.price)
        setResourceCategory(resource.category || 'Agregados')
      }
    } else {
      setResourceName('')
      setResourceUnit('')
      setResourcePrice(0)
      setApuName('')
      setApuUnit('m3')
      setApuItems([])
      setIsModalOpen(true)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingResource(null)
    setApuItems([])
    setApuName('')
    setResourceName('')
    setResourceUnit('')
    setResourcePrice(0)
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Resources & APUs</h2>
          <p className="text-gray-500">Manage your unit prices, materials, equipment, and workforce.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} />
          Add {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
        </button>
      </div>

      <div className="flex gap-2 p-1 bg-gray-100 rounded-xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as ResourceType)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id 
                ? 'bg-white text-primary shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="p-4 border-b border-border flex justify-between items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder={`Search ${activeTab}s...`}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Unit</th>
                <th className="px-6 py-4">Price / Cost</th>
                {activeTab === 'material' && <th className="px-6 py-4">Category</th>}
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredResources.map((res) => (
                <tr key={res.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-6 py-4 font-medium text-sm">{res.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-mono uppercase">{res.unit}</td>
                  <td className="px-6 py-4 text-sm font-semibold">
                    ${(res.type === 'apu' ? getAPUPrice(res as APU) : res.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  {activeTab === 'material' && (
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <span className="px-2 py-1 bg-gray-100 rounded-md text-[10px] font-bold uppercase tracking-wider">
                        {res.category}
                      </span>
                    </td>
                  )}
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => openModal(res)}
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
              {filteredResources.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic">
                    No {activeTab}s found. Add one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Add/Edit */}
      <AnimatePresence>
        {(isModalOpen || editingResource) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative w-full ${activeTab === 'apu' ? 'max-w-4xl' : 'max-w-lg'} bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]`}
            >
              <div className="p-6 border-b border-border flex justify-between items-center bg-white sticky top-0 z-10">
                <h3 className="text-lg font-bold">
                  {editingResource ? 'Edit' : 'Add'} {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                </h3>
                <button onClick={closeModal}>
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-6 space-y-6 overflow-y-auto">
                {activeTab === 'apu' ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* APU Configuration */}
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-500 uppercase">APU Name</label>
                          <input 
                            type="text" 
                            value={apuName}
                            onChange={(e) => setApuName(e.target.value)}
                            placeholder="e.g. Concreto f'c=210 kg/cm2"
                            className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-500 uppercase">Unit</label>
                          <input 
                            type="text" 
                            value={apuUnit}
                            onChange={(e) => setApuUnit(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm uppercase font-mono"
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-xs font-bold text-gray-500 uppercase">Selected Resources</label>
                        <div className="space-y-2">
                          {apuItems.map((item) => {
                            const resource = resources.find(r => r.id === item.resourceId)
                            if (!resource) return null
                            return (
                              <div key={item.resourceId} className="p-3 bg-gray-50 rounded-xl border border-border space-y-3">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="text-sm font-bold">{resource.name}</p>
                                    <p className="text-[10px] text-gray-400 uppercase font-mono">{resource.unit} • ${resource.price}/unit</p>
                                  </div>
                                  <button 
                                    onClick={() => handleRemoveResourceFromAPU(item.resourceId)}
                                    className="text-rose-500 hover:bg-rose-50 p-1 rounded"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase">Quantity</label>
                                    <input 
                                      type="number" 
                                      value={item.quantity}
                                      onChange={(e) => handleUpdateAPUItem(item.resourceId, 'quantity', Number(e.target.value))}
                                      className="w-full px-2 py-1 rounded border border-border text-xs"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase">Performance</label>
                                    <input 
                                      type="number" 
                                      value={item.performance}
                                      onChange={(e) => handleUpdateAPUItem(item.resourceId, 'performance', Number(e.target.value))}
                                      className="w-full px-2 py-1 rounded border border-border text-xs"
                                    />
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                          {apuItems.length === 0 && (
                            <div className="text-center py-8 border-2 border-dashed border-border rounded-xl text-gray-400 text-sm">
                              No resources selected. Select from the list on the right.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Resource Selector */}
                    <div className="space-y-4">
                      <label className="text-xs font-bold text-gray-500 uppercase">Available Resources</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input 
                          type="text" 
                          placeholder="Search resources..."
                          className="w-full pl-9 pr-4 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-xs"
                        />
                      </div>
                      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                        {resources.filter(r => r.type !== 'apu').map((res) => (
                          <button
                            key={res.id}
                            onClick={() => handleAddResourceToAPU(res.id)}
                            disabled={apuItems.some(item => item.resourceId === res.id)}
                            className="w-full text-left p-3 rounded-xl border border-border hover:border-accent hover:bg-accent/5 transition-all flex justify-between items-center group disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:border-border"
                          >
                            <div>
                              <p className="text-sm font-medium group-hover:text-accent transition-colors">{res.name}</p>
                              <p className="text-[10px] text-gray-400 uppercase font-mono">{res.type} • {res.unit}</p>
                            </div>
                            <Plus size={16} className="text-gray-300 group-hover:text-accent" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-500 uppercase">Name</label>
                      <input 
                        type="text" 
                        value={resourceName}
                        onChange={(e) => setResourceName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-500 uppercase">Unit</label>
                        <input 
                          type="text" 
                          value={resourceUnit}
                          onChange={(e) => setResourceUnit(e.target.value)}
                          placeholder="e.g. m3, hh, hm, bol"
                          className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm uppercase font-mono"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-500 uppercase">Price / Unit Cost</label>
                        <input 
                          type="number" 
                          value={resourcePrice}
                          onChange={(e) => setResourcePrice(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm"
                        />
                      </div>
                    </div>
                    {activeTab === 'material' && (
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-500 uppercase">Category</label>
                        <select 
                          value={resourceCategory}
                          onChange={(e) => setResourceCategory(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm bg-white"
                        >
                          <option>Agregados</option>
                          <option>Acabados</option>
                          <option>Estructuras</option>
                          <option>Instalaciones</option>
                        </select>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="p-6 bg-gray-50 border-t border-border flex justify-between items-center sticky bottom-0 z-10">
                {activeTab === 'apu' ? (
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Total Unit Cost</p>
                    <p className="text-xl font-bold text-primary">${calculateAPUTotal().toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                  </div>
                ) : <div />}
                <div className="flex gap-3">
                  <button onClick={closeModal} className="btn-secondary text-sm">Cancel</button>
                  <button 
                    onClick={activeTab === 'apu' ? handleSaveAPU : handleSaveResource}
                    className="btn-primary flex items-center gap-2 text-sm"
                  >
                    <Save size={16} />
                    Save {activeTab === 'apu' ? 'APU' : 'Resource'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
