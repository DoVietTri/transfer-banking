import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class CreateAccountDto {
  @Matches(/^\d{4,20}$/, {
    message: 'Account number must be 4-20 digits long',
  })
  accountNumber!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  ownerName!: string;
}
