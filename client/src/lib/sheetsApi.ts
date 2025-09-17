// Google Sheets API Integration
// Replace YOUR_GOOGLE_APPS_SCRIPT_URL with the URL you copied from Google Apps Script
const SHEETS_API_URL = 'https://script.google.com/macros/s/AKfycby_AcaVlw4zWwFhLhKi1D5byBwgST3_fKSC67n2FkqBhWc29lerjUT8T-YkfJPB8O-5/exec';

export const sheetsApiRequest = async (action: string, data?: any) => {
  try {
    const response = await fetch(SHEETS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action, data }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (result.error) {
      throw new Error(result.error);
    }

    return result;
  } catch (error) {
    console.error('Google Sheets API Error:', error);
    throw error;
  }
};

// Specific API functions for your app
export const sheetsHabitsApi = {
  getAll: () => sheetsApiRequest('GET_HABITS'),
  create: (habit: any) => sheetsApiRequest('CREATE_HABIT', habit),
  update: (habit: any) => sheetsApiRequest('UPDATE_HABIT', habit),
  delete: (id: string) => sheetsApiRequest('DELETE_HABIT', { id }),
};

export const sheetsEntriesApi = {
  getAll: () => sheetsApiRequest('GET_ENTRIES'),
  create: (entry: any) => sheetsApiRequest('CREATE_ENTRY', entry),
  update: (entry: any) => sheetsApiRequest('UPDATE_ENTRY', entry),
};