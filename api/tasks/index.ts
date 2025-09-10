import type { VercelRequest, VercelResponse } from '@vercel/node';
import { storage } from '../../server/storage';
import { insertTaskSchema } from '../../shared/schema';
import { z } from 'zod';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { method } = req;

  try {
    switch (method) {
      case 'GET':
        // Get all tasks
        const tasks = await storage.getAllTasks();
        return res.status(200).json(tasks);

      case 'POST':
        // Create new task
        try {
          const validatedData = insertTaskSchema.parse(req.body);
          const task = await storage.createTask(validatedData);
          return res.status(201).json(task);
        } catch (error) {
          if (error instanceof z.ZodError) {
            return res.status(400).json({
              error: 'Invalid task data',
              details: error.errors
            });
          }
          throw error;
        }

      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({ error: `Method ${method} not allowed` });
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}