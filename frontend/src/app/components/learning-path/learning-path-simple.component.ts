import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LearningApiService } from '../../services/learning-api.service';
import { LearningPathWithProgress } from '../../types/learning.types';

@Component({
  selector: 'app-learning-path-simple',
  templateUrl: './learning-path-simple.component.html',
  styleUrls: ['./learning-path.component.scss']
})
export class LearningPathSimpleComponent implements OnInit {
  learningPath: LearningPathWithProgress | null = null;
  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private learningApiService: LearningApiService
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
}
