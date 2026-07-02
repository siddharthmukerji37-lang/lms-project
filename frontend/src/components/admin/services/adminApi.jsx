const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
 
const getHeaders = () => {
  const info = JSON.parse(localStorage.getItem('adminInfoLms') || 'null');
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Authorization: `Bearer ${info?.token ?? ''}`,
  };
};
 
const handle = async (res) => {
  const data = await res.json();
  if (!res.ok) throw data;
  return data;
};
 
export const adminApi = {
  login: (body) =>
    fetch(`${BASE_URL}/login`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
 
  getStats: () =>
    fetch(`${BASE_URL}/admin/stats`, { headers: getHeaders() }).then(handle),
 
  // Users
  getUsers: (params = '') =>
    fetch(`${BASE_URL}/admin/users?${params}`, { headers: getHeaders() }).then(handle),
  getUser: (id) =>
    fetch(`${BASE_URL}/admin/users/${id}`, { headers: getHeaders() }).then(handle),
  toggleUserStatus: (id) =>
    fetch(`${BASE_URL}/admin/users/${id}/toggle-status`, { method: 'PATCH', headers: getHeaders() }).then(handle),
  deleteUser: (id) =>
    fetch(`${BASE_URL}/admin/users/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handle),
 
  // Courses
  getCourses: (params = '') =>
    fetch(`${BASE_URL}/admin/courses?${params}`, { headers: getHeaders() }).then(handle),
  getCourse: (id) =>
    fetch(`${BASE_URL}/admin/courses/${id}`, { headers: getHeaders() }).then(handle),
  changeCourseStatus: (id, status) =>
    fetch(`${BASE_URL}/admin/courses/${id}/status`, { method: 'PATCH', headers: getHeaders(), body: JSON.stringify({ status }) }).then(handle),
  toggleFeatured: (id) =>
    fetch(`${BASE_URL}/admin/courses/${id}/toggle-featured`, { method: 'PATCH', headers: getHeaders() }).then(handle),
  deleteCourse: (id) =>
    fetch(`${BASE_URL}/admin/courses/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handle),
 
  // Enrollments
  getEnrollments: (params = '') =>
    fetch(`${BASE_URL}/admin/enrollments?${params}`, { headers: getHeaders() }).then(handle),
  deleteEnrollment: (id) =>
    fetch(`${BASE_URL}/admin/enrollments/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handle),
 
  // Categories
  getCategories: () =>
    fetch(`${BASE_URL}/admin/categories`, { headers: getHeaders() }).then(handle),
  createCategory: (body) =>
    fetch(`${BASE_URL}/admin/categories`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
  updateCategory: (id, body) =>
    fetch(`${BASE_URL}/admin/categories/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
  deleteCategory: (id) =>
    fetch(`${BASE_URL}/admin/categories/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handle),
 
  // Levels
  getLevels: () =>
    fetch(`${BASE_URL}/admin/levels`, { headers: getHeaders() }).then(handle),
  createLevel: (body) =>
    fetch(`${BASE_URL}/admin/levels`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
  updateLevel: (id, body) =>
    fetch(`${BASE_URL}/admin/levels/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
  deleteLevel: (id) =>
    fetch(`${BASE_URL}/admin/levels/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handle),
 
  // Languages
  getLanguages: () =>
    fetch(`${BASE_URL}/admin/languages`, { headers: getHeaders() }).then(handle),
  createLanguage: (body) =>
    fetch(`${BASE_URL}/admin/languages`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
  updateLanguage: (id, body) =>
    fetch(`${BASE_URL}/admin/languages/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
  deleteLanguage: (id) =>
    fetch(`${BASE_URL}/admin/languages/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handle),
};
 