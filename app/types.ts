export interface UserDTO {
  username: string;
  roles?: string[];
}

export interface LoginDTO {
  username: string;
  password: string;
}

export interface RegisterDTO {
  username: string;
  password: string;
}

export interface TodoDTO {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}
