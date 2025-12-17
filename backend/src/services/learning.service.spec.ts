import { Test, TestingModule } from '@nestjs/testing';
import { LearningService } from './learning.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('LearningService', () => {
  let service: LearningService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LearningService],
    }).compile();

    service = module.get<LearningService>(LearningService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getLearningPathWithProgress', () => {
    it('should calculate locked/completed states correctly', async () => {
      await service['resetProgress']();
      
      const pathWithProgress = await service.getLearningPathWithProgress('path-1');
      
      // mod-1 should be completed from initial state
      const mod1 = pathWithProgress.learningPathModules.find(m => m.moduleId === 'mod-1');
      expect(mod1).toBeDefined();
      expect(mod1!.completed).toBe(true);
      expect(mod1!.locked).toBe(false);

      // mod-2 should be available (not locked) but not completed yet
      const mod2 = pathWithProgress.learningPathModules.find(m => m.moduleId === 'mod-2');
      expect(mod2).toBeDefined();
      expect(mod2!.completed).toBe(false);
      expect(mod2!.locked).toBe(false);

      // mod-3 should be locked because mod-2 is not completed yet
      const mod3 = pathWithProgress.learningPathModules.find(m => m.moduleId === 'mod-3');
      expect(mod3).toBeDefined();
      expect(mod3!.completed).toBe(false);
      expect(mod3!.locked).toBe(true);

      // Complete mod-2 to unlock mod-3
      await service.markModuleAsCompleted('path-1', 'mod-2');

      const updatedPathWithProgress = await service.getLearningPathWithProgress('path-1');

      // mod-3 should now be unlocked but not completed
      const updatedMod3 = updatedPathWithProgress.learningPathModules.find(m => m.moduleId === 'mod-3');
      expect(updatedMod3).toBeDefined();
      expect(updatedMod3!.completed).toBe(false);
      expect(updatedMod3!.locked).toBe(false);

      // Complete mod-3 to unlock mod-4
      await service.markModuleAsCompleted('path-1', 'mod-3');

      const updatedPathWithProgress2 = await service.getLearningPathWithProgress('path-1');

      // mod-4 should now be unlocked but not completed
      const mod4 = updatedPathWithProgress2.learningPathModules.find(m => m.moduleId === 'mod-4');
      expect(mod4).toBeDefined();
      expect(mod4!.completed).toBe(false);
      expect(mod4!.locked).toBe(false);
    });

    it('should calculate stats correctly', async () => {
      await service['resetProgress']();
      
      const pathWithProgress = await service.getLearningPathWithProgress('path-1');

      // Initially only mod-1 should be completed
      expect(pathWithProgress.metadata.totalModules).toBe(5);
      expect(pathWithProgress.metadata.completedModules).toBe(1);
      expect(pathWithProgress.metadata.completionRate).toBe(20);

      // Complete one more module and verify stats update
      await service.markModuleAsCompleted('path-1', 'mod-2');
      const updatedPathWithProgress = await service.getLearningPathWithProgress('path-1');
      
      expect(updatedPathWithProgress.metadata.completedModules).toBe(2);
      expect(updatedPathWithProgress.metadata.completionRate).toBe(40);
    });

    it('should handle missing path', async () => {
      await expect(service.getLearningPathWithProgress('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('markModuleAsCompleted', () => {
    it('should prevent completing locked modules', async () => {
      await service['resetProgress']();
      
      // mod-4 has prerequisites mod-2 and mod-3, neither of which are completed initially
      // So trying to complete mod-4 should fail with BadRequestException
      await expect(service.markModuleAsCompleted('path-1', 'mod-4')).rejects.toThrow(BadRequestException);
    });

    it('should successfully complete an available module', async () => {
      const result = await service.markModuleAsCompleted('path-1', 'mod-2');
      
      const mod2 = result.learningPathModules.find(m => m.moduleId === 'mod-2');
      expect(mod2).toBeDefined();
      expect(mod2!.completed).toBe(true);
      expect(mod2!.locked).toBe(false);
    });

    it('should be idempotent for already completed modules', async () => {
      const result = await service.markModuleAsCompleted('path-1', 'mod-1');
      
      const mod1 = result.learningPathModules.find(m => m.moduleId === 'mod-1');
      expect(mod1).toBeDefined();
      expect(mod1!.completed).toBe(true);
    });
  });

  describe('getAllLearningPaths', () => {
    it('should return all learning paths with stats', async () => {
      const allPaths = await service.getAllLearningPaths();
      
      expect(allPaths).toHaveLength(2);
      
      const smartArchPath = allPaths.find(p => p.id === 'path-1');
      expect(smartArchPath).toBeDefined();
      expect(smartArchPath!.title).toBe('Smart Architecture for Teams');
      expect(smartArchPath!.stats.totalModules).toBe(5);
      
      const germanPath = allPaths.find(p => p.id === 'path-2');
      expect(germanPath).toBeDefined();
      expect(germanPath!.title).toBe('AI-Driven German Mastery');
      expect(germanPath!.stats.totalModules).toBe(4);
    });
  });

  describe('resetProgress', () => {
    it('should reset user progress to initial state', async () => {
      await service['resetProgress']();
      
      await service.markModuleAsCompleted('path-1', 'mod-2');
      await service.markModuleAsCompleted('path-1', 'mod-3');
      
      const pathAfterCompletion = await service.getLearningPathWithProgress('path-1');
      expect(pathAfterCompletion.metadata.completedModules).toBeGreaterThan(1);
      
      await service.resetProgress();
      
      const pathAfterReset = await service.getLearningPathWithProgress('path-1');
      expect(pathAfterReset.metadata.completedModules).toBe(1);
    });
  });
});
