import { Test, TestingModule } from '@nestjs/testing';
import { TomadorController } from './tomador.controller';
import { TomadorService } from './tomador.service';

describe('TomadorController', () => {
  let controller: TomadorController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TomadorController],
      providers: [TomadorService],
    }).compile();

    controller = module.get<TomadorController>(TomadorController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
