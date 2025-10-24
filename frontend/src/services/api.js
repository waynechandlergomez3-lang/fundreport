const API_BASE_URL = 'http://localhost:5000/api';

function authHeaders() {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export const api = {
    // Analytics Dashboard
    getAnalyticsData: async () => {
        console.log('[API] GET /admin/dashboard - start');
        try {
            const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
              headers: { ...authHeaders() }
            });
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            console.log('[API] GET /admin/dashboard - success:', data);
            return data;
        } catch (error) {
            console.error('[API] GET /admin/dashboard - error:', error);
            throw error;
        }
    },

    // Fund Requests
    getFundRequests: async () => {
        console.log('[API] GET /fund-requests - start');
        try {
            const response = await fetch(`${API_BASE_URL}/fund-requests`, {
              headers: { ...authHeaders() }
            });
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            console.log('[API] GET /fund-requests - success:', data);
            return data;
        } catch (error) {
            console.error('[API] GET /fund-requests - error:', error);
            throw error;
        }
    },

    // Incident Reports
    getIncidents: async () => {
        console.log('[API] GET /incidents - start');
        try {
            const response = await fetch(`${API_BASE_URL}/incidents`, {
              headers: { ...authHeaders() }
            });
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            console.log('[API] GET /incidents - success:', data);
            return data;
        } catch (error) {
            console.error('[API] GET /incidents - error:', error);
            throw error;
        }
    }
};
