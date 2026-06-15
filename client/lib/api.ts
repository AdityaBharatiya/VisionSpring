// API utility for backend integration
const API_BASE_URL = "http://localhost:5000/api";

// Type definitions
interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  photo?: string;
}

interface Stock {
  _id: string;
  Name: string;
  count: number;
  cost_per_item: number;
}

interface Request {
  _id: string;
  title: string;
  description: string;
  status: string;
  userId: string;
  createdAt: string;
}

interface OutreachProgram {
  _id: string;
  title: string;
  description: string;
  venue: string;
  employeeid: string;
  outreachLeadid: string;
  columns?: string[];
  createdAt: string;
  updatedAt: string;
}

interface AllotedStock {
  _id: string;
  stockId: string;
  outreachProgramId: string;
  alloted: number;
  used: number;
  damaged: number;
}

interface Report {
  _id: string;
  outreachProgramId: string;
  title: string;
  content: string;
  createdAt: string;
}

interface StockAllocation {
  stockId: string;
  outreachProgramId: string;
  alloted: number;
}

// Generic fetch wrapper
async function apiCall(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API call failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("API call error:", error);
    throw error;
  }
}

// User API calls
export const userAPI = {
  getAll: () => apiCall("/users"),
  getById: (id: string) => apiCall(`/users/${id}`),
  create: (data: Partial<User>) =>
    apiCall("/users", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<User>) =>
    apiCall(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    apiCall(`/users/${id}`, {
      method: "DELETE",
    }),
};

// Stock API calls
export const stockAPI = {
  getAll: () => apiCall("/stocks"),
  getById: (id: string) => apiCall(`/stocks/${id}`),
  create: (data: Partial<Stock>) =>
    apiCall("/stocks", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Stock>) =>
    apiCall(`/stocks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    apiCall(`/stocks/${id}`, {
      method: "DELETE",
    }),
  allocateStock: (data: StockAllocation) =>
    apiCall("/alloted-stocks", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateAllocation: (id: string, data: Partial<AllotedStock>) =>
    apiCall(`/alloted-stocks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};

// Request API calls
export const requestAPI = {
  getAll: () => apiCall("/requests"),
  getById: (id: string) => apiCall(`/requests/${id}`),
  create: (data: Partial<Request>) =>
    apiCall("/requests", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Request>) =>
    apiCall(`/requests/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    apiCall(`/requests/${id}`, {
      method: "DELETE",
    }),
};

// Outreach Program API calls
export const outreachAPI = {
  getAll: () => apiCall("/outreach-programs"),
  getById: (id: string) => apiCall(`/outreach-programs/${id}`),
  create: (data: Partial<OutreachProgram>) =>
    apiCall("/outreach-programs", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<OutreachProgram>) =>
    apiCall(`/outreach-programs/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    apiCall(`/outreach-programs/${id}`, {
      method: "DELETE",
    }),
};

// Alloted Stock API calls
export const allotedStockAPI = {
  getAll: () => apiCall("/alloted-stocks"),
  getById: (id: string) => apiCall(`/alloted-stocks/${id}`),
  getByProgram: (programId: string) =>
    apiCall(`/alloted-stocks/program/${programId}`),
  create: (data: Partial<AllotedStock>) =>
    apiCall("/alloted-stocks", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<AllotedStock>) =>
    apiCall(`/alloted-stocks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    apiCall(`/alloted-stocks/${id}`, {
      method: "DELETE",
    }),
};

// Report API calls
export const reportAPI = {
  getByOutreach: (outreachId: string) => apiCall(`/reports/${outreachId}`),
  create: (data: Partial<Report>) =>
    apiCall("/reports", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Report>) =>
    apiCall(`/reports/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    apiCall(`/reports/${id}`, {
      method: "DELETE",
    }),
};

// Chart API calls
export const chartAPI = {
  getChartData: () => apiCall("/get-chart"),
};

// Upload API calls
export const uploadAPI = {
  uploadCSV: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return fetch(`${API_BASE_URL}/get-chart/chart`, {
      method: "POST",
      body: formData,
    });
  },
  uploadExcel: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return fetch(`${API_BASE_URL}/upload/excel`, {
      method: "POST",
      body: formData,
    });
  },
};

// Insights API calls
export const insightsAPI = {
  generateInsights: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return fetch(`${API_BASE_URL}/insights/generate`, {
      method: "POST",
      body: formData,
    });
  },
  generateLegacyInsights: () => apiCall("/insights/generate-legacy"),
};
