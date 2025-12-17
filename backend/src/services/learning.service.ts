import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  LearningPath,
  LearningModule,
  UserModuleProgress,
  LearningPathWithProgress,
  LearningPathModule,
} from '../types/learning.types';

@Injectable()
export class LearningService {
  private learningPaths: LearningPath[] = [
    {
      id: 'path-1',
      title: 'Smart Architecture for Teams',
      description: '"Micro-Frontends Meet AI: Scaling Apps Like a Pro Architect."\nLearn AI-assisted strategies for breaking big apps into manageable, collaborative pieces.',
      modules: [
        {
          moduleId: 'mod-1',
          order: 1,
          prerequisites: [],
        },
        {
          moduleId: 'mod-2',
          order: 2,
          prerequisites: ['mod-1'],
        },
        {
          moduleId: 'mod-3',
          order: 3,
          prerequisites: ['mod-1', 'mod-2'],
        },
        {
          moduleId: 'mod-4',
          order: 4,
          prerequisites: ['mod-2', 'mod-3'],
        },
        {
          moduleId: 'mod-5',
          order: 5,
          prerequisites: ['mod-3', 'mod-4'],
        },
      ],
    },
    {
      id: 'path-2',
      title: 'AI-Driven German Mastery',
      description: '"Chatbot Conversations: Everyday German with AI Role-Play Partners." Practice real dialogues via AI tutors like Talkpal or Deutsch Mentor for natural fluency.',
      modules: [
        {
          moduleId: 'german-1',
          order: 1,
          prerequisites: [],
        },
        {
          moduleId: 'german-2',
          order: 2,
          prerequisites: ['german-1'],
        },
        {
          moduleId: 'german-3',
          order: 3,
          prerequisites: ['german-1', 'german-2'],
        },
        {
          moduleId: 'german-4',
          order: 4,
          prerequisites: ['german-2', 'german-3'],
        },
      ],
    },
  ];

  private modules: LearningModule[] = [
    {
      id: 'mod-1',
      title: 'Architecture Fundamentals',
      estimatedMinutes: 30,
    },
    {
      id: 'mod-2',
      title: 'Team Collaboration Patterns',
      estimatedMinutes: 45,
    },
    {
      id: 'mod-3',
      title: 'Micro-Frontends Concepts',
      estimatedMinutes: 60,
    },
    {
      id: 'mod-4',
      title: 'AI-Assisted Development',
      estimatedMinutes: 75,
    },
    {
      id: 'mod-5',
      title: 'Scaling Strategies',
      estimatedMinutes: 45,
    },
    {
      id: 'german-1',
      title: 'Basic German Phrases',
      estimatedMinutes: 40,
    },
    {
      id: 'german-2',
      title: 'Common Expressions',
      estimatedMinutes: 50,
    },
    {
      id: 'german-3',
      title: 'Conversational Patterns',
      estimatedMinutes: 60,
    },
    {
      id: 'german-4',
      title: 'Advanced Dialogues',
      estimatedMinutes: 70,
    },
  ];

  private initialUserProgress: UserModuleProgress[] = [
    { moduleId: 'mod-1', completed: true, completedAt: new Date().toISOString() },
    { moduleId: 'german-1', completed: true, completedAt: new Date().toISOString() },
  ];
  
  private userProgress: UserModuleProgress[] = [
    { moduleId: 'mod-1', completed: true, completedAt: new Date().toISOString() },
    { moduleId: 'german-1', completed: true, completedAt: new Date().toISOString() },
  ];

  async getLearningPathWithProgress(pathId: string): Promise<LearningPathWithProgress> {
    const path = this.learningPaths.find(p => p.id === pathId);
    if (!path) {
      throw new NotFoundException(`Learning path with ID ${pathId} not found`);
    }

    const pathModules = path.modules.map(lpModule => {
      const module = this.modules.find(m => m.id === lpModule.moduleId);
      if (!module) {
        throw new Error(`Module with ID ${lpModule.moduleId} not found`);
      }

      const progress = this.userProgress.find(p => p.moduleId === lpModule.moduleId);
      const completed = progress?.completed || false;
      const completedAt = progress?.completedAt;

      let locked = false;
      if (lpModule.prerequisites.length > 0) {
        locked = !lpModule.prerequisites.every(prereqId => {
          const prereqProgress = this.userProgress.find(p => p.moduleId === prereqId);
          return prereqProgress?.completed === true;
        });
      }

      if (completed) {
        locked = false;
      }

      return {
        moduleId: lpModule.moduleId,
        order: lpModule.order,
        locked,
        completed,
        completedAt,
      };
    });

    const totalModules = pathModules.length;
    const completedModules = pathModules.filter(m => m.completed).length;
    const completionRate = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

    return {
      id: path.id,
      title: path.title,
      description: path.description,
      learningPathModules: pathModules.sort((a, b) => a.order - b.order),
      metadata: {
        totalModules,
        completedModules,
        completionRate,
      },
    };
  }

  async getAllLearningPaths(): Promise<{ id: string; title: string; description?: string; stats: { totalModules: number; completedModules: number; completionRate: number; } }[]> {
    return await Promise.all(this.learningPaths.map(async path => {
      const pathWithProgress = await this.getLearningPathWithProgress(path.id);
      return {
        id: path.id,
        title: path.title,
        description: path.description,
        stats: pathWithProgress.metadata,
      };
    }));
  }

  async markModuleAsCompleted(pathId: string, moduleId: string): Promise<LearningPathWithProgress> {
    const path = this.learningPaths.find(p => p.id === pathId);
    if (!path) {
      throw new NotFoundException(`Learning path with ID ${pathId} not found`);
    }

    const pathModule = path.modules.find(pm => pm.moduleId === moduleId);
    if (!pathModule) {
      throw new NotFoundException(`Module with ID ${moduleId} not found in path ${pathId}`);
    }

    if (pathModule.prerequisites.length > 0) {
      const allPrereqsMet = pathModule.prerequisites.every(prereqId => {
        const prereqProgress = this.userProgress.find(p => p.moduleId === prereqId);
        return prereqProgress?.completed === true;
      });

      if (!allPrereqsMet) {
        throw new BadRequestException(`Cannot complete module ${moduleId}. Prerequisites not met.`);
      }
    }

    const existingProgressIndex = this.userProgress.findIndex(p => p.moduleId === moduleId);
    if (existingProgressIndex !== -1) {
      this.userProgress[existingProgressIndex].completed = true;
      if (!this.userProgress[existingProgressIndex].completedAt) {
        this.userProgress[existingProgressIndex].completedAt = new Date().toISOString();
      }
    } else {
      this.userProgress.push({
        moduleId,
        completed: true,
        completedAt: new Date().toISOString(),
      });
    }

    return await this.getLearningPathWithProgress(pathId);
  }
  
  async resetProgress(): Promise<void> {
    this.userProgress = JSON.parse(JSON.stringify(this.initialUserProgress));
  }
}
