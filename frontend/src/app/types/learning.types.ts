export interface LearningModule {
  id: string;
  title: string;
  estimatedMinutes: number;
}

export interface LearningPathModule {
  moduleId: string;
  order: number;
  prerequisites: string[];
}

export interface LearningPath {
  id: string;
  title: string;
  description?: string;
  modules: LearningPathModule[];
}

export interface UserModuleProgress {
  moduleId: string;
  completed: boolean;
  completedAt?: string;
}

export interface LearningPathWithProgress {
  id: string;
  title: string;
  description?: string;
  learningPathModules: Array<{
    moduleId: string;
    order: number;
    locked: boolean;
    completed: boolean;
    completedAt?: string;
  }>;
  metadata: {
    totalModules: number;
    completedModules: number;
    completionRate: number;
  };
}
