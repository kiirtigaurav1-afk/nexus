import { Module } from "@nestjs/common";
import { NicheFintechModule } from "./fintech/fintech.module";
import { NicheEcommerceModule } from "./ecommerce/ecommerce.module";

const ENABLED = (process.env.ENABLED_NICHES ?? "fintech")
  .split(",")
  .map((s) => s.trim());

const NICHE_MODULES: Record<string, unknown> = {
  fintech:   NicheFintechModule,
  ecommerce: NicheEcommerceModule,
};

@Module({
  imports: ENABLED.filter((id) => id in NICHE_MODULES).map(
    (id) => NICHE_MODULES[id] as any
  ),
})
export class NicheModule {}