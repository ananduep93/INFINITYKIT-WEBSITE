import { supabase } from './supabase';

const DEBOUNCE_DELAY = 1000;
const debounceTimers: Record<string, NodeJS.Timeout> = {};

// Unified Casing & Path Mapping Dictionary
export const PATH_MAP: Record<string, string> = {
  quicknotes: 'notes',
  quickNotes: 'notes',
  notes: 'notes',
  todolist: 'todos',
  todos: 'todos',
  infinityKitExpenseDB: 'expenses',
  expenses: 'expenses',
  infinityKitSettings: 'settings',
  settings: 'settings',
  aichatbot_history: 'aiChats',
  aiChats: 'aiChats',
  savedPasswords: 'passwords',
  passwords: 'passwords',
  ik_vault_v1: 'passwords',
  ik_vault_pin_hash: 'passwords_hash',
  infinitykit_daily_planner: 'dailyPlanner',
  dailyPlanner: 'dailyPlanner',
  infinitykit_calendar_events: 'calendarEvents',
  calendarEvents: 'calendarEvents',
  infinitykit_notifications: 'notifications',
  notifications: 'notifications',
  infinitykit_custom_prompts_men: 'customPromptsMen',
  infinitykit_custom_prompts_women: 'customPromptsWomen',
  infinitykit_surveys: 'surveys',
  surveys: 'surveys',
  infinitykit_activity_history: 'activity_history'
};

async function getSupabaseUserId(): Promise<string | null> {
  if (typeof window !== 'undefined') {
    const sessionStr = localStorage.getItem('supabaseSession');
    if (sessionStr) {
      try {
        const session = JSON.parse(sessionStr);
        if (session?.user?.id) return session.user.id;
      } catch (e) {}
    }
  }
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) return session.user.id;
  } catch (e) {}
  return null;
}

export const syncService = {
  async getData(toolName: string, forceCloud = false): Promise<any> {
    if (typeof window === 'undefined') return null;
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    if (isLoggedIn) {
      try {
        if (forceCloud || !localStorage.getItem(toolName)) {
          const sbUserId = await getSupabaseUserId();
          if (sbUserId) {
            const targetCol = PATH_MAP[toolName] || toolName;
            const { data: sbData, error } = await supabase
              .from('user_data')
              .select('data')
              .eq('user_id', sbUserId)
              .eq('tool_name', targetCol)
              .maybeSingle();

            if (!error && sbData) {
              localStorage.setItem(toolName, JSON.stringify(sbData.data));
              return sbData.data;
            }
          }
        }
      } catch (error) {
        console.error(`Error fetching cloud data for ${toolName}:`, error);
      }
    }

    const localData = localStorage.getItem(toolName);
    return localData ? JSON.parse(localData) : null;
  },

  async saveData(toolName: string, data: any): Promise<void> {
    if (typeof window === 'undefined') return;
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    // Store locally first
    localStorage.setItem(toolName, JSON.stringify(data));

    if (isLoggedIn) {
      if (debounceTimers[toolName]) {
        clearTimeout(debounceTimers[toolName]);
      }

      debounceTimers[toolName] = setTimeout(async () => {
        const targetCol = PATH_MAP[toolName] || toolName;
        try {
          const sbUserId = await getSupabaseUserId();
          if (sbUserId) {
            const { error: sbError } = await supabase
              .from('user_data')
              .upsert({
                user_id: sbUserId,
                tool_name: targetCol,
                data: data,
                updated_at: new Date().toISOString()
              });

            if (sbError) {
              console.error(`[Supabase sync Error] Failed to save "${toolName}":`, sbError.message);
            } else {
              console.log(`Synced ${toolName} to Supabase.`);
            }
          }
        } catch (error) {
          console.error(`Error syncing ${toolName} to cloud:`, error);
        }
      }, DEBOUNCE_DELAY);
    } else {
      window.dispatchEvent(new CustomEvent('showSignInPrompt', {
        detail: {
          title: 'Cloud Sync Disabled',
          message: 'Sign in to back up your progress across devices!'
        }
      }));
    }
  },

  async saveFavorite(toolId: string, isFavorite: boolean): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      const sbUserId = await getSupabaseUserId();
      if (!sbUserId) return;

      if (isFavorite) {
        await supabase
          .from('user_favorites')
          .upsert({
            user_id: sbUserId,
            tool_id: toolId,
            saved_at: new Date().toISOString()
          });
      } else {
        await supabase
          .from('user_favorites')
          .delete()
          .eq('user_id', sbUserId)
          .eq('tool_id', toolId);
      }
    } catch (error) {
      console.error('Error syncing favorite:', error);
    }
  },

  async getFavorites(): Promise<string[]> {
    if (typeof window === 'undefined') return [];

    try {
      const sbUserId = await getSupabaseUserId();
      if (sbUserId) {
        const { data, error } = await supabase
          .from('user_favorites')
          .select('tool_id')
          .eq('user_id', sbUserId);
          
        if (!error && data) {
          return data.map(item => item.tool_id);
        }
      }
      return [];
    } catch (error) {
      console.error('Error fetching favorites:', error);
      return [];
    }
  },

  async addToHistory(toolId: string): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      const sbUserId = await getSupabaseUserId();
      if (sbUserId) {
        await supabase
          .from('tool_usage')
          .upsert({
            user_id: sbUserId,
            tool_id: toolId,
            last_accessed: new Date().toISOString()
          });
      }
    } catch (error) {
      console.error('Error syncing history:', error);
    }
  },

  async syncLocalToCloud(): Promise<void> {
    if (typeof window === 'undefined') return;

    console.log('Starting local -> cloud sync...');
    const sbUserId = await getSupabaseUserId();
    if (!sbUserId) return;

    const toolKeys = [
      'todolist', 'todos', 'savedPasswords', 'quicknotes', 'quickNotes',
      'infinityKitExpenseDB', 'infinityKitSettings', 'recentSearches',
      'budget', 'dailyPlanner', 'medreminders', 'medicineReminders',
      'reminderAlerts', 'examMarks', 'aichatbot_history',
      'infinitykit_daily_planner', 'infinitykit_calendar_events',
      'infinitykit_notifications', 'ik_vault_v1', 'ik_vault_pin_hash',
      'infinitykit_custom_prompts_men', 'infinitykit_custom_prompts_women',
      'infinitykit_surveys', 'infinitykit_activity_history'
    ];

    for (const key of toolKeys) {
      const localData = localStorage.getItem(key);
      if (localData) {
        try {
          const data = JSON.parse(localData);
          const targetCol = PATH_MAP[key] || key;
          
          await supabase
            .from('user_data')
            .upsert({
              user_id: sbUserId,
              tool_name: targetCol,
              data: data,
              updated_at: new Date().toISOString()
            });
        } catch (e) {}
      }
    }

    try {
      const localFavs = JSON.parse(localStorage.getItem('favorites') || '[]');
      for (const toolId of localFavs) {
        await this.saveFavorite(toolId, true);
      }
    } catch (e) {}
  },

  async syncCloudToLocal(): Promise<void> {
    if (typeof window === 'undefined') return;

    console.log('Starting cloud -> local sync...');
    const sbUserId = await getSupabaseUserId();
    if (!sbUserId) return;

    const toolKeys = [
      'todolist', 'todos', 'savedPasswords', 'quicknotes', 'quickNotes',
      'infinityKitExpenseDB', 'infinityKitSettings', 'recentSearches',
      'budget', 'dailyPlanner', 'medreminders', 'medicineReminders',
      'reminderAlerts', 'examMarks', 'aichatbot_history',
      'infinitykit_daily_planner', 'infinitykit_calendar_events',
      'infinitykit_notifications', 'ik_vault_v1', 'ik_vault_pin_hash',
      'infinitykit_custom_prompts_men', 'infinitykit_custom_prompts_women',
      'infinitykit_surveys', 'infinitykit_activity_history'
    ];

    for (const key of toolKeys) {
      await this.getData(key, true);
    }

    const cloudFavs = await this.getFavorites();
    localStorage.setItem('favorites', JSON.stringify(cloudFavs));

    try {
      const { data, error } = await supabase
        .from('tool_usage')
        .select('tool_id, last_accessed')
        .eq('user_id', sbUserId)
        .order('last_accessed', { ascending: false })
        .limit(15);

      if (!error && data) {
        const history = data.map(item => ({
          id: item.tool_id,
          name: item.tool_id,
          time: item.last_accessed
        }));
        localStorage.setItem('recentTools', JSON.stringify(history));
      }
    } catch (e) {
      console.warn('History sync failed:', e);
    }

    console.log('Background sync complete.');
    window.dispatchEvent(new CustomEvent('infinityKitDataSynced'));
  },

  async logActivity(toolName: string, actionDescription: string): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem('infinitykit_activity_history');
      let history = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(history)) history = [];

      const newActivity = {
        id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: toolName,
        time: 'Just now',
        timestamp: new Date().toISOString(),
        action: actionDescription
      };

      history = [newActivity, ...history].slice(0, 50);
      await this.saveData('infinitykit_activity_history', history);
    } catch (e) {
      console.error('Failed to log activity:', e);
    }
  }
};

export default syncService;
