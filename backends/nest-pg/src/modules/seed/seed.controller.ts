import { Body, Controller, ForbiddenException, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { SeedService } from "./seed.service";
import { Public } from "../../common/decorators/public.decorator";

@ApiTags("seed")
@Controller("seed")
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Public()
  @Post("demo")
  seedDemo(@Body() body: { nicheId?: string }) {
    if (process.env.NODE_ENV === "production") {
      throw new ForbiddenException("Seeder is disabled in production");
    }
    return this.seedService.seedDemo(body.nicheId);
  }
}