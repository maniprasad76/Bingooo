import { Body, Controller, Get, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Permissions } from '../common/decorators/permissions.decorator';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import {
  AdjustCoinsDto,
  ClaimReferralDto,
  ClaimTaskDto,
  RedeemRewardDto,
  UpdateRewardsConfigDto,
} from './dto/rewards.dto';
import { RewardsService } from './rewards.service';

@ApiTags('Rewards')
@Controller('rewards')
export class RewardsController {
  constructor(private readonly rewardsService: RewardsService) {}

  @Get('catalog')
  @ApiOperation({ summary: 'Get public Spin Wheel slices, tasks, and coin redeem catalog' })
  getPublicCatalog() {
    return this.rewardsService.getPublicCatalog();
  }

  @Get('me')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get authenticated user coins balance, coupons, and missions' })
  getProfile(@Req() req: any) {
    return this.rewardsService.getProfile(req.user.id);
  }

  @Post('spin')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @Throttle({ burst: { limit: 10, ttl: 10000 } })
  @ApiOperation({ summary: 'Spend coins to spin the Bingooo reward wheel' })
  spinWheel(@Req() req: any) {
    return this.rewardsService.spinWheel(req.user.id);
  }

  @Post('tasks/claim')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @Throttle({ burst: { limit: 10, ttl: 10000 } })
  @ApiOperation({ summary: 'Claim coins for completing a reward task' })
  claimTask(@Req() req: any, @Body() dto: ClaimTaskDto) {
    return this.rewardsService.claimTask(req.user.id, dto.taskId);
  }

  @Post('referral/claim')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @Throttle({ burst: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Redeem a friend referral code for +100 coins each' })
  claimReferral(@Req() req: any, @Body() dto: ClaimReferralDto) {
    return this.rewardsService.claimReferral(req.user.id, dto.referralCode);
  }

  @Post('redeem')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @Throttle({ burst: { limit: 10, ttl: 10000 } })
  @ApiOperation({ summary: 'Redeem accumulated coins for a checkout coupon' })
  redeemCoins(@Req() req: any, @Body() dto: RedeemRewardDto) {
    return this.rewardsService.redeemCoins(req.user.id, dto.optionId);
  }

  @Get('admin/overview')
  @UseGuards(AuthGuard, RolesGuard)
  @Permissions('coupons.manage')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get Spin Wheel config, coin wallets, and reward analytics (Admin)' })
  getAdminOverview() {
    return this.rewardsService.getAdminOverview();
  }

  @Put('admin/config')
  @UseGuards(AuthGuard, RolesGuard)
  @Permissions('coupons.manage')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update live Spin Wheel odds, coin values, and milestone threshold (Admin)' })
  updateAdminConfig(@Body() dto: UpdateRewardsConfigDto) {
    return this.rewardsService.updateRewardsConfig(dto);
  }

  @Post('admin/adjust-coins')
  @UseGuards(AuthGuard, RolesGuard)
  @Permissions('coupons.manage')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Credit or deduct customer reward coins (Admin)' })
  adjustCoins(@Body() dto: AdjustCoinsDto) {
    return this.rewardsService.adjustCoinsAdmin(dto.userId, dto.delta, dto.reason);
  }
}
