import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import type { RewardRedeemOptionId, RewardTaskId, WheelSliceId } from '@bingooo/types';

export class ClaimTaskDto {
  @IsString()
  @IsIn([
    'google_review',
    'instagram_follow',
    'youtube_subscribe',
    'whatsapp_community',
    'daily_checkin',
    'complete_profile',
  ])
  taskId!: RewardTaskId;
}

export class ClaimReferralDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  referralCode!: string;
}

export class RedeemRewardDto {
  @IsString()
  @IsIn(['redeem_flat_100', 'redeem_pct_10', 'redeem_pct_15', 'redeem_free_custom_tshirt'])
  optionId!: RewardRedeemOptionId;
}

export class SliceWeightDto {
  @IsString()
  @IsIn(['discount_5', 'bad_luck', 'discount_10', 'mystery_gift', 'discount_15'])
  id!: WheelSliceId;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  label?: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  shortLabel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  description?: string;

  @IsInt()
  @Min(0)
  @Max(1000)
  weight!: number;
}

export class UpdateRewardsConfigDto {
  @IsInt()
  @Min(1)
  @Max(1000)
  spinCost!: number;

  @IsInt()
  @Min(0)
  @Max(500)
  welcomeCoins!: number;

  @IsInt()
  @Min(0)
  @Max(500)
  orderRewardCoins!: number;

  @IsInt()
  @Min(0)
  @Max(500)
  referralRewardCoins!: number;

  @IsInt()
  @Min(50)
  @Max(5000)
  freeTshirtThreshold!: number;

  @IsInt()
  @Min(100)
  @Max(5000)
  freeTshirtValue!: number;

  @IsInt()
  @Min(0)
  @Max(500)
  reviewCoins!: number;

  @IsInt()
  @Min(0)
  @Max(500)
  followCoins!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(500)
  youtubeCoins?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(500)
  whatsappCoins?: number;

  @IsInt()
  @Min(0)
  @Max(500)
  dailyCheckinCoins!: number;

  @IsBoolean()
  dailyCheckinRequiresPurchase!: boolean;

  @IsInt()
  @Min(0)
  @Max(500)
  profileCoins!: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SliceWeightDto)
  slices!: SliceWeightDto[];
}

export class AdjustCoinsDto {
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsInt()
  @Min(-5000)
  @Max(5000)
  delta!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  reason!: string;
}
