import { NextApiRequest, NextApiResponse } from 'next';
import { generateImage } from '../../../lib/openai';
import { prisma } from '../../../lib/database';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt, imageType, postId } = req.body;

    // Validar parámetros requeridos
    if (!prompt || !postId) {
      return res.status(400).json({
        error: 'Missing required parameters: prompt and postId are required'
      });
    }

    // Generar imagen
    const imageUrl = await generateImage(prompt, imageType || 'realistic');

    // Actualizar el post en la base de datos
    await prisma.instagramPost.update({
      where: { id: postId },
      data: {
        images: JSON.stringify([imageUrl]),
        status: 'published',
        publishedAt: new Date()
      }
    });

    res.status(200).json({
      success: true,
      imageUrl
    });
  } catch (error: unknown) {
    console.error('Error in image generation:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    // Marcar como fallido en la base de datos
    try {
      await prisma.instagramPost.update({
        where: { id: req.body.postId },
        data: { 
          status: 'failed',
          description: `Error al generar imagen: ${errorMessage}`
        }
      });
    } catch (dbError) {
      console.error('Error updating post status:', dbError);
    }

    res.status(500).json({
      error: 'Failed to generate image',
      details: errorMessage,
      suggestion: 'Verifica tu API key de OpenAI y el formato del prompt'
    });
  }
}