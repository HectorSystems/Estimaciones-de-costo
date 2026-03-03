'use client'

import React, { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import Dashboard from '@/components/Dashboard'
import EstimateList from '@/components/EstimateList'
import AIAssistant from '@/components/AIAssistant'
import ImportData from '@/components/ImportData'
import APUManagement from '@/components/APUManagement'
import ClientManagement from '@/components/ClientManagement'
import ProjectManagement from '@/components/ProjectManagement'
import { Bell, Search, User, Menu, X as CloseIcon } from 'lucide-react'
import Image from 'next/image'

export default function Page() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />
      case 'projects': return <ProjectManagement />
      case 'estimates': return <EstimateList />
      case 'apus': return <APUManagement />
      case 'ai-assistant': return <AIAssistant />
      case 'import-data': return <ImportData />
      case 'clients': return <ClientManagement />
      default: return <Dashboard />
    }
  }

  return (
    <div className="flex min-h-screen bg-bg-subtle">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab)
          setIsSidebarOpen(false)
        }} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 flex flex-col relative overflow-hidden w-full">
        {/* Background Watermark */}
        <div className="fixed inset-0 pointer-events-none flex items-center justify-center opacity-[0.02] z-0">
          <div className="relative w-[300px] h-[300px] md:w-[800px] md:h-[800px] rotate-[-15deg]">
            <Image 
              src="https://thumbs.dreamstime.com/b/hm-logo-design-monogram-initial-letter-vector-illustration-224564841.jpg" 
              alt=""
              fill
              className="object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Header */}
        <header className="h-16 border-b border-border bg-white/50 backdrop-blur-sm sticky top-0 z-10 px-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-4 text-sm text-gray-500">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Menu size={20} />
            </button>
            <span className="hidden sm:inline">Workspace</span>
            <span className="text-gray-300 hidden sm:inline">/</span>
            <span className="font-medium text-primary capitalize">{activeTab.replace('-', ' ')}</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search anything..."
                className="pl-9 pr-4 py-1.5 bg-gray-100 border-transparent focus:bg-white focus:border-border rounded-full text-xs w-64 transition-all outline-none"
              />
            </div>
            
            <div className="flex items-center gap-4">
              <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                <Bell size={20} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
              </button>
              <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center text-white font-bold text-xs cursor-pointer hover:opacity-90 transition-opacity">
                JD
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-4 md:p-8 max-w-7xl mx-auto w-full relative z-1">
          {renderContent()}
        </div>
      </main>
    </div>
  )
}
