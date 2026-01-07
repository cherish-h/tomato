import React, { useState } from 'react';
import { Task } from '../types';
import { Plus, Trash2, CheckCircle, X } from './Icons';

interface TaskListProps {
  tasks: Task[];
  activeTaskId: string | null;
  onAddTask: (title: string, est: number) => void;
  onDeleteTask: (id: string) => void;
  onSelectTask: (id: string | null) => void;
  onToggleComplete: (id: string) => void;
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  activeTaskId,
  onAddTask,
  onDeleteTask,
  onSelectTask,
  onToggleComplete,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [estPomodoros, setEstPomodoros] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      onAddTask(newTaskTitle, estPomodoros);
      setNewTaskTitle('');
      setEstPomodoros(1);
      setIsAdding(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto mt-8 bg-white dark:bg-darkcard rounded-xl shadow-sm p-4 transition-colors duration-300">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200">当前任务</h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition"
        >
          {isAdding ? <X size={20} /> : <Plus size={20} />}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg animate-fade-in">
          <input
            type="text"
            placeholder="做什么呢..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="w-full mb-3 p-2 border-b-2 border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:border-primary dark:text-white"
            autoFocus
          />
          <div className="flex justify-between items-center">
            <div className="flex items-center text-sm text-gray-500">
              <span className="mr-2">预计番茄:</span>
              <input 
                type="number" 
                min="1" 
                max="10" 
                value={estPomodoros} 
                onChange={(e) => setEstPomodoros(parseInt(e.target.value) || 1)}
                className="w-12 p-1 bg-white dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600 text-center"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-1 bg-primary text-white rounded hover:bg-red-500 transition"
            >
              添加
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
        {tasks.length === 0 && !isAdding && (
            <div className="text-center py-8 text-gray-400 text-sm">暂无任务，点击 + 号添加</div>
        )}
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`
              relative group flex items-center justify-between p-3 rounded-lg border-l-4 transition-all cursor-pointer
              ${activeTaskId === task.id ? 'bg-red-50 dark:bg-gray-800 border-primary' : 'bg-gray-50 dark:bg-gray-800/50 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'}
              ${task.completed ? 'opacity-60' : 'opacity-100'}
            `}
            onClick={() => onSelectTask(activeTaskId === task.id ? null : task.id)}
          >
            <div className="flex items-center flex-1 min-w-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleComplete(task.id);
                }}
                className={`mr-3 ${task.completed ? 'text-green-500' : 'text-gray-300 hover:text-primary'}`}
              >
                <CheckCircle size={20} fill={task.completed ? 'currentColor' : 'none'} />
              </button>
              <span className={`truncate font-medium ${task.completed ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
                {task.title}
              </span>
            </div>
            
            <div className="flex items-center ml-2">
               <span className="text-xs text-gray-400 mr-2 font-mono">
                 {task.completedPomodoros}/{task.estimatedPomodoros}
               </span>
               <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteTask(task.id);
                  }}
                  className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={16} />
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskList;