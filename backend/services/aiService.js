import { config } from 'dotenv';
config();

export class AIService {
  static async generateSummary(content) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful assistant that creates concise summaries. Keep summaries under 100 words.'
            },
            {
              role: 'user',
              content: `Please provide a concise summary of the following text:\n\n${content}`
            }
          ],
          max_tokens: 150,
          temperature: 0.3,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error?.message || 'AI service error');
      }

      return data.choices[0].message.content.trim();
    } catch (error) {
      console.error('AI Summary Error:', error);
      throw new Error('Failed to generate summary');
    }
  }

  static async improveContent(content) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a writing assistant that improves text for grammar, clarity, and readability while preserving the original meaning and style.'
            },
            {
              role: 'user',
              content: `Please improve the following text for grammar, clarity, and readability:\n\n${content}`
            }
          ],
          max_tokens: 2000,
          temperature: 0.4,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error?.message || 'AI service error');
      }

      return data.choices[0].message.content.trim();
    } catch (error) {
      console.error('AI Improve Error:', error);
      throw new Error('Failed to improve content');
    }
  }

  static async generateTags(content) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful assistant that generates relevant tags for text content. Return only comma-separated tags, no additional text.'
            },
            {
              role: 'user',
              content: `Generate 3-5 relevant tags for the following text. Return only comma-separated tags:\n\n${content}`
            }
          ],
          max_tokens: 100,
          temperature: 0.3,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error?.message || 'AI service error');
      }

      const tagsString = data.choices[0].message.content.trim();
      return tagsString.split(',').map(tag => tag.trim()).filter(tag => tag);
    } catch (error) {
      console.error('AI Tags Error:', error);
      throw new Error('Failed to generate tags');
    }
  }
}