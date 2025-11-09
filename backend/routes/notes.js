import { Hono } from 'hono';
import { db } from '../db/index.js';
import { notes } from '../db/schema.js';
import { eq, and, like } from 'drizzle-orm';
import { authMiddleware } from '../middleware/auth.js';
import { noteSchema } from '../validation/schemas.js';

export const noteRoutes = new Hono();

noteRoutes.use('*', authMiddleware);

noteRoutes.get('/', async (c) => {
  try {
    const user = c.get('user');
    const search = c.req.query('search') || '';

    const userNotes = await db
      .select()
      .from(notes)
      .where(
        and(
          eq(notes.userId, user.userId),
          search ? like(notes.title, `%${search}%`) : undefined
        )
      )
      .orderBy(notes.updatedAt);

    return c.json({ notes: userNotes });
  } catch (error) {
    return c.json({ error: 'Failed to fetch notes' }, 500);
  }
});

noteRoutes.get('/:id', async (c) => {
  try {
    const user = c.get('user');
    const id = parseInt(c.req.param('id'));

    const [note] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, user.userId)));

    if (!note) {
      return c.json({ error: 'Note not found' }, 404);
    }

    return c.json({ note });
  } catch (error) {
    return c.json({ error: 'Failed to fetch note' }, 500);
  }
});

noteRoutes.post('/', async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const { title, content } = noteSchema.parse(body);

    const [note] = await db
      .insert(notes)
      .values({
        title,
        content,
        userId: user.userId,
      })
      .returning();

    return c.json({ message: 'Note created successfully', note }, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: error.errors[0].message }, 400);
    }
    return c.json({ error: 'Failed to create note' }, 500);
  }
});

noteRoutes.put('/:id', async (c) => {
  try {
    const user = c.get('user');
    const id = parseInt(c.req.param('id'));
    const body = await c.req.json();
    const { title, content } = noteSchema.parse(body);

    const [note] = await db
      .update(notes)
      .set({ title, content, updatedAt: new Date() })
      .where(and(eq(notes.id, id), eq(notes.userId, user.userId)))
      .returning();

    if (!note) {
      return c.json({ error: 'Note not found' }, 404);
    }

    return c.json({ message: 'Note updated successfully', note });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: error.errors[0].message }, 400);
    }
    return c.json({ error: 'Failed to update note' }, 500);
  }
});

noteRoutes.delete('/:id', async (c) => {
  try {
    const user = c.get('user');
    const id = parseInt(c.req.param('id'));

    const [note] = await db
      .delete(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, user.userId)))
      .returning();

    if (!note) {
      return c.json({ error: 'Note not found' }, 404);
    }

    return c.json({ message: 'Note deleted successfully' });
  } catch (error) {
    return c.json({ error: 'Failed to delete note' }, 500);
  }
});