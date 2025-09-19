import { NextApiRequest, NextApiResponse } from 'next';
import { generateContent } from '../../../lib/openai';
import { prisma } from '../../../lib/database';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt, tone, audience, hashtagCount, postId } = req.body;

    // Validar parámetros requeridos
    if (!prompt || !postId) {
      return res.status(400).json({
        error: 'Missing required parameters: prompt and postId are required'
      });
    }

    // Generar contenido
    const content = await generateContent(
      prompt, 
      tone || 'friendly', 
      audience || 'general', 
      hashtagCount || 5
    );

    // Actualizar el post en la base de datos
    await prisma.instagramPost.update({
      where: { id: postId },
      data: {
        description: content.description,
        hashtags: JSON.stringify(content.hashtags),
        status: 'processing'
      }
    });

    res.status(200).json({
      success: true,
      content
    });
    
  } catch (error: unknown) {
    console.error('Error in content generation API:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    // Intentar actualizar el post como fallido
    try {
      if (req.body.postId) {
        await prisma.instagramPost.update({
          where: { id: req.body.postId },
          data: { 
            status: 'failed',
            description: `Error al generar contenido: ${errorMessage}`
          }
        });
      }
    } catch (dbError) {
      console.error('Error updating post status:', dbError);
    }

    res.status(500).json({
      error: 'Failed to generate content',
      details: errorMessage,
      suggestion: 'Verifica tu API key de OpenAI y el formato del prompt'
    });
  }
}