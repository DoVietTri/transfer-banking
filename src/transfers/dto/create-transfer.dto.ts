import { IsUUID, Matches } from 'class-validator';

export class CreateTransferDto {
  @IsUUID()
  requestId!: string;

  @Matches(/^\d{4,20}$/)
  fromAccount!: string;

  @Matches(/^\d{4,20}$/)
  toAccount!: string;

  @Matches(/^\d{1,13}(\.\d{1,2})?$/)
  amount!: string;
}
