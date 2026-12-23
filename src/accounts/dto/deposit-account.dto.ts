import { Matches } from 'class-validator';

export class DepositDto {
  @Matches(/^(?!0+(\.0{1,2})?$)\d{1,13}(\.\d{1,2})?$/, {
    message:
      'Amount must be a numeric value greater than 0, with up to 2 decimal places.',
  })
  amount!: string;
}
