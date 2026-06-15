const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

export const apiBaseUrl = API_BASE_URL.replace(/\/$/, '');

export const assetUrl = (path) => {
  if (!path) return '';
  return `${apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
};

export const getApiErrorMessage = (err) => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ERR_NETWORK' || err?.message === 'Network Error') {
    return 'Backend server is unavailable. Start the API server on port 5000.';
  }
  return err?.message || 'Something went wrong.';
};
