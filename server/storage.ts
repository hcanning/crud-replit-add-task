import { tasks, type Task, type InsertTask, type UpdateTask } from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

// CRUD interface for Task operations
export interface IStorage {
  // Create
  createTask(task: InsertTask): Promise<Task>;
  
  // Read
  getAllTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  
  // Update
  updateTask(id: string, updates: UpdateTask): Promise<Task | undefined>;
  
  // Delete
  deleteTask(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db
      .insert(tasks)
      .values({
        ...insertTask,
        description: insertTask.description ?? null,
        completed: insertTask.completed ?? false,
      })
      .returning();
    return task;
  }

  async getAllTasks(): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .orderBy(desc(tasks.createdAt));
  }

  async getTask(id: string): Promise<Task | undefined> {
    const [task] = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id));
    return task || undefined;
  }

  async updateTask(id: string, updates: UpdateTask): Promise<Task | undefined> {
    const [updatedTask] = await db
      .update(tasks)
      .set({
        ...updates,
        updatedAt: sql`now()`,
      })
      .where(eq(tasks.id, id))
      .returning();
    
    return updatedTask || undefined;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await db
      .delete(tasks)
      .where(eq(tasks.id, id))
      .returning({ id: tasks.id });
    
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
