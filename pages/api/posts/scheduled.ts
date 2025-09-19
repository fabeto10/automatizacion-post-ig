import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/database';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const now = new Date();
    const scheduledPosts = await prisma.instagramPost.findMany({
      where: {
        status: 'scheduled',
        scheduledDate: {
          lte: now
        }
      }
    });

    // Parsear los campos JSON
    const parsedPosts = scheduledPosts.map((post: any) => ({
      ...post,
      hashtags: JSON.parse(post.hashtags || '[]'),
      images: JSON.parse(post.images || '[]'),
    }));

    res.status(200).json(parsedPosts);
  } catch (error: any) {
    console.error('Error fetching scheduled posts:', error);
    res.status(500).json({ error: 'Error fetching scheduled posts' });
  }
}