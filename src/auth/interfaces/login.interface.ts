export interface LoginCommand {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
}
