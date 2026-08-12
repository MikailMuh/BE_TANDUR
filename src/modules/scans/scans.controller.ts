import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { ScansService } from './scans.service';
import { SaveScanDto } from './dto/save-scan.dto';
import { FlagScanDto } from './dto/flag-scan.dto';

@ApiTags('scans')
@Controller()
export class ScansController {
  constructor(private readonly scans: ScansService) {}

  @Post('scans')
  save(@CurrentUser() user: AuthenticatedUser, @Body() dto: SaveScanDto) {
    return this.scans.saveScan(user.userId, dto);
  }

  @Get('scans/:id')
  getOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.scans.getScan(user.userId, id);
  }

  @Post('scans/:id/flag')
  flag(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: FlagScanDto) {
    return this.scans.flagScan(user.userId, id, dto);
  }

  @Delete('scans/:id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.scans.deleteScan(user.userId, id);
  }

  @Get('plants/:id/scans')
  timeline(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.scans.getTimeline(user.userId, id, limit, cursor);
  }
}
