import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/database'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { method } = req

  switch (method) {
    case 'GET':
      try {
        const posts = await prisma.instagramPost.findMany({
          orderBy: { createdAt: 'desc' }
        })

        // Parsear los campos JSON
        const parsedPosts = posts.map((post:any) => ({
          ...post,
          hashtags: JSON.parse(post.hashtags || '[]'),
          images: JSON.parse(post.images || '[]'),
        }))

        res.status(200).json(parsedPosts)
      } catch (error) {
        console.error('Error fetching posts:', error)
        res.status(500).json({ error: 'Error fetching posts' })
      }
      break

    case 'POST':
      try {
        const { hashtags, images, ...rest } = req.body

        const post = await prisma.instagramPost.create({
          data: {
            ...rest,
            hashtags: JSON.stringify(hashtags || []),
            images: JSON.stringify(images || []),
          }
        })

        // Devolver el post con los arrays parseados
        res.status(201).json({
          ...post,
          hashtags: JSON.parse(post.hashtags),
          images: JSON.parse(post.images),
        })
      } catch (error) {
        console.error('Error creating post:', error)
        res.status(500).json({ error: 'Error creating post' })
      }
      break

    default:
      res.setHeader('Allow', ['GET', 'POST'])
      res.status(405).end(`Method ${method} Not Allowed`)
  }
}