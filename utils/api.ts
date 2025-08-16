import { getToken, setToken } from './auth'

const API = 'http://localhost:8080/api'

export async function deleteLoom(loomID: string | number) {
  const response = await fetch(`${API}/videos/${loomID}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to delete loom');
  }
  return response.json();
}


export async function updateLoom(loomID: string | number, title: string, description: string) {
  const response = await fetch(`${API}/videos/${loomID}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, description }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to update loom');
  }
  return response.json();
}


// Authentication 



export function isAuthenticated(): boolean {
  // Always return true for development/testing
  return true;
}


export async function login(email: string, password: string) {
  const response = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Login failed!')
  }

  const data = await response.json()
  setToken(data.token)
  return data
}


export async function signup(email: string, password: string) {
  const response = await fetch(`${API}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Account creation failed!')
  }

  const data = await response.json()
  setToken(data.token) // saves JWT to cookie instead of localStorage
  return data
}

// Video Upload 

export async function uploadVideo(
  blob: Blob,
  title: string,
  description: string,
  onProgress?: (percent: number) => void
) {
  const formData = new FormData();
  formData.append('video', blob, 'recording.webm');
  formData.append('title', title);
  formData.append('description', description);

  const response = await fetch(`${API}/videos/upload`, {
    method: 'POST',
    body: formData,
  });

  // Fake progress if callback is defined
  if (onProgress) {
    let i = 0;
    const interval = setInterval(() => {
      i += 10;
      onProgress(Math.min(i, 100));
      if (i >= 100) clearInterval(interval);
    }, 50);
  }

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Upload failed!');
  }

  return response.json(); // This will be your saved video object
}



export async function getUserLooms() {
  // No authentication for development
  const response = await fetch(`${API}/videos/me`)
  if (!response.ok) throw new Error('Failed to fetch user looms')
  return response.json()
}

export async function getFavoriteLooms() {
  // No authentication for development
  const response = await fetch(`${API}/looms/favorites`)
  if (!response.ok) throw new Error('Failed to fetch favorites')
  return response.json()
}

export async function toggleFavorite(loomID: number) {
  // No authentication for development
  const response = await fetch(`${API}/looms/${loomID}/favorite`, {
    method: 'PATCH',
  })
  if (!response.ok) throw new Error('Failed to toggle favorite')
  return response.json()
}
