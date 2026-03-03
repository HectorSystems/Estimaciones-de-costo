'use client'

import React, { useState } from 'react'
import { 
  Plus, 
  Search, 
  Calendar, 
  Briefcase, 
  MoreVertical, 
  Pencil, 
  Trash2, 
  X, 
  Save,
  Clock,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  Loader2,
  FileUp,
  FileSearch
} from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import { format } from 'date-fns'
import { GoogleGenAI, Type } from "@google/genai"
import * as XLSX from 'xlsx'
import mammoth from 'mammoth'

interface Task {
  id: string
  title: string
  completed: boolean
}

interface Project {
  id: string
  name: string
  description: string
  startDate: Date
  endDate: Date
  status: 'active' | 'completed' | 'on-hold'
  progress: number
  tasks: Task[]
}

const initialProjects: Project[] = [
  {
    id: '1',
    name: 'Residencial Los Olivos',
    description: 'Construcción de edificio multifamiliar de 10 pisos con sótano.',
    startDate: new Date(2024, 0, 15),
    endDate: new Date(2024, 11, 20),
    status: 'active',
    progress: 35,
    tasks: [
      { id: 't1', title: 'Excavación de cimientos', completed: true },
      { id: 't2', title: 'Vaciado de zapatas', completed: true },
      { id: 't3', title: 'Levantamiento de columnas primer piso', completed: false }
    ]
  },
  {
    id: '2',
    name: 'Centro Comercial El Dorado',
    description: 'Remodelación integral de la zona de comidas y cines.',
    startDate: new Date(2023, 10, 5),
    endDate: new Date(2024, 4, 15),
    status: 'active',
    progress: 75,
    tasks: [
      { id: 't4', title: 'Desmontaje de estructuras antiguas', completed: true },
      { id: 't5', title: 'Instalación de drywall', completed: true },
      { id: 't6', title: 'Pintura y acabados finales', completed: false }
    ]
  }
]

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`

export default function ProjectManagement() {
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [viewingTasksProject, setViewingTasksProject] = useState<Project | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [taskToDelete, setTaskToDelete] = useState<{ projectId: string, taskId: string } | null>(null)
  
  // AI State
  const [aiInsights, setAiInsights] = useState<{ risks: string[], optimizations: string[] } | null>(null)
  const [isAiLoading, setIsAiLoading] = useState(false)
  const [analyzingProject, setAnalyzingProject] = useState<Project | null>(null)
  const [isOcrLoading, setIsOcrLoading] = useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSave = () => {
    if (!name || !startDate || !endDate) return

    const projectData: Project = {
      id: editingProject?.id || generateId('proj'),
      name,
      description,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      status: editingProject?.status || 'active',
      progress: editingProject?.progress || 0,
      tasks: editingProject?.tasks || []
    }

    if (editingProject) {
      setProjects(projects.map(p => p.id === editingProject.id ? projectData : p))
    } else {
      setProjects([...projects, projectData])
    }

    closeModal()
  }

  const openModal = (project?: Project) => {
    if (project) {
      setEditingProject(project)
      setName(project.name)
      setDescription(project.description)
      setStartDate(format(project.startDate, 'yyyy-MM-dd'))
      setEndDate(format(project.endDate, 'yyyy-MM-dd'))
    } else {
      setEditingProject(null)
      setName('')
      setDescription('')
      setStartDate('')
      setEndDate('')
    }
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingProject(null)
  }

  const handleUpdateProgress = (id: string, progress: number) => {
    setProjects(projects.map(p => p.id === id ? { ...p, progress } : p))
  }

  const handleAddTask = (projectId: string) => {
    if (!newTaskTitle.trim()) return
    const newTask: Task = {
      id: generateId('task'),
      title: newTaskTitle.trim(),
      completed: false
    }
    setProjects(projects.map(p => 
      p.id === projectId ? { ...p, tasks: [...p.tasks, newTask] } : p
    ))
    setNewTaskTitle('')
  }

  const handleToggleTask = (projectId: string, taskId: string) => {
    setProjects(projects.map(p => 
      p.id === projectId ? { 
        ...p, 
        tasks: p.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t) 
      } : p
    ))
  }

  const handleDeleteTask = (projectId: string, taskId: string) => {
    setTaskToDelete({ projectId, taskId })
  }

  const confirmDeleteTask = () => {
    if (!taskToDelete) return
    const { projectId, taskId } = taskToDelete
    setProjects(projects.map(p => 
      p.id === projectId ? { 
        ...p, 
        tasks: p.tasks.filter(t => t.id !== taskId) 
      } : p
    ))
    setTaskToDelete(null)
  }

  const getTaskProgress = (project: Project) => {
    if (project.tasks.length === 0) return 0
    const completed = project.tasks.filter(t => t.completed).length
    return Math.round((completed / project.tasks.length) * 100)
  }

  const handleGetAiInsights = async (project: Project) => {
    setIsAiLoading(true)
    setAnalyzingProject(project)
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
      const prompt = `
        As a construction project management expert, analyze the following project and provide insights on potential risks and optimization suggestions.
        
        Project Name: ${project.name}
        Description: ${project.description}
        Start Date: ${format(project.startDate, 'MMM d, yyyy')}
        End Date: ${format(project.endDate, 'MMM d, yyyy')}
        Current Progress: ${project.progress}%
        Tasks: ${project.tasks.map(t => `${t.title} (${t.completed ? 'Completed' : 'Pending'})`).join(', ')}
        
        Return the response in JSON format with two arrays: "risks" and "optimizations". 
        Focus on schedule risks, resource allocation, and task prioritization.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const result = JSON.parse(response.text || '{"risks": [], "optimizations": []}');
      setAiInsights(result);
    } catch (error) {
      console.error("AI Analysis failed:", error);
      setAiInsights({
        risks: ["Failed to generate insights. Please check your connection or API key."],
        optimizations: ["Try again later."]
      });
    } finally {
      setIsAiLoading(false)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsOcrLoading(true)
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
      let contents: any[] = []
      
      const isOfficeDoc = 
        file.type.includes('spreadsheetml') || 
        file.type.includes('wordprocessingml') || 
        file.type.includes('presentationml') ||
        file.name.endsWith('.xlsx') || 
        file.name.endsWith('.xls') || 
        file.name.endsWith('.docx') || 
        file.name.endsWith('.doc') || 
        file.name.endsWith('.pptx') || 
        file.name.endsWith('.ppt');

      if (isOfficeDoc) {
        let extractedText = ""
        const arrayBuffer = await file.arrayBuffer()

        if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.type.includes('spreadsheetml')) {
          const workbook = XLSX.read(arrayBuffer)
          // Extract data from all sheets to be more thorough
          extractedText = workbook.SheetNames.map(sheetName => {
            const worksheet = workbook.Sheets[sheetName]
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
            return `Sheet: ${sheetName}\n${JSON.stringify(jsonData, null, 2)}`
          }).join('\n\n')
        } else if (file.name.endsWith('.docx') || file.type.includes('wordprocessingml')) {
          const result = await mammoth.extractRawText({ arrayBuffer })
          extractedText = result.value
        } else {
          extractedText = "Document content extraction not fully supported for this format yet, but here is the file name: " + file.name
        }

        contents = [{
          text: `
            Analyze the following extracted data from a construction document and extract project information.
            The data might be in JSON format (from an Excel sheet) or plain text.
            
            EXTRACTED DATA:
            ${extractedText}
            
            Return a JSON object with:
            - name: string (Project name)
            - description: string (Brief summary)
            - startDate: string (ISO format or YYYY-MM-DD)
            - endDate: string (ISO format or YYYY-MM-DD)
            - tasks: array of strings (List of specific tasks or activities found)
          `
        }]
      } else {
        // PDF or Image
        const reader = new FileReader()
        const base64Promise = new Promise<string>((resolve) => {
          reader.onload = () => resolve((reader.result as string).split(',')[1])
          reader.readAsDataURL(file)
        })
        
        const base64Data = await base64Promise
        contents = [
          {
            inlineData: {
              mimeType: file.type || 'application/pdf', // fallback
              data: base64Data
            }
          },
          {
            text: `
              Extract construction project information from this document. 
              Return a JSON object with:
              - name: string (Project name)
              - description: string (Brief summary)
              - startDate: string (ISO format or YYYY-MM-DD)
              - endDate: string (ISO format or YYYY-MM-DD)
              - tasks: array of strings (List of specific tasks or activities found)
            `
          }
        ]
      }
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              startDate: { type: Type.STRING },
              endDate: { type: Type.STRING },
              tasks: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["name", "description", "tasks"]
          }
        }
      });

      const extracted = JSON.parse(response.text || '{}');
      
      const newProject: Project = {
        id: generateId('proj-ocr'),
        name: extracted.name || 'Imported Project',
        description: extracted.description || 'Project imported via OCR',
        startDate: extracted.startDate ? new Date(extracted.startDate) : new Date(),
        endDate: extracted.endDate ? new Date(extracted.endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: 'active',
        progress: 0,
        tasks: (extracted.tasks || []).map((t: string) => ({
          id: generateId('task'),
          title: t,
          completed: false
        }))
      }

      setProjects([newProject, ...projects])
    } catch (error) {
      console.error("OCR Import failed:", error);
      alert("Failed to import project from file. Please ensure it's a clear image, PDF, or Office document (Excel, Word, PowerPoint).")
    } finally {
      setIsOcrLoading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
      case 'completed': return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'on-hold': return 'bg-amber-100 text-amber-700 border-amber-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Projects</h2>
          <p className="text-gray-500">Manage your construction projects and timelines.</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            className="hidden"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isOcrLoading}
            className="btn-secondary flex items-center gap-2 flex-1 sm:flex-initial justify-center disabled:opacity-50"
          >
            {isOcrLoading ? <Loader2 size={18} className="animate-spin" /> : <FileUp size={18} />}
            Import File (OCR)
          </button>
          <button 
            onClick={() => openModal()}
            className="btn-primary flex items-center gap-2 flex-1 sm:flex-initial justify-center"
          >
            <Plus size={18} />
            New Project
          </button>
        </div>
      </div>

      <div className="glass-panel p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <motion.div 
            key={project.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="data-card group relative flex flex-col"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(project.status)}`}>
                {project.status}
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => openModal(project)}
                  className="p-1.5 hover:bg-gray-100 rounded-md text-gray-500"
                >
                  <Pencil size={14} />
                </button>
                <button 
                  onClick={() => handleGetAiInsights(project)}
                  className="p-1.5 hover:bg-accent/10 rounded-md text-accent"
                  title="AI Analysis"
                >
                  <Sparkles size={14} />
                </button>
                <button className="p-1.5 hover:bg-rose-50 rounded-md text-rose-500">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors">{project.name}</h3>
            <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{project.description}</p>

            <div className="mb-4 space-y-2">
              <button 
                onClick={() => setViewingTasksProject(project)}
                className="flex items-center justify-between w-full text-xs font-bold text-gray-400 hover:text-primary transition-colors uppercase tracking-wider"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className={project.tasks.every(t => t.completed) && project.tasks.length > 0 ? 'text-emerald-500' : ''} />
                  <span>{project.tasks.filter(t => t.completed).length}/{project.tasks.length} Tasks</span>
                </div>
                <span>{getTaskProgress(project)}%</span>
              </button>
              <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${getTaskProgress(project)}%` }}
                  className="bg-emerald-500 h-full"
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} />
                  <span>{format(project.startDate, 'MMM d, yyyy')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={14} />
                  <span>{format(project.endDate, 'MMM d, yyyy')}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase text-gray-400">
                  <span>Progress</span>
                  <span className="text-primary">{project.progress}%</span>
                </div>
                <div className="relative group/progress">
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${project.progress}%` }}
                      className="bg-primary h-full"
                    />
                  </div>
                  <input 
                    type="range"
                    min="0"
                    max="100"
                    value={project.progress}
                    onChange={(e) => handleUpdateProgress(project.id, Number(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    title="Slide to update progress"
                  />
                  <div className="absolute -top-1 left-0 w-full h-4 pointer-events-none opacity-0 group-hover/progress:opacity-100 transition-opacity">
                    <div 
                      className="h-full w-1 bg-accent absolute top-0 -translate-x-1/2 rounded-full shadow-sm"
                      style={{ left: `${project.progress}%` }}
                    />
                  </div>
                </div>
                <p className="text-[9px] text-gray-400 italic text-center opacity-0 group-hover:opacity-100 transition-opacity">
                  Drag bar to update progress
                </p>
              </div>
            </div>
          </motion.div>
        ))}

        {filteredProjects.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-400 glass-panel">
            <Briefcase size={48} className="mb-4 opacity-20" />
            <p className="text-lg font-medium">No projects found</p>
            <p className="text-sm">Try adjusting your search or create a new project.</p>
          </div>
        )}
      </div>

      {/* Project Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-border flex justify-between items-center">
                <h3 className="text-lg font-bold">
                  {editingProject ? 'Edit Project' : 'Create New Project'}
                </h3>
                <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase">Project Name</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Residencial Los Olivos"
                    className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase">Description</label>
                  <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of the project scope..."
                    rows={3}
                    className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Start Date</label>
                    <input 
                      type="date" 
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">End Date</label>
                    <input 
                      type="date" 
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gray-50 border-t border-border flex justify-end gap-3">
                <button onClick={closeModal} className="btn-secondary text-sm">Cancel</button>
                <button 
                  onClick={handleSave}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <Save size={16} />
                  {editingProject ? 'Update Project' : 'Create Project'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Task Management Modal */}
      <AnimatePresence>
        {viewingTasksProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingTasksProject(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="p-6 border-b border-border flex justify-between items-center bg-white">
                <div>
                  <h3 className="text-lg font-bold">Project Tasks</h3>
                  <p className="text-xs text-gray-500">{viewingTasksProject.name}</p>
                </div>
                <button onClick={() => setViewingTasksProject(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 flex-1 overflow-y-auto space-y-4">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTask(viewingTasksProject.id)}
                    placeholder="Add a new task..."
                    className="flex-1 px-3 py-2 rounded-lg border border-border focus:ring-2 focus:ring-accent/20 outline-none text-sm"
                  />
                  <button 
                    onClick={() => handleAddTask(viewingTasksProject.id)}
                    className="p-2 bg-primary text-white rounded-lg hover:opacity-90 transition-all"
                  >
                    <Plus size={20} />
                  </button>
                </div>

                <div className="space-y-2">
                  {projects.find(p => p.id === viewingTasksProject.id)?.tasks.map((task) => (
                    <div 
                      key={task.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-border group/task"
                    >
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => handleToggleTask(viewingTasksProject.id, task.id)}
                          className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                            task.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-gray-300 bg-white'
                          }`}
                        >
                          {task.completed && <CheckCircle2 size={14} />}
                        </button>
                        <span className={`text-sm ${task.completed ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                          {task.title}
                        </span>
                      </div>
                      <button 
                        onClick={() => handleDeleteTask(viewingTasksProject.id, task.id)}
                        className="p-1 text-gray-400 hover:text-rose-500 opacity-0 group-hover/task:opacity-100 transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  {projects.find(p => p.id === viewingTasksProject.id)?.tasks.length === 0 && (
                    <div className="text-center py-8 text-gray-400 text-sm italic">
                      No tasks yet. Add one to get started.
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 bg-gray-50 border-t border-border text-center">
                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                  {projects.find(p => p.id === viewingTasksProject.id)?.tasks.filter(t => t.completed).length} of {projects.find(p => p.id === viewingTasksProject.id)?.tasks.length} tasks completed
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Task Confirmation Modal */}
      <AnimatePresence>
        {taskToDelete && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTaskToDelete(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden p-6 text-center"
            >
              <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Delete Task?</h3>
              <p className="text-gray-500 text-sm mb-6">
                Are you sure you want to delete this task? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setTaskToDelete(null)}
                  className="flex-1 px-4 py-2 rounded-lg border border-border hover:bg-gray-50 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDeleteTask}
                  className="flex-1 px-4 py-2 rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition-colors text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Insights Modal */}
      <AnimatePresence>
        {(isAiLoading || aiInsights) && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!isAiLoading) {
                  setAiInsights(null)
                  setAnalyzingProject(null)
                }
              }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-6 border-b border-border flex justify-between items-center bg-white sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent">
                    <Sparkles size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">AI Project Insights</h3>
                    <p className="text-xs text-gray-500">{analyzingProject?.name}</p>
                  </div>
                </div>
                {!isAiLoading && (
                  <button 
                    onClick={() => {
                      setAiInsights(null)
                      setAnalyzingProject(null)
                    }} 
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>

              <div className="p-6 overflow-y-auto space-y-8">
                {isAiLoading ? (
                  <div className="py-20 flex flex-col items-center justify-center space-y-4">
                    <Loader2 size={48} className="text-accent animate-spin" />
                    <p className="text-sm font-medium text-gray-500">Analyzing project data with Gemini AI...</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-rose-600">
                        <AlertTriangle size={18} />
                        <h4 className="font-bold text-sm uppercase tracking-wider">Potential Risks</h4>
                      </div>
                      <div className="grid gap-3">
                        {aiInsights?.risks.map((risk, idx) => (
                          <div key={idx} className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-sm text-rose-900 flex gap-3">
                            <span className="font-bold text-rose-300">0{idx + 1}</span>
                            {risk}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-emerald-600">
                        <Lightbulb size={18} />
                        <h4 className="font-bold text-sm uppercase tracking-wider">Optimization Suggestions</h4>
                      </div>
                      <div className="grid gap-3">
                        {aiInsights?.optimizations.map((opt, idx) => (
                          <div key={idx} className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-sm text-emerald-900 flex gap-3">
                            <span className="font-bold text-emerald-300">0{idx + 1}</span>
                            {opt}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="p-6 bg-gray-50 border-t border-border flex justify-end">
                <button 
                  disabled={isAiLoading}
                  onClick={() => {
                    setAiInsights(null)
                    setAnalyzingProject(null)
                  }}
                  className="btn-secondary text-sm disabled:opacity-50"
                >
                  Close Analysis
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* OCR Loading Overlay */}
      <AnimatePresence>
        {isOcrLoading && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center max-w-sm text-center"
            >
              <div className="w-20 h-20 bg-accent/10 rounded-2xl flex items-center justify-center text-accent mb-6 relative">
                <FileSearch size={40} />
                <motion.div 
                  animate={{ 
                    top: ["10%", "80%", "10%"],
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  className="absolute left-0 right-0 h-0.5 bg-accent shadow-[0_0_10px_rgba(var(--accent-rgb),0.5)]"
                />
              </div>
              <h3 className="text-xl font-bold mb-2">AI OCR Scanning</h3>
              <p className="text-gray-500 text-sm mb-6">
                We are analyzing your document to extract project details and tasks. This will only take a moment.
              </p>
              <div className="flex items-center gap-2 text-accent font-medium text-sm">
                <Loader2 size={16} className="animate-spin" />
                Processing with Gemini AI...
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
