import React from 'react';
import { InstagramPost } from '../types/post';
import { Calendar, Clock, Hash, Users, Palette, Trash2, Eye, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface PostListProps {
  posts: InstagramPost[];
  onDeletePost: (id: string) => void;
  processingPosts?: string[];
}

const PostList: React.FC<PostListProps> = ({ posts, onDeletePost, processingPosts = [] }) => {
  const getStatusColor = (status: InstagramPost['status']) => {
    switch (status) {
      case 'published':
        return 'bg-green-900 text-green-200 border-green-700';
      case 'scheduled':
        return 'bg-blue-900 text-blue-200 border-blue-700';
      case 'processing':
        return 'bg-yellow-900 text-yellow-200 border-yellow-700';
      case 'failed':
        return 'bg-red-900 text-red-200 border-red-700';
      default:
        return 'bg-gray-700 text-gray-200 border-gray-600';
    }
  };

  const getStatusText = (status: InstagramPost['status']) => {
    switch (status) {
      case 'published':
        return 'Publicado';
      case 'scheduled':
        return 'Programado';
      case 'processing':
        return 'Procesando';
      case 'failed':
        return 'Fallido';
      default:
        return 'Borrador';
    }
  };

  // Función para asegurar que cualquier campo sea siempre un array
  const getArrayFromField = (field: any): string[] => {
    if (Array.isArray(field)) {
      return field;
    }
    
    if (typeof field === 'string') {
      try {
        const parsed = JSON.parse(field);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }
    
    return [];
  };

  if (posts.length === 0) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-8 text-center">
        <div className="text-gray-400 mb-4">
          <Calendar className="w-16 h-16 mx-auto" />
        </div>
        <h3 className="text-lg font-semibold text-gray-200 mb-2">No hay posts creados</h3>
        <p className="text-gray-400">Crea tu primer post usando el formulario de arriba</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white mb-4">Mis Posts ({posts.length})</h2>
      
      {posts.map((post) => {
        const isProcessing = processingPosts.includes(post.id) || post.status === 'processing';
        const imagesArray = getArrayFromField(post.images);
        const hashtagsArray = getArrayFromField(post.hashtags);
        
        return (
          <div key={post.id} className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(post.status)}`}>
                      <div className="flex items-center gap-1">
                        {isProcessing && <Loader2 className="w-3 h-3 animate-spin" />}
                        {getStatusText(post.status)}
                      </div>
                    </span>
                    {post.scheduledDate && (
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {format(new Date(post.scheduledDate), "d MMM yyyy 'a las' HH:mm", { locale: es })}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{post.prompt}</h3>
                  
                  {isProcessing && (
                    <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-3 mb-4">
                      <div className="flex items-center gap-2 text-yellow-200">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm font-medium">
                          La IA está trabajando en tu post...
                        </span>
                      </div>
                      <p className="text-xs text-yellow-300 mt-1">
                        Generando imagen y contenido. Esto puede tardar 1-2 minutos.
                      </p>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => onDeletePost(post.id)}
                  className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-900/20 transition-colors"
                  title="Eliminar post"
                  disabled={isProcessing}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              {/* Imágenes */}
              {imagesArray.length > 0 && (
                <div className="mb-4">
                  <div className={`grid gap-2 ${imagesArray.length === 1 ? 'grid-cols-1' : 'grid-cols-2 lg:grid-cols-3'}`}>
                    {imagesArray.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image}
                          alt={`Post image ${index + 1}`}
                          className="w-full h-48 object-cover rounded-lg border border-gray-600"
                          onError={(e) => {
                            // Fallback si la imagen no carga
                            (e.target as HTMLImageElement).src = '/api/placeholder/300/200';
                          }}
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded-lg transition-all duration-200 flex items-center justify-center">
                          <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Descripción */}
              {post.description && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-300 mb-2">Descripción:</h4>
                  <p className="text-gray-200 text-sm leading-relaxed bg-gray-700/50 p-3 rounded-lg">
                    {post.description}
                  </p>
                </div>
              )}

              {/* Hashtags */}
              {hashtagsArray.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-1">
                    <Hash className="w-4 h-4" />
                    Hashtags ({hashtagsArray.length}):
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {hashtagsArray.map((hashtag, index) => (
                      <span
                        key={index}
                        className="bg-blue-900/50 text-blue-200 border border-blue-700/50 px-3 py-1 rounded-full text-sm font-medium"
                      >
                        #{hashtag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Metadatos */}
              <div className="grid md:grid-cols-3 gap-4 pt-4 border-t border-gray-700">
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <Users className="w-4 h-4" />
                  <span className="capitalize">{post.tone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <Users className="w-4 h-4" />
                  <span>{post.audience}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <Palette className="w-4 h-4" />
                  <span className="capitalize">{post.imageType}</span>
                </div>
              </div>

              {/* Fecha de creación */}
              <div className="mt-4 pt-4 border-t border-gray-700">
                <p className="text-xs text-gray-400">
                  Creado el {format(new Date(post.createdAt), "d MMM yyyy 'a las' HH:mm", { locale: es })}
                  {post.publishedAt && (
                    <span className="ml-4">
                      Publicado el {format(new Date(post.publishedAt), "d MMM yyyy 'a las' HH:mm", { locale: es })}
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PostList;