import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { AccountsService } from './accounts.service.js';
import { CreateAccountDto } from './dto/create-account.dto.js';
import { DepositDto } from './dto/deposit-account.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js';

@UseGuards(JwtAuthGuard)
@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post()
  create(@Body() createAccountDto: CreateAccountDto) {
    return this.accountsService.create(createAccountDto);
  }

  @Get(':accountNumber')
  findOne(@Param('accountNumber') accountNumber: string) {
    return this.accountsService.findOne(accountNumber);
  }

  @Post(':accountNumber/deposit')
  deposit(
    @Param('accountNumber') accountNumber: string,
    @Body() dto: DepositDto,
  ) {
    return this.accountsService.deposit({
      accountNumber,
      amount: dto.amount,
    });
  }

  @Get()
  findAll() {
    return this.accountsService.findAll();
  }
}
