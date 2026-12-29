import { ForbiddenException } from '@nestjs/common';
import type { PrismaService } from '../../prisma/prisma.service.js';
import type { ValidationService } from '../validation/validation.service.js';
import { ArchitectureService, MAX_ARCHITECTURES_PER_USER } from './architecture.service.js';

const NOW = new Date('2026-12-29T00:00:00Z');
const SOURCE_ROW = { id: 'source', userId: 'user-a', name: '원본', graphJson: { nodes: [], edges: [] }, isSample: false };

function createService(ownedCount: number) {
  const create = vi.fn(({ data }: { data: Record<string, unknown> }) =>
    Promise.resolve({ id: 'new', isPublic: false, shareToken: null, createdAt: NOW, updatedAt: NOW, ...data }),
  );
  const architecture = {
    create,
    count: vi.fn(() => Promise.resolve(ownedCount)),
    findFirst: vi.fn(() => Promise.resolve(null)),
    findUnique: vi.fn(() => Promise.resolve(SOURCE_ROW)),
  };
  const transactionClient = { architecture, $executeRaw: vi.fn(() => Promise.resolve(0)) };
  const prisma = {
    architecture,
    $transaction: (run: (client: typeof transactionClient) => unknown) => run(transactionClient),
  };
  const service = new ArchitectureService(prisma as unknown as PrismaService, {} as ValidationService);
  return { service, create };
}

const newDesign = { name: '새 설계', graph: { nodes: [], edges: [] } };

describe('ArchitectureService 설계 개수 제한', () => {
  it('한도보다 하나 적으면 만들 수 있다', async () => {
    const { service, create } = createService(MAX_ARCHITECTURES_PER_USER - 1);

    await service.create('user-a', newDesign);

    expect(create).toHaveBeenCalledTimes(1);
  });

  it('한도에 닿으면 새로 만들기를 거절하고 이유를 알려준다', async () => {
    const { service, create } = createService(MAX_ARCHITECTURES_PER_USER);

    await expect(service.create('user-a', newDesign)).rejects.toThrow(ForbiddenException);
    await expect(service.create('user-a', newDesign)).rejects.toThrow(`${MAX_ARCHITECTURES_PER_USER}개까지`);
    expect(create).not.toHaveBeenCalled();
  });

  it('한도에 닿으면 복제도 거절한다', async () => {
    const { service, create } = createService(MAX_ARCHITECTURES_PER_USER);

    await expect(service.duplicate('source', 'user-a')).rejects.toThrow(ForbiddenException);
    expect(create).not.toHaveBeenCalled();
  });
});
