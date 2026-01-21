// client/src/services/subjectService.js
// Service for CRUD operations on subjects
// Assumes JWT token is stored in localStorage under 'token'

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : ''
    };
};

export const getSubjects = async () => {
    const res = await fetch('/api/subjects', {
        method: 'GET',
        headers: getAuthHeaders()
    });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch subjects');
    }
    return await res.json();
};

export const createSubject = async (subject) => {
    const res = await fetch('/api/subjects', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(subject)
    });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to create subject');
    }
    return await res.json();
};

export const updateSubject = async (id, updates) => {
    const res = await fetch(`/api/subjects/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates)
    });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to update subject');
    }
    return await res.json();
};

export const deleteSubject = async (id) => {
    const res = await fetch(`/api/subjects/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete subject');
    }
    return await res.json();
};
