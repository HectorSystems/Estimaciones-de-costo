'use client'

import React from 'react'
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Settings, 
  Sparkles,
  BarChart3,
  PlusCircle,
  Database,
  LogOut,
  X,
  Briefcase
} from 'lucide-react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'motion/react'

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  isOpen?: boolean
  onClose?: () => void
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: Briefcase },
  { id: 'estimates', label: 'Estimates', icon: FileText },
  { id: 'apus', label: 'APUs & Resources', icon: Database },
  { id: 'ai-assistant', label: 'AI Assistant', icon: Sparkles },
  { id: 'import-data', label: 'Import & OCR', icon: PlusCircle },
  { id: 'clients', label: 'Clients', icon: Users },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ activeTab, setActiveTab, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-border flex flex-col transition-transform duration-300 lg:sticky lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 relative flex-shrink-0">
              <Image 
                src="https://thumbs.dreamstime.com/b/hm-logo-design-monogram-initial-letter-vector-illustration-224564841.jpg" 
                alt="Estimo Logo"
                fill
                className="object-contain rounded-lg"
                referrerPolicy="no-referrer"
              />
            </div>
            <h1 className="font-bold text-xl tracking-tight">Estimo</h1>
          </div>
          <button 
            onClick={onClose}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive 
                  ? 'bg-primary text-white' 
                  : 'text-gray-500 hover:bg-gray-100 hover:text-primary'
              }`}
            >
              <Icon size={18} />
              {item.label}
              {isActive && (
                <motion.div 
                  layoutId="active-pill"
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-white"
                />
              )}
            </button>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
    </>
  )
}
