import axios from 'axios';

// Remove any trailing slash from the env value
const rawBase = import.meta.env.VITE_API_BASE_URL || '/api';
const baseURL = rawBase.replace(/\/+$/, '');

const API = axios.create({ baseURL, timeout: 60000 });
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authRegister = (data) => API.post('/auth/register', data);
export const authLogin = (data) => API.post('/auth/login', data);
export const authProfile = () => API.get('/auth/profile');
export const authUpdateProfile = (data, photo) => {
  const fd = new FormData();
  if (data.name) fd.append('name', data.name);
  if (data.mobile) fd.append('mobile', data.mobile);
  if (data.college_name) fd.append('college_name', data.college_name);
  if (data.password) fd.append('password', data.password);
  if (photo) fd.append('photo', photo);
  return API.put('/auth/profile', fd);
};

export const collegeList = () => API.get('/colleges');
export const collegeRegister = (data, doc) => {
  const fd = new FormData();
  fd.append('name', data.name);
  fd.append('code', data.code);
  if (data.address) fd.append('address', data.address);
  if (data.official_email) fd.append('official_email', data.official_email);
  if (data.contact_number) fd.append('contact_number', data.contact_number);
  if (doc) fd.append('authorization_document', doc);
  return API.post('/colleges/register', fd);
};
export const collegeVerify = (id, status, reason) =>
  API.put(`/colleges/${id}/verify`, { status, rejection_reason: reason });

export const tournamentList = () => API.get('/tournaments');
export const tournamentCreate = (data) => API.post('/tournaments', data);
export const tournamentGet = (id) => API.get(`/tournaments/${id}`);
export const tournamentUpdate = (id, data) => API.put(`/tournaments/${id}`, data);
export const tournamentRules = (id, data) => API.post(`/tournaments/${id}/rules`, data);
export const tournamentRulesGet = (id) => API.get(`/tournaments/${id}/rules`);
export const tournamentRegister = (id, data) => API.post(`/tournaments/${id}/register`, data);
export const tournamentRegistrations = (id) => API.get(`/tournaments/${id}/registrations`);
export const registrationVerify = (id, status, remarks) =>
  API.put(`/tournaments/registrations/${id}/verify`, { status, remarks });

export const teamList = () => API.get('/teams');
export const teamCreate = (data) => API.post('/teams', data);
export const teamGet = (id) => API.get(`/teams/${id}`);
export const teamUpdate = (id, data) => API.put(`/teams/${id}`, data);

export const playerAdd = (data) => API.post('/players', data);
export const playerList = (teamId) => API.get(`/players/${teamId}`);
export const playerUpdate = (id, data) => API.put(`/players/${id}`, data);
export const playerRemove = (id) => API.delete(`/players/${id}`);
export const playerVerify = (id, status, remarks) =>
  API.put(`/players/${id}/verify`, { status, remarks });

export const matchList = (params) => API.get('/matches', { params });
export const matchCreate = (data) => API.post('/matches', data);
export const matchGet = (id) => API.get(`/matches/${id}`);
export const matchAssignTeams = (id, data) => API.put(`/matches/${id}/teams`, data);
export const matchStatus = (id, data) => API.put(`/matches/${id}/status`, data);
export const matchSchedule = (id, data) => API.put(`/matches/${id}/schedule`, data);
export const matchVenue = (id, data) => API.put(`/matches/${id}/venue`, data);
export const matchScore = (id, data) => API.post(`/matches/${id}/score`, data);
export const matchScoreUpdate = (id, data) => API.put(`/matches/${id}/score`, data);
export const matchPublish = (id) => API.put(`/matches/${id}/publish`, {});
export const matchReportCreate = (id, data) => API.post(`/matches/${id}/report`, data);
export const matchReportGet = (id) => API.get(`/matches/${id}/report`);

export const tournamentResults = (id) => API.get(`/tournaments/${id}/results`);
export const tournamentPointsTable = (id) => API.get(`/tournaments/${id}/points-table`);
export const tournamentReportCreate = (id, data) => API.post(`/tournaments/${id}/report`, data);
export const tournamentReportGet = (id) => API.get(`/tournaments/${id}/report`);

// Public (unauthenticated) API instance — no auth interceptor, no sensitive data
// Public (unauthenticated) API instance — no auth interceptor, no sensitive data
const publicAPI = axios.create({ baseURL, timeout: 60000 });
export const publicDashboard = () => publicAPI.get('/public/dashboard');

export const dashboardStats = () => API.get('/dashboard/stats');
export const healthCheck = () => API.get('/health');
