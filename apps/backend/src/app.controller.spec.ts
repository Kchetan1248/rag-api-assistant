import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { PrismaService } from './prisma/prisma.service';

// Avoid loading the real Prisma client (and needing a database) in unit tests.
jest.mock('./prisma/prisma.service', () => ({ PrismaService: class {} }));

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        { provide: PrismaService, useValue: {} },
        { provide: ConfigService, useValue: { get: () => undefined } },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('reports that the backend is running', () => {
    expect(appController.getHello()).toBe('Backend is running!');
  });
});
