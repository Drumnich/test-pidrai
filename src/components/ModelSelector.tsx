
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MODEL_CONFIGS, ModelConfig, DEFAULT_MODEL_ID } from '@/config/models';

export interface AIModel extends ModelConfig {}

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (modelId: string) => void;
}

const ModelSelector: React.FC<ModelSelectorProps> = ({ selectedModel, onModelChange }) => {
  const AI_MODELS = Object.values(MODEL_CONFIGS);
  const currentModel = AI_MODELS.find(model => model.id === selectedModel) || AI_MODELS.find(model => model.id === DEFAULT_MODEL_ID) || AI_MODELS[0];

  return (
    <Select value={selectedModel} onValueChange={onModelChange}>
      <SelectTrigger className="w-32 h-8 bg-gray-700 border-gray-600 text-white text-xs">
        <SelectValue placeholder={currentModel.name} />
      </SelectTrigger>
      <SelectContent className="bg-gray-800 border-gray-600">
        {AI_MODELS.map((model) => (
          <SelectItem 
            key={model.id} 
            value={model.id}
            className="text-white hover:bg-gray-700 focus:bg-gray-700"
          >
            {model.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default ModelSelector;
