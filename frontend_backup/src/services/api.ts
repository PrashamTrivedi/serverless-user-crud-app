import axios, { AxiosResponse } from 'axios';
import { User, Team, ApiResponse, AuthTokens } from '../types';
import { getCurrentSession, refreshAuthTokens, signOut } from './auth';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://your-api-gateway-url.execute-api.us-east-1.amazonaws.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    let tokens = await getCurrentSession();
    
    if (!tokens) {
      tokens = await refreshAuthTokens();
    }
    
    if (tokens?.idToken) {
      config.headers.Authorization = `Bearer ${tokens.idToken}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const newTokens = await refreshAuthTokens();
      
      if (newTokens?.idToken) {
        originalRequest.headers.Authorization = `Bearer ${newTokens.idToken}`;
        return api(originalRequest);
      } else {
        await signOut();
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export const profileAPI = {
  getProfile: async (): Promise<ApiResponse<User>> => {
    try {
      const response: AxiosResponse<ApiResponse<User>> = await api.get('/profile');
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch profile',
      };
    }
  },

  updateProfile: async (profileData: Partial<User>): Promise<ApiResponse<User>> => {
    try {
      const response: AxiosResponse<ApiResponse<User>> = await api.put('/profile', profileData);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to update profile',
      };
    }
  },
};

export const teamsAPI = {
  getTeams: async (): Promise<ApiResponse<Team[]>> => {
    try {
      const response: AxiosResponse<ApiResponse<Team[]>> = await api.get('/teams');
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch teams',
      };
    }
  },

  createTeam: async (teamData: Omit<Team, 'userId' | 'teamId' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Team>> => {
    try {
      const response: AxiosResponse<ApiResponse<Team>> = await api.post('/teams', teamData);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to create team',
      };
    }
  },

  updateTeam: async (teamId: string, teamData: Partial<Team>): Promise<ApiResponse<Team>> => {
    try {
      const response: AxiosResponse<ApiResponse<Team>> = await api.put(`/teams/${teamId}`, teamData);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to update team',
      };
    }
  },

  deleteTeam: async (teamId: string): Promise<ApiResponse<{ message: string }>> => {
    try {
      const response: AxiosResponse<ApiResponse<{ message: string }>> = await api.delete(`/teams/${teamId}`);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to delete team',
      };
    }
  },
};