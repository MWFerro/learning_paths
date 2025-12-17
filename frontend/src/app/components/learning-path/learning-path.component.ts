import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { LearningApiService } from '../../services/learning-api.service';
import { LearningPathWithProgress } from '../../types/learning.types';

@Component({
  selector: 'app-learning-path',
  templateUrl: './learning-path.component.html',
  styleUrls: ['./learning-path.component.scss']
})
export class LearningPathComponent implements OnInit {
  learningPath: LearningPathWithProgress | null = null;
 loading = true;
 error: string | null = null;
  selectedFilter: 'all' | 'incomplete' | 'locked' = 'all';

  constructor(
    private route: ActivatedRoute,
    private learningApiService: LearningApiService,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit(): void {
    const pathId = this.route.snapshot.paramMap.get('id');
    if (pathId) {
      this.loadLearningPath(pathId);
    }
  }

  loadLearningPath(pathId: string): void {
    this.loading = true;
    this.error = null;
    
    this.learningApiService.getLearningPath(pathId).subscribe({
      next: (data) => {
        this.learningPath = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = err;
        this.loading = false;
      }
    });
  }

  markModuleAsCompleted(moduleId: string): void {
    if (!this.learningPath) return;
    
    const scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
    
    this.learningApiService.markModuleAsCompleted(this.learningPath.id, moduleId).subscribe({
      next: (updatedPath) => {
        this.learningPath = updatedPath;
        setTimeout(() => {
          window.scrollTo(0, scrollPosition);
        }, 0);
      },
      error: (err) => {
        this.error = err;
      }
    });
  }
  
  resetProgress(): void {
    const scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
    
    this.learningApiService.resetProgress().subscribe({
      next: () => {
        if (this.learningPath) {
          this.loadLearningPath(this.learningPath.id);
          setTimeout(() => {
            window.scrollTo(0, scrollPosition);
          }, 0);
        }
      },
      error: (err) => {
        this.error = err;
      }
    });
  }

  get filteredModules() {
    if (!this.learningPath) return [];
    
    switch (this.selectedFilter) {
      case 'incomplete':
        return this.learningPath.learningPathModules.filter(m => !m.completed);
      case 'locked':
        return this.learningPath.learningPathModules.filter(m => m.locked);
      default:
        return this.learningPath.learningPathModules;
    }
 }
  
  formatDescription(description: string): SafeHtml {
    if (!description) return '';
    const parts = description.split('\n');
    if (parts.length > 1) {
      const titlePart = parts[0].replace(/^"|"$/g, '');
      const bodyPart = parts.slice(1).join('\n');
      const formatted = `<h3>${titlePart}</h3><p>${bodyPart.replace(/\n/g, '<br>')}</p>`;
      return this.sanitizer.bypassSecurityTrustHtml(formatted);
    } else {
      const formatted = description.replace(/\n/g, '<br>');
      return this.sanitizer.bypassSecurityTrustHtml(formatted);
    }
  }
  
   getModuleTitle(moduleId: string): string {
    const moduleMap: { [key: string]: string } = {
      'mod-1': 'Architecture Fundamentals',
      'mod-2': 'Team Collaboration Patterns',
      'mod-3': 'Micro-Frontends Concepts',
      'mod-4': 'AI-Assisted Development',
      'mod-5': 'Scaling Strategies',
      'german-1': 'Basic German Phrases',
      'german-2': 'Common Expressions',
      'german-3': 'Conversational Patterns',
      'german-4': 'Advanced Dialogues'
    };
    return moduleMap[moduleId] || moduleId;
  }
  
   getModuleTime(moduleId: string): number {
    const timeMap: { [key: string]: number } = {
      'mod-1': 30,
      'mod-2': 45,
      'mod-3': 60,
      'mod-4': 75,
      'mod-5': 45,
      'german-1': 40,
      'german-2': 50,
      'german-3': 60,
      'german-4': 70
    };
    return timeMap[moduleId] || 0;
  }
  
  getPrerequisites(moduleId: string): string[] {
    if (!this.learningPath) return [];
    
    const pathModule = this.learningPath.learningPathModules.find(m => m.moduleId === moduleId);
    return [];
  }
  
  getPrerequisitesDisplay(moduleId: string): string {
    const prereqs = this.getPrerequisites(moduleId);
    return prereqs.join(', ');
  }
  
  getStatusText(module: any): string {
    if (module.completed) return 'Completed';
    if (module.locked) return 'Locked';
    return 'Available';
  }
}
