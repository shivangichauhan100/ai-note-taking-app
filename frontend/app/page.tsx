'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Note, notesAPI, aiAPI } from './lib/api';
import { NoteCard } from './components/NoteCard';
import { NoteEditor } from './components/NoteEditor';
import { SearchBar } from './components/SearchBar';
import { ThemeToggle } from './components/ThemeToggle';
import { Plus, LogOut, User, Bell, Settings, Database, Cpu, Zap, FileText } from 'lucide-react';

export default function HomePage() {
  const { user, logout, loading: authLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ total: 0, improved: 0, recent: 0 });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadNotes();
      calculateStats();
    }
  }, [isAuthenticated, user, searchTerm]);

  const loadNotes = async () => {
    try {
      setLoading(true);
      const response = await notesAPI.getAll(searchTerm);
      setNotes(response.data.notes);
      calculateStats(response.data.notes);
    } catch (error) {
      console.error('Failed to load notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (notesData?: Note[]) => {
    const notesToCalculate = notesData || notes;
    const total = notesToCalculate.length;
    const improved = notesToCalculate.filter(note => note.isAiImproved).length;
    const recent = notesToCalculate.filter(note => {
      const noteDate = new Date(note.updatedAt);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return noteDate > weekAgo;
    }).length;

    setStats({ total, improved, recent });
  };

  const handleCreateNote = () => {
    setEditingNote(null);
    setShowEditor(true);
  };

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    setShowEditor(true);
  };

  const handleSaveNote = async (data: { title: string; content: string }) => {
    setSaving(true);
    try {
      if (editingNote) {
        await notesAPI.update(editingNote.id, data);
      } else {
        await notesAPI.create(data);
      }
      setShowEditor(false);
      setEditingNote(null);
      await loadNotes();
    } catch (error) {
      console.error('Failed to save note:', error);
      alert('Failed to save note. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (id: number) => {
    if (confirm('Are you sure you want to delete this note?')) {
      try {
        await notesAPI.delete(id);
        await loadNotes();
      } catch (error) {
        console.error('Failed to delete note:', error);
        alert('Failed to delete note. Please try again.');
      }
    }
  };

  const handleAIAction = async (noteId: number, action: string) => {
    try {
      setLoading(true);
      switch (action) {
        case 'summary':
          await aiAPI.generateSummary(noteId);
          break;
        case 'improve':
          await aiAPI.improveContent(noteId);
          break;
        case 'tags':
          await aiAPI.generateTags(noteId);
          break;
      }
      await loadNotes();
    } catch (error: any) {
      console.error('AI action failed:', error);
      alert(error.response?.data?.error || 'AI action failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditorAIAction = async (action: string) => {
    if (!editingNote) return;
    
    try {
      setSaving(true);
      switch (action) {
        case 'improve':
          const improveResponse = await aiAPI.improveContent(editingNote.id);
          setEditingNote({
            ...editingNote,
            content: improveResponse.data.improvedContent,
            isAiImproved: true
          });
          break;
        case 'tags':
          await aiAPI.generateTags(editingNote.id);
          // Reload notes to show updated tags
          await loadNotes();
          break;
      }
    } catch (error: any) {
      console.error('AI action failed:', error);
      alert(error.response?.data?.error || 'AI action failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/10 dark:to-purple-900/10">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated (handled by useEffect)
  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/10 dark:to-purple-900/10">
      {/* Enhanced Header */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Brand */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    AI Notes
                  </h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400 -mt-1">
                    Smart Note-Taking Assistant
                  </p>
                </div>
              </div>
              
              {/* Stats */}
              <div className="hidden md:flex items-center gap-6 ml-8 pl-8 border-l border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900 dark:text-white">{stats.total}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Total</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-green-600 dark:text-green-400">{stats.improved}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Enhanced</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">{stats.recent}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Recent</div>
                </div>
              </div>
            </div>
            
            {/* Search Bar */}
            <div className="flex-1 max-w-2xl mx-8">
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Search notes, tags, or content..."
              />
            </div>
            
            {/* User Actions */}
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors relative">
                <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-gray-900" />
              </button>
              
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
                <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
              
              <ThemeToggle />
              
              <div className="flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-gray-700">
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {user?.name || 'User'}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {user?.email || 'user@example.com'}
                  </div>
                </div>
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  {(user?.name?.charAt(0) || 'U').toUpperCase()}
                </div>
                
                <button
                  onClick={logout}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8 animate-fadeIn">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">
                  Welcome back, {user?.name || 'there'}! 👋
                </h2>
                <p className="text-blue-100 opacity-90">
                  {stats.total === 0 
                    ? "Let's create your first AI-powered note!"
                    : `You have ${stats.total} notes. ${stats.improved > 0 ? `${stats.improved} of them are AI-enhanced.` : 'Try the AI features to enhance them!'}`
                  }
                </p>
              </div>
              <div className="hidden md:flex items-center gap-4">
                <div className="text-center p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                  <Cpu className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-sm">AI Powered</div>
                </div>
                <div className="text-center p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                  <Database className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-sm">Secure Storage</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="flex items-center justify-between mb-8 animate-fadeIn" style={{animationDelay: '0.1s'}}>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Your Notes
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {searchTerm ? `Searching for "${searchTerm}"` : 'All your notes in one place'}
            </p>
          </div>
          
          <button
            onClick={handleCreateNote}
            className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
          >
            <div className="p-1 bg-white/20 rounded-lg group-hover:scale-110 transition-transform">
              <Plus className="w-5 h-5" />
            </div>
            <span className="font-semibold">New Note</span>
          </button>
        </div>

        {/* Notes Grid */}
        {showEditor ? (
          <NoteEditor
            note={editingNote || undefined}
            onSave={handleSaveNote}
            onCancel={() => {
              setShowEditor(false);
              setEditingNote(null);
            }}
            onAIAction={handleEditorAIAction}
            loading={saving}
          />
        ) : (
          <>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            ) : notes.length === 0 ? (
              <div className="text-center py-16 animate-fadeIn">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center">
                  <FileText className="w-10 h-10 text-gray-400 dark:text-gray-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {searchTerm ? 'No notes found' : 'No notes yet'}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
                  {searchTerm 
                    ? `No notes matching "${searchTerm}" were found. Try different keywords.`
                    : 'Get started by creating your first AI-powered note!'
                  }
                </p>
                {!searchTerm && (
                  <button
                    onClick={handleCreateNote}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 hover:scale-105"
                  >
                    <Plus className="w-5 h-5" />
                    Create Your First Note
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn" style={{animationDelay: '0.2s'}}>
                {notes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onEdit={handleEditNote}
                    onDelete={handleDeleteNote}
                    onAIAction={handleAIAction}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}