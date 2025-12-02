
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  username?: string;
  authorities?: string[];
  token?: string;
  success?: boolean;
  message?: string;
}

export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
}

export interface CustomUser {
  id: string;
  username: string;
  roles: string[]; 
}
