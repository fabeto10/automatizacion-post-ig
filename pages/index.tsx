import React, { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import axios from 'axios';
import { Instagram, Loader2, RefreshCw } from 'lucide-react';
import PostForm from '../components/PostForm';
import PostList from '../components/PostList';
import LogsPanel from '../components/LogsPanel';
import { InstagramPost, PostFormData } from '../types/post';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'error' | 'warning';
  message: string;
  details?: string;
}

export default function Home() {
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [showLogs, setShowLogs] = useState(false);
  const [processingPosts, setProcessingPosts] = useState<string[]>([]);

  // Función para agregar logs
  const addLog = useCallback((level: LogEntry['level'], message: string, details?: string) => {
    const newLog: LogEntry = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      level,
      message,
      details,
    };
    setLogs(prev => [...prev, newLog]);
  }, []);

  // Función para cargar posts
  const loadPosts = useCallback(async () => {
    try {
      setIsRefreshing(true);
      addLog('info', 'Cargando posts...');
      
      const response = await axios.get('/api/posts');
      const newPosts = response.data;
      
      // Solo actualizar si hay cambios reales para evitar re-renders innecesarios
      setPosts(prevPosts => {
        const hasChanges = JSON.stringify(prevPosts) !== JSON.stringify(newPosts);
        if (hasChanges) {
          addLog('info', `Posts actualizados: ${newPosts.length} encontrados`);
        }
        return hasChanges ? newPosts : prevPosts;
      });
      
    } catch (error) {
      console.error('Error loading posts:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      addLog('error', 'Error al cargar posts', errorMessage);
    } finally {
      setIsRefreshing(false);
    }
  }, [addLog]);

  // Cargar posts al inicio y cada 5 segundos
  useEffect(() => {
    loadPosts();
    
    // Polling para actualizaciones automáticas cada 5 segundos
    const interval = setInterval(loadPosts, 5000);
    
    return () => clearInterval(interval);
  }, [loadPosts]);

  const handleSubmitPost = async (formData: PostFormData) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    addLog('info', `Iniciando creación ${formData.isImmediate ? 'inmediata' : 'programada'} del post...`);

    try {
      // Crear post en la base de datos
      const newPost: InstagramPost = {
        id: Date.now().toString(),
        prompt: formData.prompt,
        description: '',
        hashtags: [],
        tone: formData.tone,
        audience: formData.audience,
        imageType: formData.imageType,
        images: [],
        scheduledDate: formData.scheduledDate || undefined,
        status: 'draft',
        createdAt: new Date().toISOString(),
      };

      addLog('info', 'Guardando post en base de datos...');
      
      const savedPost = await axios.post('/api/posts', {
        ...newPost,
        hashtags: JSON.stringify(newPost.hashtags),
        images: JSON.stringify(newPost.images),
      }).then(res => res.data);

      // Actualizar la lista local inmediatamente
      setPosts(prev => [savedPost, ...prev]);
      addLog('success', 'Post guardado en base de datos');

      if (formData.isImmediate) {
        setProcessingPosts(prev => [...prev, savedPost.id]);
        addLog('info', 'Iniciando generación de contenido e imagen...');

        try {
          // Generar contenido
          await axios.post('/api/generate/content', {
            prompt: formData.prompt,
            tone: formData.tone,
            audience: formData.audience,
            hashtagCount: formData.hashtagCount,
            postId: savedPost.id
          });
          
          // Recargar posts para ver el cambio de estado
          await loadPosts();
          addLog('success', 'Contenido generado exitosamente');

          // Generar imagen
          await axios.post('/api/generate/image', {
            prompt: formData.prompt,
            imageType: formData.imageType,
            postId: savedPost.id
          });
          
          // Recargar posts para ver el cambio de estado
          await loadPosts();
          addLog('success', 'Imagen generada exitosamente');

          // Remover de processing posts
          setProcessingPosts(prev => prev.filter(id => id !== savedPost.id));
          
          addLog('success', 'Post generado exitosamente con IA!');
          setSuccess('¡Post generado exitosamente con IA!');

        } catch (apiError: any) {
          console.error('API Error:', apiError);
          const errorDetails = apiError.response?.data?.details || apiError.message;
          addLog('error', 'Error en la generación', errorDetails);
          setError(`Error al generar: ${errorDetails}`);
          
          // Actualizar el estado local a fallido
          setPosts(prev => prev.map(p => 
            p.id === savedPost.id ? {...p, status: 'failed'} : p
          ));
          
          // Remover de processing posts incluso si falla
          setProcessingPosts(prev => prev.filter(id => id !== savedPost.id));
          
          // Forzar recarga para asegurar consistencia
          await loadPosts();
        }
      } else {
        // Programado - actualizar estado
        await axios.put(`/api/posts/${savedPost.id}`, {
          status: 'scheduled'
        });
        
        // Actualizar estado local
        setPosts(prev => prev.map(p => 
          p.id === savedPost.id ? {...p, status: 'scheduled'} : p
        ));

        addLog('success', 'Post programado exitosamente');
        setSuccess('Post programado exitosamente');
        
        // Recargar para asegurar consistencia
        await loadPosts();
      }

    } catch (error: any) {
      console.error('Error submitting post:', error);
      const errorMessage = 'Error al procesar el post';
      const errorDetails = error.response?.data?.details || error.message;
      
      setError(errorMessage);
      addLog('error', errorMessage, errorDetails);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      addLog('info', 'Eliminando post...');
      await axios.delete(`/api/posts?id=${id}`);
      
      // Actualizar lista local inmediatamente
      setPosts(prev => prev.filter(post => post.id !== id));
      
      setSuccess('Post eliminado exitosamente');
      addLog('success', 'Post eliminado correctamente');
      
      // Recargar para asegurar consistencia
      await loadPosts();
    } catch (error: any) {
      console.error('Error deleting post:', error);
      const errorMessage = 'Error al eliminar el post';
      const errorDetails = error.response?.data?.details || error.message;
      
      setError(errorMessage);
      addLog('error', errorMessage, errorDetails);
    }
  };

  const clearLogs = () => {
    setLogs([]);
    addLog('info', 'Logs limpiados');
  };

  // Limpiar mensajes después de 5 segundos
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccess(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  return (
    <>
      <Head>
        <title>Instagram Scheduler - Programador de Posts</title>
        <meta name="description" content="Programa y genera posts de Instagram con IA" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gray-900">
        {/* Header */}
        <header className="bg-gray-800 shadow-sm border-b border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-lg">
                  <Instagram className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Instagram Scheduler</h1>
                  <p className="text-sm text-gray-300">Programa tus posts con IA</p>
                </div>
              </div>
              
              <button
                onClick={loadPosts}
                disabled={isRefreshing}
                className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Actualizando...' : 'Actualizar'}
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Mensajes de estado */}
          {error && (
            <div className="mb-6 bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg">
              <p className="font-medium">Error:</p>
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 bg-green-900/50 border border-green-700 text-green-200 px-4 py-3 rounded-lg">
              <p className="font-medium">¡Éxito!</p>
              <p>{success}</p>
            </div>
          )}

          {/* Indicador de carga global */}
          {(isLoading || processingPosts.length > 0) && (
            <div className="fixed top-4 right-4 bg-gray-800 border border-gray-600 shadow-lg rounded-lg p-4 z-40">
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
                <div className="text-white">
                  <span className="text-sm font-medium">
                    {isLoading ? 'Enviando...' : 'IA trabajando...'}
                  </span>
                  {processingPosts.length > 0 && (
                    <p className="text-xs text-gray-400">
                      {processingPosts.length} post(s) en proceso
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Formulario */}
          <PostForm onSubmit={handleSubmitPost} isLoading={isLoading} />

          {/* Lista de Posts */}
          <PostList 
            posts={posts} 
            onDeletePost={handleDeletePost}
            processingPosts={processingPosts}
          />
        </main>

        {/* Panel de Logs */}
        <LogsPanel
          logs={logs}
          isVisible={showLogs}
          onToggle={() => setShowLogs(!showLogs)}
          onClear={clearLogs}
        />

        {/* Footer */}
        <footer className="bg-gray-800 border-t border-gray-700 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <p className="text-center text-sm text-gray-400">
              Instagram Scheduler - Creado con Next.js y OpenAI
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}