import type { Prisma, PrismaClient } from '@prisma/client';

type PrismaOrTx = PrismaClient | Prisma.TransactionClient;

export const AUDIT_ACTIONS = {
  COMPANY_APPROVED: 'COMPANY_APPROVED',
  COMPANY_REJECTED: 'COMPANY_REJECTED',
  COMPANY_SUSPENDED: 'COMPANY_SUSPENDED',
  COMPANY_REACTIVATED: 'COMPANY_REACTIVATED',
  SERVICE_AREA_CREATED: 'SERVICE_AREA_CREATED',
  SERVICE_AREA_UPDATED: 'SERVICE_AREA_UPDATED',
  SERVICE_AREA_ACTIVATED: 'SERVICE_AREA_ACTIVATED',
  SERVICE_AREA_DEACTIVATED: 'SERVICE_AREA_DEACTIVATED',
  SERVICE_AREA_DELETED: 'SERVICE_AREA_DELETED',
  APPLICATION_VIEWED: 'APPLICATION_VIEWED',
  APPLICATION_APPROVED: 'APPLICATION_APPROVED',
  APPLICATION_REJECTED: 'APPLICATION_REJECTED',
  // Phase 7 (پنل ادمین) — مدیریت کاربران
  USER_ACTIVATED: 'USER_ACTIVATED',
  USER_DEACTIVATED: 'USER_DEACTIVATED',
  // Phase 7 (پنل ادمین) — تأیید پهپادها
  DRONE_VERIFIED: 'DRONE_VERIFIED',
  DRONE_REJECTED: 'DRONE_REJECTED',
  DRONE_VERIFICATION_RESET: 'DRONE_VERIFICATION_RESET',
  // Phase 2 (پنل شرکت) — تغییر رمز عبور (عمومی برای همه نقش‌ها)
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
} as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];

export interface AuditEventInput {
  actorUserId?: string | null;
  action: AuditAction;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}

export async function recordAudit(client: PrismaOrTx, input: AuditEventInput): Promise<void> {
  await client.auditLog.create({
    data: {
      actorUserId: input.actorUserId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: (input.metadata ?? undefined) as never,
    },
  });
}
