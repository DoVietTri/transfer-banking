import { Check, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Entity('accounts')
@Check('"balance" >= 0')
export class Account {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  accountNumber: string;

  @Column()
  ownerName: string;

  @Column({ type: 'numeric', precision: 18, scale: 2, default: 0 })
  balance: string;

  @Column({ type: 'enum', enum: AccountStatus, default: AccountStatus.ACTIVE })
  status: string;

  @Column({ type: 'bigint', nullable: true })
  userId: number;
}
