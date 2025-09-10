import type { VercelRequest, VercelResponse } from '@vercel/node';
import { storage } from '../../server/storage';
import { updateTaskSchema } from '../../shared/schema';
import { z } from 'zod';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { method, query } = req;
  const id = query.id as string;

  if (!id) {
    return res.status(400).json({ error: 'Task ID is required' });
  }

  try {
    switch (method) {
      case 'GET':
        // Get single task by ID
        const task = await storage.getTask(id);
        if (!task) {
          return res.status(404).json({ error: 'Task not found' });
        }
        return res.status(200).json(task);

      case 'PUT':
        // Update task
        try {
          const validatedData = updateTaskSchema.parse(req.body);
          const updatedTask = await storage.updateTask(id, validatedData);
          
          if (!updatedTask) {
            return res.status(404).json({ error: 'Task not found' });
          }
          
          return res.status(200).json(updatedTask);
        } catch (error) {
          if (error instanceof z.ZodError) {
            return res.status(400).json({
              error: 'Invalid task data',
              details: error.errors
            });
          }
          throw error;
        }

      case 'DELETE':
        // Delete task
        const deleted = await storage.deleteTask(id);
        if (!deleted) {
          return res.status(404).json({ error: 'Task not found' });
        }
        return res.status(204).end();

      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${method} not allowed` });
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}