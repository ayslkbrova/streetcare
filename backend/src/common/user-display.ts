import { ForbiddenException } from '@nestjs/common';
import { UserEntity } from '../database/entities/user.entity';

/** Public name for a user — never expose the email in public lists. */
export function displayName(user?: UserEntity | null): string {
  const first = user?.profile?.firstName?.trim() ?? '';
  const last = user?.profile?.lastName?.trim() ?? '';
  return [first, last].filter(Boolean).join(' ') || 'StreetCare member';
}

/** Throws 403 if the record does not belong to the current user. */
export function assertOwner(ownerId: number, currentUserId: number, what = 'resource'): void {
  if (ownerId !== currentUserId) {
    throw new ForbiddenException(`You can only modify your own ${what}`);
  }
}

/** Relations needed to build displayName() */
export const USER_WITH_PROFILE = { user: { profile: true } } as const;
