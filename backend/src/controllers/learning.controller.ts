import { Controller, Get, Post, Param, HttpCode, HttpStatus, UsePipes, ValidationPipe, Body } from '@nestjs/common';
import { LearningService } from '../services/learning.service';
import { LearningPathWithProgress } from '../types/learning.types';

@Controller('api/paths')
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  @Get(':id')
  async getLearningPath(@Param('id') pathId: string): Promise<LearningPathWithProgress> {
    return await this.learningService.getLearningPathWithProgress(pathId);
  }

  @Post(':pathId/modules/:moduleId/complete')
  @HttpCode(HttpStatus.OK)
  async markModuleAsCompleted(
    @Param('pathId') pathId: string,
    @Param('moduleId') moduleId: string,
  ): Promise<LearningPathWithProgress> {
    return await this.learningService.markModuleAsCompleted(pathId, moduleId);
  }

  @Get()
  async getAllLearningPaths() {
    return await this.learningService.getAllLearningPaths();
  }
  
  @Post('reset')
  async resetProgress() {
    await this.learningService.resetProgress();
    return { message: 'Progress reset successfully' };
  }
}
