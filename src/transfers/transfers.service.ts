import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UpdateTransferDto } from './dto/update-transfer.dto.js';
import { TransferCommand } from './interfaces/create-transfer.interface.js';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { Decimal } from 'decimal.js';
import { Account, AccountStatus } from '../accounts/entities/account.entity.js';
import { Transfer, TransferStatus } from './entities/transfer.entity.js';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class TransfersService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectQueue('notifications') private readonly queue: Queue,
  ) {}

  async create(command: TransferCommand) {
    const { requestId, fromAccount, toAccount } = command;
    const amount = new Decimal(command.amount);

    if (!amount.gt(0) || amount.decimalPlaces() > 2) {
      throw new BadRequestException('Invalid amount');
    }
    if (fromAccount === toAccount) {
      throw new BadRequestException('The two accounts must be different');
    }

    let transfer: Transfer;
    try {
      transfer = await this.dataSource.transaction(async (manager) => {
        const locked = new Map<string, Account>();

        for (const accountNumber of [fromAccount, toAccount].sort()) {
          locked.set(accountNumber, await this.lock(manager, accountNumber));
        }

        const existing = await manager.findOneBy(Transfer, { requestId });
        if (existing) {
          return this.replay(existing, command);
        }

        const source = locked.get(fromAccount)!;
        const target = locked.get(toAccount)!;

        if (
          source.status !== AccountStatus.ACTIVE ||
          target.status !== AccountStatus.ACTIVE
        ) {
          throw new BadRequestException('Account is inactive');
        }

        if (new Decimal(source.balance).lt(amount)) {
          throw new BadRequestException('Insufficient balance');
        }

        const value = amount.toFixed(2);

        await manager.decrement(
          Account,
          { accountNumber: fromAccount },
          'balance',
          value,
        );

        await manager.increment(
          Account,
          { accountNumber: toAccount },
          'balance',
          value,
        );

        return manager.save(
          manager.create(Transfer, {
            requestId,
            fromAccount,
            toAccount,
            amount: value,
            status: TransferStatus.SUCCESS,
          }),
        );
      });
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException('requestId đã được sử dụng');
      }
      throw error;
    }

    void this.queue
      .add(
        'transfer-success',
        { transferId: transfer.id },
        {
          jobId: `transfer-${transfer.id}`,
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 },
          removeOnComplete: 1000,
        },
      )
      .catch((error) => console.error('Cannot add notification job', error));

    return transfer;
  }

  private async lock(manager: EntityManager, accountNumber: string) {
    const account = await manager.findOne(Account, {
      where: { accountNumber },
      lock: { mode: 'pessimistic_write' }, // SELECT ... FOR UPDATE
    });
    if (!account) {
      throw new NotFoundException(`Account not found: ${accountNumber}`);
    }
    return account;
  }

  private replay(existing: Transfer, command: TransferCommand): Transfer {
    const same =
      existing.fromAccount === command.fromAccount &&
      existing.toAccount === command.toAccount &&
      new Decimal(existing.amount).eq(command.amount);

    if (!same) {
      throw new ConflictException('Request ID has already been used.');
    }
    return existing;
  }
}
