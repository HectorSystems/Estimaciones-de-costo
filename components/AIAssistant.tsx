'use client'

import React, { useState, useRef, useEffect } from 'react'
import { 
  Sparkles, 
  Send, 
  Loader2, 
  FileText, 
  Calculator,
  History,
  CheckCircle2,
  Copy
} from 'lucide-react'
import { GoogleGenAI } from "@google/genai"
import Markdown from 'react-markdown'
import { motion, AnimatePresence } from 'motion/react'

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY as string })

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function AIAssistant() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hi! I'm your Estimo AI Assistant. Describe your project, and I'll help you generate a detailed professional estimate with line items, hours, and costs." }
  ])
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setIsLoading(true)

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: 'user', parts: [{ text: `You are a professional project estimator. Based on the following project description, generate a detailed estimate in Markdown format. Include:
          1. Project Summary
          2. Detailed Line Items (Task, Estimated Hours, Hourly Rate, Total)
          3. Total Estimated Cost
          4. Assumptions & Exclusions
          5. Timeline
          
          Project Description: ${userMessage}` }] }
        ],
        config: {
          systemInstruction: "You are a world-class project manager and estimator. You provide highly accurate, professional, and detailed project estimates. Use clear tables for line items."
        }
      })

      const text = response.text || "I'm sorry, I couldn't generate an estimate for that. Please provide more details."
      setMessages(prev => [...prev, { role: 'assistant', content: text }])
    } catch (error) {
      console.error('AI Error:', error)
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error. Please check your connection and try again." }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="h-[calc(100vh-140px)] md:h-[calc(100vh-120px)] flex flex-col gap-4 md:gap-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
            AI Estimation Assistant
            <Sparkles className="text-accent" size={20} />
          </h2>
          <p className="text-xs md:text-sm text-gray-500">Generate professional estimates in seconds using AI.</p>
        </div>
        <button className="btn-secondary flex items-center gap-2 text-xs md:text-sm w-full sm:w-auto justify-center">
          <History size={16} />
          History
        </button>
      </div>

      <div className="flex-1 glass-panel flex flex-col overflow-hidden">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
        >
          {messages.map((msg, i) => (
            <div 
              key={i} 
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] rounded-2xl p-4 ${
                msg.role === 'user' 
                  ? 'bg-primary text-white' 
                  : 'bg-gray-50 border border-border text-primary'
              }`}>
                <div className="markdown-body prose prose-sm max-w-none prose-headings:text-inherit prose-p:text-inherit prose-strong:text-inherit">
                  <Markdown>{msg.content}</Markdown>
                </div>
                {msg.role === 'assistant' && i > 0 && (
                  <div className="mt-4 pt-4 border-t border-border flex gap-2">
                    <button className="text-xs font-medium flex items-center gap-1.5 text-gray-500 hover:text-accent transition-colors">
                      <Copy size={14} />
                      Copy to Clipboard
                    </button>
                    <button className="text-xs font-medium flex items-center gap-1.5 text-gray-500 hover:text-accent transition-colors">
                      <FileText size={14} />
                      Create Estimate
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-50 border border-border rounded-2xl p-4 flex items-center gap-3">
                <Loader2 className="animate-spin text-accent" size={18} />
                <span className="text-sm font-medium text-gray-500">Analyzing project and calculating costs...</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border bg-white">
          <div className="relative">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder="Describe your project (e.g., 'Build a 5-page e-commerce site for a local bakery using Shopify...')"
              className="w-full pl-4 pr-12 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all text-sm resize-none min-h-[80px]"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="absolute right-3 bottom-3 p-2 bg-primary text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-all"
            >
              <Send size={18} />
            </button>
          </div>
          <div className="mt-3 flex gap-4">
            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Quick Templates:</p>
            <div className="flex gap-2">
              {['Web App', 'Mobile App', 'SEO Audit'].map(t => (
                <button 
                  key={t}
                  onClick={() => setInput(`Generate an estimate for a ${t} project.`)}
                  className="text-[10px] bg-gray-100 px-2 py-0.5 rounded hover:bg-gray-200 transition-colors font-medium"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
