import axios from 'axios';

const API_BASE_URL = '/api';

// Set up axios interceptor to add token to all requests
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const apiService = {
  // Users
  getUsers: () => axios.get(`${API_BASE_URL}/users/`),
  getUser: (id) => axios.get(`${API_BASE_URL}/users/${id}`),
  updateUser: (id, userData) => axios.put(`${API_BASE_URL}/users/${id}`, userData),
  deleteUser: (id) => axios.delete(`${API_BASE_URL}/users/${id}`),
  getPatients: () => axios.get(`${API_BASE_URL}/users?role=PATIENT`),
  getDoctors: () => axios.get(`${API_BASE_URL}/users?role=DOCTOR`),
  getStaff: () => axios.get(`${API_BASE_URL}/users?role=STAFF`),
  getAdmins: () => axios.get(`${API_BASE_URL}/users?role=ADMIN`),

  // Appointments
  getAppointments: () => axios.get(`${API_BASE_URL}/appointments/`),
  getAppointment: (id) => axios.get(`${API_BASE_URL}/appointments/${id}`),
  createAppointment: (appointmentData) => axios.post(`${API_BASE_URL}/appointments/`, appointmentData),
  updateAppointment: (id, appointmentData) => axios.put(`${API_BASE_URL}/appointments/${id}`, appointmentData),
  deleteAppointment: (id) => axios.delete(`${API_BASE_URL}/appointments/${id}`),
  getPatientAppointments: (patientId) => axios.get(`${API_BASE_URL}/appointments/patient/${patientId}`),
  getDoctorAppointments: (doctorId) => axios.get(`${API_BASE_URL}/appointments/doctor/${doctorId}`),

  // Bills
  getBills: () => axios.get(`${API_BASE_URL}/bills/`),
  getBill: (id) => axios.get(`${API_BASE_URL}/bills/${id}`),
  createBill: (data) => axios.post(`${API_BASE_URL}/bills/`, data),
  updateBill: (id, data) => axios.put(`${API_BASE_URL}/bills/${id}`, data),
  deleteBill: (id) => axios.delete(`${API_BASE_URL}/bills/${id}`),

  // Medical Records
  getMedicalRecords: () => axios.get(`${API_BASE_URL}/medical-records/`),
  getMedicalRecord: (id) => axios.get(`${API_BASE_URL}/medical-records/${id}`),
  getMedicalRecordsByPatient: (patientId) => axios.get(`${API_BASE_URL}/medical-records/patient/${patientId}`),
  createMedicalRecord: (data) => axios.post(`${API_BASE_URL}/medical-records/`, data),
  updateMedicalRecord: (id, data) => axios.put(`${API_BASE_URL}/medical-records/${id}`, data),
  deleteMedicalRecord: (id) => axios.delete(`${API_BASE_URL}/medical-records/${id}`),

  // AI Services
  chatWithBot: (message) => axios.post('http://localhost:8000/chat', { message }),
  summarizeReport: (reportText) => axios.post('http://localhost:8000/summarize', { text: reportText }),
  getSuggestedAppointments: (patientData) => axios.post('http://localhost:8000/suggest-appointments', patientData)
};

export default apiService;