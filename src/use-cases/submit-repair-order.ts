import type { DataSource } from 'typeorm';
import { RepairOrder } from '../entities/RepairOrder';
import { submitRepairOrderInputSchema, type SubmitRepairOrderInput } from '../domain/repair-order';
import { DAILY_LIMIT_MESSAGE, isDailyLimitReached, localDayRange } from '../domain/daily-limit';

export type SubmitRepairOrderResult =
  | { ok: true; id: number }
  | { ok: false; code: 'INVALID_INPUT' | 'DAILY_LIMIT_EXCEEDED'; message: string };

export async function submitRepairOrder(
  ds: DataSource,
  input: SubmitRepairOrderInput,
  now: Date = new Date(),
): Promise<SubmitRepairOrderResult> {
  const parsed = submitRepairOrderInputSchema.safeParse(input);
  if (!parsed.success) {
    const detail = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('；');
    return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };
  }

  const data = parsed.data;
  const repo = ds.getRepository(RepairOrder);
  const { start, end } = localDayRange(now);
  const todayCount = await repo
    .createQueryBuilder('o')
    .where('o.submitterId = :submitterId', { submitterId: data.submitterId })
    .andWhere('o.submitTime >= :start AND o.submitTime < :end', {
      start: start.toISOString(),
      end: end.toISOString(),
    })
    .getCount();
  if (isDailyLimitReached(todayCount)) {
    return { ok: false, code: 'DAILY_LIMIT_EXCEEDED', message: DAILY_LIMIT_MESSAGE };
  }

  const saved = await repo.save(
    repo.create({
      ...data,
      status: 'pending',
      submitTime: now.toISOString(),
    }),
  );
  return { ok: true, id: saved.id };
}
