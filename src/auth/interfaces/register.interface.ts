export interface RegisterCommand {
  username: string;
  password: string;
}

export interface RegisterResponse {
  accessToken: string;
}
