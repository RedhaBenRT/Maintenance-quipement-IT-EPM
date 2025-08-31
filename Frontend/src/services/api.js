import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api',
});

export default {
  // Equipment
  getEquipments() {
    return apiClient.get('/equipment');
  },
  createEquipment(data) {
    return apiClient.post('/equipment', data);
  },
  updateEquipment(id, data) {
    return apiClient.put(`/equipment/${id}`, data);
  },
  deleteEquipment(id) {
    return apiClient.delete(`/equipment/${id}`);
  },

  // Requests
  getRequests() {
    return apiClient.get('/requests');
  },
  createRequest(data) {
    return apiClient.post('/requests', data);
  },
  updateRequest(id, data) {
    return apiClient.put(`/requests/${id}`, data);
  },
  deleteRequest(id) {
    return apiClient.delete(`/requests/${id}`);
  },

  // Users
  getUsers() {
    return apiClient.get('/users');
  },
  createUser(data) {
    return apiClient.post('/users', data);
  },
  // ✅ Add loginUser with proper comma separation
  loginUser(data) {
    return apiClient.post('/users/login', data);
  }
};