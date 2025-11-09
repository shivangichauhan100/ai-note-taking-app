import { Hono } from 'hono';
import { authMiddleware } from '../middleware/auth.js';
import { AIService } from '../services/aiService.js';
import { db } from '../db/index.js';
import { notes } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';

export const aiRoutes = new Hono();

aiRoutes.use('*', authMiddleware);

aiRoutes.post('/summary/:noteId', async (c) => {
  try {
    const user = c.get('user');
    const noteId = parseInt(c.req.param('noteId'));

    const [note] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.userId)));

    if (!note) {
      return c.json({ error: 'Note not found' }, 404);
    }

    const summary = await AIService.generateSummary(note.content);

    // Update note with summary
    await db
      .update(notes)
      .set({ summary })
      .where(eq(notes.id, noteId));

    return c.json({ summary });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

aiRoutes.post('/improve/:noteId', async (c) => {
  try {
    const user = c.get('user');
    const noteId = parseInt(c.req.param('noteId'));

    const [note] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.userId)));

    if (!note) {
      return c.json({ error: 'Note not found' }, 404);
    }

    const improvedContent = await AIService.improveContent(note.content);

    // Update note with improved content
    await db
      .update(notes)
      .set({ 
        content: improvedContent,
        isAiImproved: true 
      })
      .where(eq(notes.id, noteId));

    return c.json({ improvedContent });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

aiRoutes.post('/tags/:noteId', async (c) => {
  try {
    const user = c.get('user');
    const noteId = parseInt(c.req.param('noteId'));

    const [note] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.userId)));

    if (!note) {
      return c.json({ error: 'Note not found' }, 404);
    }

    const tags = await AIService.generateTags(note.content);

    // Update note with tags
    await db
      .update(notes)
      .set({ tags })
      .where(eq(notes.id, noteId));

    return c.json({ tags });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});