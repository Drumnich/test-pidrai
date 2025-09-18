
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Link } from 'lucide-react';
import TaskCard from './TaskCard';

interface Task {
  id: string;
  type: 'text' | 'image' | 'audio' | 'code';
  description: string;
  tool: string;
  prompt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: any;
  isEditing?: boolean;
  dependsOn?: string[];
  contextInstructions?: string;
}

interface ExecutionResult {
  taskId: string;
  result: any;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  startTime: Date | null;
  endTime: Date | null;
  error?: string;
  feedback?: 'up' | 'down' | null;
  userResponse?: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  tasks: Task[];
  status: 'planning' | 'executing' | 'completed';
}

interface TaskListProps {
  project: Project;
  executionResults: ExecutionResult[];
  loadingTaskId: string | null;
  editingPrompts: {[taskId: string]: string};
  resultResponses: {[taskId: string]: string};
  onExecuteTask: (task: Task) => void;
  onEditPrompt: (taskId: string, newPrompt: string) => void;
  onResultFeedback: (taskId: string, feedback: 'up' | 'down') => void;
  onResultResponse: (taskId: string, response: string) => void;
  onEditingPromptChange: (taskId: string, value: string) => void;
  onResultResponseChange: (taskId: string, value: string) => void;
  onStartEditing: (taskId: string, prompt: string) => void;
}

const TaskList: React.FC<TaskListProps> = ({
  project,
  executionResults,
  loadingTaskId,
  editingPrompts,
  resultResponses,
  onExecuteTask,
  onEditPrompt,
  onResultFeedback,
  onResultResponse,
  onEditingPromptChange,
  onResultResponseChange,
  onStartEditing
}) => {
  const getTaskDependencies = (task: Task) => {
    if (!task.dependsOn || task.dependsOn.length === 0) return [];
    return project.tasks.filter(t => task.dependsOn!.includes(t.id)) || [];
  };

  const isTaskReady = (task: Task) => {
    // Allow Suno tasks to run independently for music generation
    if (task.tool === 'Suno') return true;
    
    if (!task.dependsOn || task.dependsOn.length === 0) return true;
    return task.dependsOn.every(depId => 
      executionResults.some(result => result.taskId === depId && result.status === 'completed')
    );
  };

  return (
    <div className="space-y-4">
      <h4 className="text-white font-medium">Tasks</h4>
      <div className="space-y-3">
        {project.tasks.map((task, index) => {
          const result = executionResults.find(r => r.taskId === task.id);
          const isEditing = editingPrompts[task.id] !== undefined;
          const dependencies = getTaskDependencies(task);
          const taskReady = isTaskReady(task);
          
          return (
            <TaskCard
              key={task.id}
              task={task}
              index={index}
              result={result}
              dependencies={dependencies}
              taskReady={taskReady}
              isLoading={loadingTaskId === task.id}
              isEditing={isEditing}
              editingPrompt={editingPrompts[task.id] || ''}
              resultResponse={resultResponses[task.id] || ''}
              onExecuteTask={onExecuteTask}
              onEditPrompt={onEditPrompt}
              onStartEditing={onStartEditing}
              onResultFeedback={onResultFeedback}
              onResultResponse={onResultResponse}
              onEditingPromptChange={onEditingPromptChange}
              onResultResponseChange={onResultResponseChange}
              currentProject={project}
            />
          );
        })}
      </div>
    </div>
  );
};

export default TaskList;
