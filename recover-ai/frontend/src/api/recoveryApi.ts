import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const triggerBatchRecovery = async (count: number = 20) => {
  const response = await axios.post(`${API_URL}/recovery/batch`, { count });
  return response.data;
};

export const fetchBatchStatus = async () => {
  const response = await axios.get(`${API_URL}/recovery/batch/status`);
  return response.data;
};

export const resetDemo = async () => {
  const response = await axios.post(`${API_URL}/recovery/reset-demo`);
  return response.data;
};

export const fetchMetrics = async () => {
  const response = await axios.get(`${API_URL}/metrics`);
  return response.data;
};

export const fetchActivity = async (limit: number = 50) => {
  const response = await axios.get(`${API_URL}/recovery/activity?limit=${limit}`);
  return response.data;
};

export const fetchPayments = async (page: number = 1, limit: number = 20) => {
  const response = await axios.get(`${API_URL}/payments?page=${page}&limit=${limit}`);
  return response.data;
};

export const fetchPaymentDetails = async (paymentId: string) => {
  const response = await axios.get(`${API_URL}/payments/${paymentId}`);
  return response.data;
};

export const submitHumanReview = async (paymentId: string, decision: string, reason: string) => {
  const response = await axios.post(`${API_URL}/recovery/${paymentId}/review`, { decision, reason });
  return response.data;
};
