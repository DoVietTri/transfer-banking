import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Account, AccountStatus } from './entities/account.entity.js';
import { QueryFailedError, Repository } from 'typeorm';
import { CreateAccountCommand } from './interfaces/create-account.interface.js';
import { DepositCommand } from './interfaces/deposit-account.interface.js';

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(Account)
    private readonly accounts: Repository<Account>,
  ) {}

  async create(command: CreateAccountCommand): Promise<Account> {
    try {
      const saved = await this.accounts.save(this.accounts.create(command));
      return await this.findOne(saved.accountNumber, saved.userId);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException('Account number already exists');
      }
      throw error;
    }
  }

  async findOne(accountNumber: string, userId: number): Promise<Account> {
    const account = await this.accounts.findOneBy({ accountNumber, userId });
    if (!account) {
      throw new NotFoundException('Account not found');
    }
    return account;
  }

  async deposit(command: DepositCommand): Promise<Account> {
    const { accountNumber, amount, userId } = command;
    /**
     * Cách 1: sử dụng hàm increment của TypeOrm
     * Vì sao không đọc lên, cộng rồi save? Giả sử số dư là 100 và có hai request cùng nạp 50:
     *  1. Request A đọc được 100.
     *  2. Request B cũng đọc được 100.
     *  3. A ghi 150.
     *  4. B cũng ghi 150.
     * Kết quả là 150 thay vì 200, mất một lần nạp (lost update).
     * Với increment, database tự cộng trên giá trị mới nhất và bắt request sau chờ request trước, nên ra đúng 200.
     * increment(điều_kiện, tên_cột, giá_trị_cộng_thêm)
     */
    // const result = await this.accounts.increment(
    //   { accountNumber, status: AccountStatus.ACTIVE, userId },
    //   'balance',
    //   amount,
    // );

    // if (!result.affected) {
    //   throw new BadRequestException('Account is inactive.');
    // }

    // return await this.findOne(accountNumber);

    /**
     * Cách 2: sử dụng SQL
     */
    const [rows, affected] = await this.accounts.query(
      `
        UPDATE    accounts
        SET       balance = balance + $1
        WHERE     "accountNumber" = $2 AND status = $3 AND userId = $4
        RETURNING "accountNumber", "balance"
      `,
      [amount, accountNumber, AccountStatus.ACTIVE, userId],
    );

    if (!affected) {
      throw new BadRequestException('Account is inactive or not found.');
    }

    return rows[0];
  }

  async findAll(userId: number) {
    return await this.accounts.find({
      where: {
        userId,
      },
    });
  }
}
