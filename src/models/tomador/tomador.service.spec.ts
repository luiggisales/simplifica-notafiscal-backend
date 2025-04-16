import { Test, TestingModule } from '@nestjs/testing';
import { TomadorService } from './tomador.service';

describe('TomadorService', () => {
  let service: TomadorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TomadorService],
    }).compile();

    service = module.get<TomadorService>(TomadorService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
