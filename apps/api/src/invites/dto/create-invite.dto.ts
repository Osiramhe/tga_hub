export class CreateInviteDto {
  referrerId!: string;
  campaign!: string;
  source?: string;
  referrerName?: string;
  landingPath?: string;
}
