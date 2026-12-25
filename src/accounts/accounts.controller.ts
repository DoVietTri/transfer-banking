import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { AccountsService } from './accounts.service.js';
import { CreateAccountDto } from './dto/create-account.dto.js';
import { DepositDto } from './dto/deposit-account.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js';
import { MeId } from '../auth/decorators/me-id.decorator.js';

@UseGuards(JwtAuthGuard)
@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post()
  create(@Body() createAccountDto: CreateAccountDto, @MeId() meId: number) {
    return this.accountsService.create({
      ...createAccountDto,
      userId: meId,
    });
  }

  @Get(':accountNumber')
  findOne(@Param('accountNumber') accountNumber: string, @MeId() meId: number) {
    console.log('meId', meId);
    return this.accountsService.findOne(accountNumber, meId);
  }

  @Post(':accountNumber/deposit')
  deposit(
    @Param('accountNumber') accountNumber: string,
    @Body() dto: DepositDto,
    @MeId() meId: number,
  ) {
    return this.accountsService.deposit({
      accountNumber,
      amount: dto.amount,
      userId: meId,
    });
  }

  @Get()
  findAll(@MeId() meId: number) {
    return this.accountsService.findAll(meId);
  }
}
