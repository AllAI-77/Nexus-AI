import React, { useState } from 'react';
import { 
  Plus, Trash2, GripVertical, Loader2, Sparkles, Layout, 
  Calendar, CheckSquare, MessageSquare, X, Bot, Clock, AlertCircle 
} from 'lucide-react';
import { Language, ProjectColumn, ProjectTask, ModelVersion, ProjectSubtask, ProjectComment } from '../types';
import { generateProjectBoard, enhanceTaskWithAI } from '../services/geminiService';
import { getTranslation } from '../utils/translations';

interface ProjectBoardProps {
  language: Language;
  modelVersion: ModelVersion;
}

const ProjectBoard: React.FC<ProjectBoardProps> = ({ language, modelVersion }) => {
  const t = getTranslation(language).projects;
  const [loading, setLoading] = useState(false);
  const [projectInput, setProjectInput] = useState('');
  const [columns, setColumns] = useState<ProjectColumn[]>([
    { id: 'todo', title: t.todo, tasks: [] },
    { id: 'inprogress', title: t.inProgress, tasks: [] },
    { id: 'done', title: t.done, tasks: [] }
  ]);
  const [projectTitle, setProjectTitle] = useState(t.title);

  // Drag and Drop States
  const [draggedTask, setDraggedTask] = useState<{ taskId: string, sourceColId: string } | null>(null);
  const [activeDropColId, setActiveDropColId] = useState<string | null>(null);

  // Task Detail Modal State
  const [selectedTask, setSelectedTask] = useState<{ task: ProjectTask; columnId: string } | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [commentInput, setCommentInput] = useState('');

  const handleGenerate = async () => {
    if (!projectInput.trim()) return;
    setLoading(true);
    try {
      const data = await generateProjectBoard(projectInput, language, modelVersion);
      setProjectTitle(data.title);
      // Ensure subtasks/comments are initialized arrays
      const hydratedColumns = data.columns.map(col => ({
        ...col,
        tasks: col.tasks.map(task => ({
          ...task,
          subtasks: task.subtasks || [],
          comments: task.comments || [],
          description: task.description || ''
        }))
      }));
      setColumns(hydratedColumns);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const addTask = (columnId: string) => {
    const text = prompt(t.newTaskPlaceholder);
    if (!text) return;

    setColumns(prev => prev.map(col => {
      if (col.id === columnId) {
        return {
          ...col,
          tasks: [...col.tasks, { 
            id: Date.now().toString(), 
            content: text, 
            tag: 'medium',
            subtasks: [],
            comments: [],
            description: ''
          }]
        };
      }
      return col;
    }));
  };

  const updateTask = (columnId: string, taskId: string, updates: Partial<ProjectTask>) => {
    setColumns(prev => prev.map(col => {
      if (col.id === columnId) {
        return {
          ...col,
          tasks: col.tasks.map(task => 
            task.id === taskId ? { ...task, ...updates } : task
          )
        };
      }
      return col;
    }));

    // Also update selected task view if it's open
    if (selectedTask && selectedTask.task.id === taskId) {
      setSelectedTask(prev => prev ? { ...prev, task: { ...prev.task, ...updates } } : null);
    }
  };

  const deleteTask = (columnId: string, taskId: string) => {
    if (confirm(t.delete + '?')) {
        setColumns(prev => prev.map(col => {
        if (col.id === columnId) {
            return {
            ...col,
            tasks: col.tasks.filter(t => t.id !== taskId)
            };
        }
        return col;
        }));
        if (selectedTask?.task.id === taskId) setSelectedTask(null);
    }
  };

  // Drag and Drop Handlers
  const onDragStart = (e: React.DragEvent, taskId: string, sourceColId: string) => {
    setDraggedTask({ taskId, sourceColId });
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    if (draggedTask && draggedTask.sourceColId !== colId && activeDropColId !== colId) {
       setActiveDropColId(colId);
    }
  };
  
  const onDragLeave = (e: React.DragEvent) => {
      // Logic to handle leave can be tricky with children, often simpler to handle active state via dragOver
      // or check if relatedTarget is outside currentTarget.
      // For simplicity in this UI, we rely on DragOver to set active, and Drop/End to clear.
  };

  const onDrop = (e: React.DragEvent, destColId: string) => {
    e.preventDefault();
    setActiveDropColId(null);
    if (!draggedTask) return;
    if (draggedTask.sourceColId === destColId) {
        setDraggedTask(null);
        return;
    }

    const newColumns = [...columns];
    const sourceCol = newColumns.find(c => c.id === draggedTask.sourceColId);
    const destCol = newColumns.find(c => c.id === destColId);

    if (sourceCol && destCol) {
      const taskIndex = sourceCol.tasks.findIndex(t => t.id === draggedTask.taskId);
      if (taskIndex > -1) {
        const [task] = sourceCol.tasks.splice(taskIndex, 1);
        destCol.tasks.push(task);
        setColumns(newColumns);
      }
    }
    setDraggedTask(null);
  };

  const onDragEnd = () => {
    setDraggedTask(null);
    setActiveDropColId(null);
  };

  // --- Task Detail Modal Logic ---

  const openTaskModal = (task: ProjectTask, columnId: string) => {
    setSelectedTask({ task: { ...task }, columnId });
  };

  const handleAIExpand = async () => {
    if (!selectedTask) return;
    setIsEnhancing(true);
    try {
        const enhanced = await enhanceTaskWithAI(selectedTask.task.content, language, modelVersion);
        
        const newSubtasks: ProjectSubtask[] = enhanced.subtasks.map((st, idx) => ({
            id: Date.now().toString() + idx,
            content: st,
            isCompleted: false
        }));

        updateTask(selectedTask.columnId, selectedTask.task.id, {
            description: enhanced.description,
            subtasks: [...selectedTask.task.subtasks, ...newSubtasks]
        });
    } catch (e) {
        console.error("AI Enhance failed", e);
    } finally {
        setIsEnhancing(false);
    }
  };

  const toggleSubtask = (subtaskId: string) => {
    if (!selectedTask) return;
    const updatedSubtasks = selectedTask.task.subtasks.map(st => 
        st.id === subtaskId ? { ...st, isCompleted: !st.isCompleted } : st
    );
    updateTask(selectedTask.columnId, selectedTask.task.id, { subtasks: updatedSubtasks });
  };

  const addSubtask = () => {
      if (!selectedTask) return;
      const text = prompt(t.newTaskPlaceholder);
      if(!text) return;
      const newSubtask: ProjectSubtask = { id: Date.now().toString(), content: text, isCompleted: false };
      updateTask(selectedTask.columnId, selectedTask.task.id, { subtasks: [...selectedTask.task.subtasks, newSubtask] });
  };

  const addComment = () => {
    if (!selectedTask || !commentInput.trim()) return;
    const newComment: ProjectComment = {
        id: Date.now().toString(),
        author: 'You', // In a real app, from user auth
        text: commentInput,
        timestamp: new Date()
    };
    updateTask(selectedTask.columnId, selectedTask.task.id, { comments: [...selectedTask.task.comments, newComment] });
    setCommentInput('');
  };

  const getPriorityColorBar = (tag?: string) => {
    switch(tag) {
      case 'high': return 'bg-red-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-blue-500'; // medium
    }
  };

  const getTagBadgeColor = (tag?: string) => {
    switch(tag) {
      case 'high': return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400';
      case 'low': return 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400';
      default: return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
    }
  };

  const isOverdue = (dateStr?: string) => {
    if (!dateStr) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(dateStr);
    return d < today;
  };

  return (
    <div className="h-full flex flex-col p-6 overflow-hidden relative">
      <header className="mb-6 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center flex-shrink-0">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
            <span className="p-2 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg text-white">
                <Layout className="w-6 h-6" />
            </span>
            {projectTitle}
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm">{t.subtitle}</p>
        </div>
        
        <div className="flex w-full md:w-auto gap-2">
            <input 
              type="text" 
              value={projectInput}
              onChange={(e) => setProjectInput(e.target.value)}
              placeholder={t.placeholder}
              className="flex-1 md:w-80 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button 
                onClick={handleGenerate}
                disabled={loading || !projectInput}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
            >
                {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                <span className="hidden sm:inline">{t.generate}</span>
            </button>
        </div>
      </header>

      {/* Kanban Board Area */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
        <div className="flex h-full gap-6 min-w-[800px]">
          {columns.map((col) => (
            <div 
              key={col.id}
              onDragOver={(e) => onDragOver(e, col.id)}
              onDrop={(e) => onDrop(e, col.id)}
              className={`flex-1 flex flex-col rounded-2xl p-4 border transition-all duration-200 ${
                  activeDropColId === col.id 
                  ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-400 dark:border-indigo-500 ring-2 ring-indigo-400 ring-opacity-30'
                  : 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/50'
              }`}
            >
              <div className="flex justify-between items-center mb-4 px-1">
                <h3 className="font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-sm">
                    {col.title} <span className="opacity-50 ml-1">({col.tasks.length})</span>
                </h3>
                <button 
                    onClick={() => addTask(col.id)}
                    className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-500 transition-colors"
                >
                    <Plus className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-hide">
                {col.tasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => onDragStart(e, task.id, col.id)}
                    onDragEnd={onDragEnd}
                    onClick={() => openTaskModal(task, col.id)}
                    className={`relative p-4 rounded-xl shadow-sm border cursor-move group transition-all overflow-hidden ${
                        draggedTask?.taskId === task.id
                        ? 'bg-indigo-50 dark:bg-indigo-900/10 border-dashed border-indigo-400 opacity-50 shadow-none'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-md'
                    }`}
                  >
                    {/* Priority Sidebar */}
                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${getPriorityColorBar(task.tag)}`}></div>

                    <div className="flex justify-between items-start gap-2 mb-2 pl-2">
                        <p className="text-slate-800 dark:text-slate-200 text-sm font-medium leading-relaxed">
                            {task.content}
                        </p>
                        <button 
                            onClick={(e) => { e.stopPropagation(); deleteTask(col.id, task.id); }}
                            className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 transition-opacity"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                    
                    <div className="flex items-center justify-between mt-3 pl-2">
                         <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${getTagBadgeColor(task.tag)}`}>
                                {task.tag || 'medium'}
                            </span>
                            {task.subtasks.length > 0 && (
                                <span className="flex items-center text-[10px] text-slate-400">
                                    <CheckSquare className="w-3 h-3 mr-1" />
                                    {task.subtasks.filter(t => t.isCompleted).length}/{task.subtasks.length}
                                </span>
                            )}
                         </div>
                         
                         {task.dueDate && (
                             <span className={`flex items-center text-[10px] ${isOverdue(task.dueDate) ? 'text-red-500 font-bold' : 'text-slate-400'}`}>
                                 {isOverdue(task.dueDate) && <AlertCircle className="w-3 h-3 mr-1" />}
                                 {!isOverdue(task.dueDate) && <Clock className="w-3 h-3 mr-1" />}
                                 {new Date(task.dueDate).toLocaleDateString()}
                             </span>
                         )}
                    </div>
                  </div>
                ))}
                {col.tasks.length === 0 && (
                    <div className={`h-24 border-2 border-dashed rounded-xl flex items-center justify-center text-sm italic transition-colors ${
                        activeDropColId === col.id 
                        ? 'border-indigo-300 dark:border-indigo-500/50 text-indigo-500'
                        : 'border-slate-200 dark:border-slate-700 text-slate-400'
                    }`}>
                        {activeDropColId === col.id ? "Drop here" : t.addTask}
                    </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Task Details Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-center items-center p-4" onClick={() => setSelectedTask(null)}>
            <div className="bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-start">
                    <div className="flex-1 mr-4">
                        <input 
                            value={selectedTask.task.content}
                            onChange={(e) => updateTask(selectedTask.columnId, selectedTask.task.id, { content: e.target.value })}
                            className="text-xl font-bold bg-transparent outline-none w-full text-slate-900 dark:text-white placeholder:text-slate-400"
                        />
                        <div className="flex items-center gap-2 mt-2">
                             <span className="text-xs text-slate-500 uppercase font-semibold">{t.inProgress}</span> {/* Dynamic column name could be better but simplified */}
                        </div>
                    </div>
                    <button onClick={() => setSelectedTask(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Meta Data Row */}
                    <div className="flex flex-wrap gap-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-500 uppercase">{t.priority}</label>
                            <select 
                                value={selectedTask.task.tag}
                                onChange={(e) => updateTask(selectedTask.columnId, selectedTask.task.id, { tag: e.target.value as any })}
                                className="bg-slate-100 dark:bg-slate-800 border-none rounded-lg text-sm px-2 py-1 text-slate-700 dark:text-slate-200 cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="high">High</option>
                                <option value="medium">Medium</option>
                                <option value="low">Low</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                             <label className="text-xs font-semibold text-slate-500 uppercase">{t.dueDate}</label>
                             <input 
                                type="date" 
                                value={selectedTask.task.dueDate || ''}
                                onChange={(e) => updateTask(selectedTask.columnId, selectedTask.task.id, { dueDate: e.target.value })}
                                className="bg-slate-100 dark:bg-slate-800 border-none rounded-lg text-sm px-2 py-1 text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
                             />
                        </div>
                    </div>

                    {/* Description Section */}
                    <div>
                         <div className="flex justify-between items-center mb-2">
                             <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                 <Layout className="w-4 h-4" /> {t.description}
                             </h3>
                             <button 
                                onClick={handleAIExpand}
                                disabled={isEnhancing}
                                className="text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-2 py-1 rounded-full flex items-center gap-1 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                             >
                                 {isEnhancing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Bot className="w-3 h-3" />}
                                 {t.aiEnhance}
                             </button>
                         </div>
                         <textarea 
                            value={selectedTask.task.description || ''}
                            onChange={(e) => updateTask(selectedTask.columnId, selectedTask.task.id, { description: e.target.value })}
                            placeholder="Add a detailed description..."
                            rows={4}
                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-700 dark:text-slate-300 outline-none focus:ring-1 focus:ring-indigo-500"
                         />
                    </div>

                    {/* Subtasks Section */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                             <CheckSquare className="w-4 h-4" /> {t.subtasks}
                        </h3>
                        <div className="space-y-2 mb-3">
                             {selectedTask.task.subtasks.map((st) => (
                                 <div key={st.id} className="flex items-center gap-3 p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg group">
                                     <input 
                                        type="checkbox"
                                        checked={st.isCompleted}
                                        onChange={() => toggleSubtask(st.id)}
                                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                     />
                                     <span className={`flex-1 text-sm ${st.isCompleted ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>
                                         {st.content}
                                     </span>
                                 </div>
                             ))}
                        </div>
                        <button 
                            onClick={addSubtask}
                            className="text-sm text-slate-500 hover:text-indigo-500 flex items-center gap-1"
                        >
                            <Plus className="w-4 h-4" /> {t.addSubtask}
                        </button>
                    </div>

                    {/* Comments Section */}
                    <div>
                         <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                             <MessageSquare className="w-4 h-4" /> {t.comments}
                         </h3>
                         <div className="space-y-4 mb-4 max-h-40 overflow-y-auto pr-2">
                             {selectedTask.task.comments.length === 0 && (
                                 <p className="text-xs text-slate-400 italic">No comments yet.</p>
                             )}
                             {selectedTask.task.comments.map((comment) => (
                                 <div key={comment.id} className="flex gap-3">
                                     <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                         {comment.author.charAt(0)}
                                     </div>
                                     <div>
                                         <div className="flex items-center gap-2 mb-1">
                                             <span className="text-xs font-bold text-slate-900 dark:text-white">{comment.author}</span>
                                             <span className="text-[10px] text-slate-400">{new Date(comment.timestamp).toLocaleString()}</span>
                                         </div>
                                         <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-2 rounded-lg rounded-tl-none">
                                             {comment.text}
                                         </p>
                                     </div>
                                 </div>
                             ))}
                         </div>
                         <div className="flex gap-2">
                             <input 
                                value={commentInput}
                                onChange={(e) => setCommentInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && addComment()}
                                placeholder={t.addComment}
                                className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                             />
                             <button 
                                onClick={addComment}
                                disabled={!commentInput.trim()}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg disabled:opacity-50"
                             >
                                 <SendIcon className="w-4 h-4" />
                             </button>
                         </div>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

// Helper for Send Icon inside component to avoid import issues if not available at top level for minimal diff
const SendIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <line x1="22" y1="2" x2="11" y2="13"></line>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
);

export default ProjectBoard;