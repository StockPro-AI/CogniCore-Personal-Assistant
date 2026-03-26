import React from 'react';
import { Task, TaskPriority, TaskStatus } from '../types';
import { LoadingSpinner, TaskIcon } from './icons';

interface TasksViewProps {
  tasks: Task[];
  onAddTask: (task: Partial<Task>) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onExtractFromChat: () => void;
  isExtracting: boolean;
}

const PriorityBadge: React.FC<{ priority: TaskPriority }> = ({ priority }) => {
  const colors = {
    High: 'bg-red-900/50 text-red-200 border-red-800',
    Medium: 'bg-yellow-900/50 text-yellow-200 border-yellow-800',
    Low: 'bg-green-900/50 text-green-200 border-green-800',
  };
  return (
    <span className={`px-2 py-0.5 text-xs rounded border ${colors[priority] || colors.Low}`}>
      {priority}
    </span>
  );
};

export const TasksView: React.FC<TasksViewProps> = ({ 
  tasks, 
  onAddTask, 
  onUpdateTask, 
  onDeleteTask, 
  onExtractFromChat,
  isExtracting
}) => {
  const [newTaskTitle, setNewTaskTitle] = React.useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask({
      title: newTaskTitle,
      priority: 'Medium',
      status: 'Todo'
    });
    setNewTaskTitle('');
  };

  const columns: TaskStatus[] = ['Todo', 'In Progress', 'Done'];

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-gray-900/50 rounded-xl border border-gray-700">
        <form onSubmit={handleCreate} className="flex-1 flex gap-2">
            <input 
                type="text" 
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Neue Aufgabe hinzufügen..." 
                className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
            />
            <button 
                type="submit" 
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
                Add
            </button>
        </form>
        <button 
            onClick={onExtractFromChat}
            disabled={isExtracting}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                isExtracting 
                ? 'bg-gray-700 text-gray-400 cursor-wait' 
                : 'bg-purple-700 hover:bg-purple-600 text-white shadow-lg shadow-purple-900/20'
            }`}
        >
            {isExtracting ? <LoadingSpinner className="w-5 h-5" /> : <TaskIcon className="w-5 h-5" />}
            <span>Aus Chat extrahieren</span>
        </button>
      </div>

      <div className="flex-1 overflow-x-auto">
        <div className="flex gap-6 min-w-[800px] h-full">
            {columns.map(status => (
                <div key={status} className="flex-1 flex flex-col bg-gray-800/30 rounded-xl border border-gray-700/50">
                    <div className="p-3 border-b border-gray-700/50 flex justify-between items-center">
                        <h3 className="font-semibold text-gray-300">{status}</h3>
                        <span className="bg-gray-700 text-xs px-2 py-0.5 rounded-full text-gray-400">
                            {tasks.filter(t => t.status === status).length}
                        </span>
                    </div>
                    <div className="flex-1 p-3 space-y-3 overflow-y-auto">
                        {tasks.filter(t => t.status === status).map(task => (
                            <div key={task.id} className="bg-gray-800 border border-gray-700 p-3 rounded-lg shadow-sm hover:border-gray-500 transition-colors group">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-medium text-gray-200">{task.title}</h4>
                                    <button 
                                        onClick={() => onDeleteTask(task.id)}
                                        className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        &times;
                                    </button>
                                </div>
                                {task.description && (
                                    <p className="text-xs text-gray-400 mb-3">{task.description}</p>
                                )}
                                <div className="flex items-center justify-between mt-2">
                                    <PriorityBadge priority={task.priority} />
                                    <select 
                                        value={task.status}
                                        onChange={(e) => onUpdateTask(task.id, { status: e.target.value as TaskStatus })}
                                        className="bg-gray-900 border border-gray-700 text-xs rounded px-1 py-0.5 text-gray-400 focus:outline-none"
                                    >
                                        {columns.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>
                        ))}
                        {tasks.filter(t => t.status === status).length === 0 && (
                            <div className="text-center py-8 border-2 border-dashed border-gray-700/50 rounded-lg">
                                <span className="text-sm text-gray-600">Leer</span>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};
