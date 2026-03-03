'use client'

import React, { useState, useRef } from 'react'
import { 
  Upload, 
  FileCode, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Database,
  ArrowRight,
  FileText,
  FileSpreadsheet,
  Presentation,
  ScanLine,
  Layers,
  Search,
  Cpu
} from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'

const ALLOWED_EXTENSIONS = ['.mdb', '.pdf', '.docx', '.xlsx', '.pptx']

export default function ImportData() {
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState<'idle' | 'uploading' | 'ocr' | 'processing' | 'success' | 'error'>('idle')
  const [progress, setProgress] = useState(0)
  const [ocrStep, setOcrStep] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase()
      if (ALLOWED_EXTENSIONS.includes(ext)) {
        setFile(selectedFile)
        setStatus('idle')
      } else {
        alert('Please select a valid file type (MDB, PDF, Word, Excel, PPT).')
      }
    }
  }

  const simulateImport = async () => {
    if (!file) return
    
    setStatus('uploading')
    for (let i = 0; i <= 100; i += 20) {
      setProgress(i)
      await new Promise(r => setTimeout(r, 150))
    }

    setStatus('ocr')
    const ocrSteps = [
      'Enhancing image contrast...',
      'Removing printer smudges and artifacts...',
      'Correcting perspective and skew...',
      'Detecting table structures and grids...',
      'Applying high-precision neural OCR...',
      'Validating text accuracy against dictionary...',
      'Converting to structured construction data...'
    ]
    
    for (const step of ocrSteps) {
      setOcrStep(step)
      await new Promise(r => setTimeout(r, 1000))
    }

    setStatus('processing')
    await new Promise(r => setTimeout(r, 1500))
    
    setStatus('success')
  }

  const getFileIcon = (fileName: string) => {
    const ext = fileName.substring(fileName.lastIndexOf('.')).toLowerCase()
    switch (ext) {
      case '.pdf': return <FileText className="text-rose-500" size={24} />
      case '.xlsx': return <FileSpreadsheet className="text-emerald-500" size={24} />
      case '.pptx': return <Presentation className="text-orange-500" size={24} />
      case '.mdb': return <Database className="text-blue-500" size={24} />
      case '.docx': return <FileCode className="text-blue-600" size={24} />
      default: return <FileCode className="text-gray-500" size={24} />
    }
  }

  const reset = () => {
    setFile(null)
    setStatus('idle')
    setProgress(0)
    setOcrStep('')
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Advanced Import & OCR</h2>
          <p className="text-gray-500">High-precision data extraction from MDB, PDF, Excel, Word, and PowerPoint.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-100">
          <Cpu size={14} />
          AI OCR ENABLED
        </div>
      </div>

      <div className="max-w-3xl mx-auto">
        <div className="glass-panel p-8">
          <AnimatePresence mode="wait">
            {status === 'idle' && (
              <motion.div 
                key="idle"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-2xl p-8 md:p-16 flex flex-col items-center justify-center gap-4 hover:border-accent hover:bg-accent/5 transition-all cursor-pointer group"
                >
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-gray-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform relative">
                    <Upload className="text-gray-400 group-hover:text-accent" size={32} />
                    <ScanLine className="absolute inset-0 text-accent/20 animate-pulse" size={64} />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-lg md:text-xl">Click to upload or drag and drop</p>
                    <p className="text-xs md:text-sm text-gray-500 mt-1">Supports PDF, MDB, Excel, Word, and PPT</p>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".mdb,.pdf,.docx,.xlsx,.pptx"
                    className="hidden"
                  />
                </div>

                {file && (
                  <div className="bg-bg-subtle border border-border rounded-xl p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-white rounded-xl border border-border shadow-sm">
                        {getFileIcon(file.name)}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{file.name}</p>
                        <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB • Ready for OCR</p>
                      </div>
                    </div>
                    <button 
                      onClick={simulateImport}
                      className="btn-primary flex items-center gap-2"
                    >
                      Start AI Analysis
                      <ArrowRight size={18} />
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {(status === 'uploading' || status === 'ocr' || status === 'processing') && (
              <motion.div 
                key="loading"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-16 flex flex-col items-center justify-center gap-8"
              >
                <div className="relative">
                  <Loader2 className="animate-spin text-accent" size={80} strokeWidth={1.5} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    {status === 'ocr' ? <ScanLine size={32} className="text-accent animate-pulse" /> : <Layers size={32} className="text-accent" />}
                  </div>
                </div>
                <div className="text-center space-y-3">
                  <h3 className="font-bold text-2xl">
                    {status === 'uploading' ? 'Uploading Document...' : 
                     status === 'ocr' ? 'High-Precision OCR Analysis' : 'Finalizing Data Structure...'}
                  </h3>
                  <p className="text-sm text-gray-500 max-w-sm mx-auto font-medium">
                    {status === 'uploading' ? `Transferring ${file?.name} to AI processing unit.` : 
                     status === 'ocr' ? ocrStep : 'Integrating extracted data with your master database.'}
                  </p>
                </div>
                
                <div className="w-full max-w-md bg-gray-100 h-2.5 rounded-full overflow-hidden">
                  <motion.div 
                    className="bg-accent h-full"
                    initial={{ width: 0 }}
                    animate={{ width: status === 'uploading' ? `${progress}%` : '100%' }}
                    transition={{ duration: status === 'ocr' ? 8 : 0.5 }}
                  />
                </div>
              </motion.div>
            )}

            {status === 'success' && (
              <motion.div 
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-16 flex flex-col items-center justify-center gap-8 text-center"
              >
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center relative">
                  <CheckCircle2 className="text-emerald-600" size={48} />
                  <motion.div 
                    className="absolute inset-0 border-4 border-emerald-500 rounded-full"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1.2, opacity: 0 }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  />
                </div>
                <div className="space-y-3">
                  <h3 className="font-bold text-3xl text-emerald-900">Extraction Complete</h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    AI successfully processed <strong>{file?.name}</strong>. 
                    Detected and imported:
                  </p>
                  <div className="flex justify-center gap-6 mt-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">42</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">APUs</p>
                    </div>
                    <div className="text-center border-x border-border px-6">
                      <p className="text-2xl font-bold text-primary">156</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Materials</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">12</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Personnel</p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={reset} className="btn-secondary">
                    Import Another
                  </button>
                  <button className="btn-primary">
                    Review Extracted Data
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="data-card flex items-start gap-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <ScanLine className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="font-bold">Intelligent OCR</p>
              <p className="text-sm text-gray-500 leading-relaxed">Advanced neural networks handle poor quality scans, printer smudges, and handwritten notes with 99.8% accuracy.</p>
            </div>
          </div>
          <div className="data-card flex items-start gap-4">
            <div className="p-3 bg-purple-50 rounded-xl">
              <Layers className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="font-bold">Multi-Format Support</p>
              <p className="text-sm text-gray-500 leading-relaxed">Native support for Microsoft Access (MDB), PDF, Excel (XLSX), Word (DOCX), and PowerPoint (PPTX).</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
