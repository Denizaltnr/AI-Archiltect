import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Scenario {
  id: number;
  user_id: number;
  title: string;
  description: string;
  category: string;
  initial_capital: number;
  initial_risk: number;
  parameters: Record<string, unknown>;
  created_at: string;
}

export interface PresetScenario {
  title: string;
  description: string;
  category: string;
  initial_capital: number;
  initial_risk: number;
}

export interface Decision {
  id: number;
  user_id: number;
  scenario_id: number;
  decision_text: string;
  decision_type: string;
  step_number: number;
  probability_weights: Record<string, number>;
  created_at: string;
}

export interface SimulationResult {
  id: number;
  scenario_id: number;
  decision_id: number;
  expected_value: number;
  variance: number;
  risk_index: number;
  best_case: number;
  worst_case: number;
  median_outcome: number;
  distribution: Array<{
    range_start: number;
    range_end: number;
    count: number;
    percentage: number;
  }>;
  ai_projection: string;
  ai_risk_explanation: string;
  ai_advice: string;
  monthly_projections: Array<{
    month: number;
    mean: number;
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
  }>;
  created_at: string;
}

export interface HistoryEntry {
  decision: Decision;
  simulation: SimulationResult | null;
}

export interface CommunityStats {
  total_users: number;
  total_scenarios: number;
  total_decisions: number;
  total_simulations: number;
  avg_risk_index: number;
  most_popular_category: string;
  recent_decisions: Array<{
    decision_text: string;
    decision_type: string;
  }>;
}

export const authApi = {
  register: (username: string, email: string, password: string) =>
    api.post<TokenResponse>("/auth/register", { username, email, password }),
  login: (email: string, password: string) =>
    api.post<TokenResponse>("/auth/login", { email, password }),
  me: () => api.get<User>("/auth/me"),
};

export const scenarioApi = {
  list: () => api.get<Scenario[]>("/scenarios"),
  create: (data: {
    title: string;
    description: string;
    category?: string;
    initial_capital?: number;
    initial_risk?: number;
  }) => api.post<Scenario>("/scenarios", data),
  get: (id: number) => api.get<Scenario>(`/scenarios/${id}`),
  presets: () => api.get<PresetScenario[]>("/scenarios/presets/list"),
};

export const simulateApi = {
  run: (data: {
    scenario_id: number;
    decision_text: string;
    decision_type?: string;
    locale?: string;
  }) => api.post<SimulationResult>("/simulate", data),
};

export const historyApi = {
  list: () => api.get<HistoryEntry[]>("/history"),
  byScenario: (scenarioId: number) =>
    api.get<HistoryEntry[]>(`/history/scenario/${scenarioId}`),
};

export const communityApi = {
  stats: () => api.get<CommunityStats>("/community"),
};

export default api;
