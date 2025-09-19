import React, { useState } from 'react';
import { Calendar, Clock, Hash, Users, Palette, Zap, Send } from 'lucide-react';
import { PostFormData, InstagramPost } from '../types/post';
import { format } from 'date-fns';

interface PostFormProps {
  onSubmit: (data: PostFormData) => void;
  isLoading: boolean;
}

const PostForm: React.FC<PostFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<PostFormData>({
    prompt: '',
    tone: 'friendly',
    audience: '',
    imageType: 'realistic',
    hashtagCount: 5,
    scheduledDate: '',
    isImmediate: false,
  });

  const handleSubmit = (e: React.FormEvent, immediate = false) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      isImmediate: immediate,
    });
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDateTime = format(tomorrow, "yyyy-MM-dd'T'HH:mm");

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-2xl font-bold mb-6 text-white">Crear Nuevo Post de Instagram</h2>
      
      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
        {/* Prompt */}
        <div>
          <label className="block text-sm font-medium text-gray-200 mb-2">
            <Zap className="inline w-4 h-4 mr-1" />
            Idea del Post (Prompt)
          </label>
          <textarea
            value={formData.prompt}
            onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
            placeholder="Describe la idea de tu post, ej: 'Un gato tomando café en una cafetería minimalista'"
            className="w-full p-3 bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg resize-none h-24 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {/* Tono */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              <Users className="inline w-4 h-4 mr-1" />
              Tono
            </label>
            <select
              value={formData.tone}
              onChange={(e) => setFormData({ ...formData, tone: e.target.value as InstagramPost['tone'] })}
              className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="professional">Profesional</option>
              <option value="casual">Casual</option>
              <option value="friendly">Amigable</option>
              <option value="energetic">Energético</option>
              <option value="inspirational">Inspiracional</option>
            </select>
          </div>

          {/* Audiencia */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              <Users className="inline w-4 h-4 mr-1" />
              Audiencia
            </label>
            <input
              type="text"
              value={formData.audience}
              onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
              placeholder="ej: Jóvenes profesionales, padres, estudiantes"
              className="w-full p-3 bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {/* Tipo de Imagen */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              <Palette className="inline w-4 h-4 mr-1" />
              Tipo de Imagen
            </label>
            <select
              value={formData.imageType}
              onChange={(e) => setFormData({ ...formData, imageType: e.target.value as InstagramPost['imageType'] })}
              className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="realistic">Realista</option>
              <option value="cartoon">Cartoon</option>
              <option value="abstract">Abstracto</option>
              <option value="minimalist">Minimalista</option>
              <option value="vintage">Vintage</option>
            </select>
          </div>

          {/* Número de Hashtags */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              <Hash className="inline w-4 h-4 mr-1" />
              Número de Hashtags
            </label>
            <input
              type="number"
              min="1"
              max="30"
              value={formData.hashtagCount}
              onChange={(e) => setFormData({ ...formData, hashtagCount: parseInt(e.target.value) })}
              className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Fecha de Programación */}
        <div>
          <label className="block text-sm font-medium text-gray-200 mb-2">
            <Calendar className="inline w-4 h-4 mr-1" />
            Fecha de Programación (Opcional)
          </label>
          <input
            type="datetime-local"
            value={formData.scheduledDate}
            onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
            min={minDateTime}
            className="w-full p-3 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Botones */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium transition-colors"
          >
            <Clock className="w-5 h-5" />
            {isLoading ? 'Programando...' : 'Programar Post'}
          </button>
          
          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            disabled={isLoading}
            className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium transition-colors"
          >
            <Send className="w-5 h-5" />
            {isLoading ? 'Generando...' : 'Crear Ahora'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostForm;