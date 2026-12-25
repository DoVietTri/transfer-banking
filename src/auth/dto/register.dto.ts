import { Matches, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @Matches(/^[a-zA-Z0-9_]{3,30}$/)
  username!: string;

  @MinLength(6)
  @MaxLength(12)
  password!: string;
}
