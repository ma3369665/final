const debounceTimers = {};
const lastSavedVersions = {};

export const syncStorage = {
  getItem: async (name) => {
    try {
      const response = await fetch(`/api/state/${name}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      
      // If the backend has no data yet, fallback to localStorage so we don't lose anything initially
      if (data === null) {
        const local = localStorage.getItem(name);
        if (local) {
          // Push local to backend to seed it
          await syncStorage.setItem(name, local);
          return local;
        }
        return null;
      }
      
      // Cache the version from backend to avoid re-saving the same thing immediately
      lastSavedVersions[name] = JSON.stringify(data);
      return JSON.stringify(data);
    } catch (error) {
      console.error('Error fetching state from backend, falling back to localStorage:', error);
      return localStorage.getItem(name);
    }
  },
  setItem: async (name, value) => {
    // Save locally first for instant persistence
    localStorage.setItem(name, value);

    // If the value hasn't changed since last backend save, skip
    if (lastSavedVersions[name] === value) return;

    // Debounce backend saves
    if (debounceTimers[name]) {
      clearTimeout(debounceTimers[name]);
    }

    debounceTimers[name] = setTimeout(async () => {
      try {
        const bodyStr = typeof value === 'string' ? value : JSON.stringify(value);
        
        const response = await fetch(`/api/state/${name}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: bodyStr,
        });

        if (response.ok) {
          lastSavedVersions[name] = value;
        } else {
          console.warn(`Failed to sync ${name} to backend: ${response.status}`);
        }
      } catch (error) {
        console.error(`Error saving ${name} to backend (will retry on next change):`, error);
      }
    }, 2000); // 2 second debounce
  },
  removeItem: async (name) => {
    try {
      localStorage.removeItem(name);
      if (debounceTimers[name]) clearTimeout(debounceTimers[name]);
      delete lastSavedVersions[name];
      
      await fetch(`/api/state/${name}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Error removing state from backend:', error);
    }
  },
};
