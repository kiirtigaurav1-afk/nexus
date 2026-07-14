import { Module } from "@nestjs/common";
import { FintechLoansController } from "./loans/loans.controller";
import { FintechLoansService } from "./loans/loans.service";
import { FintechDrawsController } from "./draws/draws.controller";
import { FintechDrawsService } from "./draws/draws.service";

@Module({
  controllers: [FintechLoansController, FintechDrawsController],
  providers: [FintechLoansService, FintechDrawsService],
})
export class NicheFintechModule {}