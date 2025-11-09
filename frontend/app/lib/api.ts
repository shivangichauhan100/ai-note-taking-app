// Mock API implementation for development

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Note {
  id: number;
  title: string;
  content: string;
  summary?: string;
  tags?: string[];
  userId: number;
  isAiImproved: boolean;
  createdAt: string;
  updatedAt: string;
}

// Mock data - using let so we can modify it
let mockNotes: Note[] = [
  {
    id: 1,
    title: 'Welcome to AI Notes! 🚀',
    content: 'This is your first note in the AI Notes app. You can create, edit, and delete notes. Try the AI features to generate summaries, improve your writing, and create automatic tags! The app uses advanced AI to help you write better and organize your thoughts.',
    summary: 'Introduction to AI Notes app features and capabilities for smart note-taking',
    tags: ['welcome', 'introduction', 'features', 'ai'],
    userId: 1,
    isAiImproved: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: 'Project Meeting Notes',
    content: 'Discussed the new project timeline and deliverables. Key points: 1) Design phase completion by next Friday 2) Development sprint starts Monday 3) Need to coordinate with marketing team 4) Client demo scheduled for next month.',
    userId: 1,
    isAiImproved: false,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 3,
    title: 'Learning Resources',
    content: 'Useful resources for web development: React documentation, Tailwind CSS, Next.js guides, TypeScript handbook. Also bookmark: MDN Web Docs, Stack Overflow, GitHub repositories for best practices.',
    tags: ['learning', 'resources', 'web-development'],
    userId: 1,
    isAiImproved: false,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

export const authAPI = {
  register: async (data: { name: string; email: string; password: string }) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return { 
      data: { 
        message: 'User created successfully', 
        token: 'mock-jwt-token-' + Date.now(), 
        user: { 
          id: Date.now(), 
          name: data.name, 
          email: data.email 
        } 
      }
    };
  },
  
  login: async (data: { email: string; password: string }) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return { 
      data: { 
        message: 'Login successful', 
        token: 'mock-jwt-token-' + Date.now(), 
        user: { 
          id: 1, 
          name: data.email.split('@')[0], 
          email: data.email 
        } 
      }
    };
  },
};

export const notesAPI = {
  getAll: async (search?: string) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let notes = [...mockNotes];
    if (search) {
      const searchLower = search.toLowerCase();
      notes = mockNotes.filter(note => 
        note.title.toLowerCase().includes(searchLower) ||
        note.content.toLowerCase().includes(searchLower) ||
        note.tags?.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }
    return { data: { notes } };
  },
  
  getById: async (id: number) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const note = mockNotes.find(n => n.id === id);
    if (!note) throw new Error('Note not found');
    return { data: { note } };
  },
  
  create: async (data: { title: string; content: string }) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const newNote: Note = {
      id: Math.max(...mockNotes.map(n => n.id), 0) + 1,
      ...data,
      userId: 1,
      isAiImproved: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockNotes.unshift(newNote); // Add to beginning
    return { data: { message: 'Note created successfully', note: newNote } };
  },
  
  update: async (id: number, data: { title: string; content: string }) => {
    await new Promise(resolve => setTimeout(resolve, 600));
    const noteIndex = mockNotes.findIndex(n => n.id === id);
    if (noteIndex === -1) throw new Error('Note not found');
    
    mockNotes[noteIndex] = { 
      ...mockNotes[noteIndex], 
      ...data, 
      updatedAt: new Date().toISOString() 
    };
    return { data: { message: 'Note updated successfully', note: mockNotes[noteIndex] } };
  },
  
  delete: async (id: number) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const noteIndex = mockNotes.findIndex(n => n.id === id);
    if (noteIndex === -1) throw new Error('Note not found');
    
    mockNotes.splice(noteIndex, 1);
    return { data: { message: 'Note deleted successfully' } };
  },
};

export const aiAPI = {
  generateSummary: async (noteId: number) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const note = mockNotes.find(n => n.id === noteId);
    if (!note) throw new Error('Note not found');
    
    const summary = `AI-generated summary: This note discusses "${note.title}". The content covers key points that would be summarized by our AI engine in a real implementation.`;
    
    // Update the note with summary
    const noteIndex = mockNotes.findIndex(n => n.id === noteId);
    mockNotes[noteIndex].summary = summary;
    
    return { data: { summary } };
  },
  
  improveContent: async (noteId: number) => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const note = mockNotes.find(n => n.id === noteId);
    if (!note) throw new Error('Note not found');
    
    const improvedContent = `[AI-ENHANCED VERSION]\n\n${note.content}\n\n---\n\nThis content has been improved by AI for better clarity, grammar, and readability while maintaining the original meaning and intent. The enhanced version would feature improved sentence structure and better organization.`;
    
    return { data: { improvedContent } };
  },
  
  generateTags: async (noteId: number) => {
    await new Promise(resolve => setTimeout(resolve, 1200));
    const note = mockNotes.find(n => n.id === noteId);
    if (!note) throw new Error('Note not found');
    
    const tags = ['ai-generated', 'automated', 'smart-tags', 'categorized'];
    
    // Update the note with tags
    const noteIndex = mockNotes.findIndex(n => n.id === noteId);
    mockNotes[noteIndex].tags = tags;
    
    return { data: { tags } };
  },
};