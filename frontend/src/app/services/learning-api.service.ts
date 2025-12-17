import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { 
  LearningPathWithProgress,
  LearningPath
} from '../types/learning.types';

@Injectable({
  providedIn: 'root'
})
export class LearningApiService {
  private baseUrl = 'http://localhost:3000/api/paths';

  constructor(private http: HttpClient) { }

  getLearningPath(pathId: string): Observable<LearningPathWithProgress> {
    return this.http.get<LearningPathWithProgress>(`${this.baseUrl}/${pathId}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  getAllLearningPaths(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  markModuleAsCompleted(pathId: string, moduleId: string): Observable<LearningPathWithProgress> {
    return this.http.post<LearningPathWithProgress>(
      `${this.baseUrl}/${pathId}/modules/${moduleId}/complete`, 
      {}
    ).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unknown error occurred!';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = error.error.message;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    
    console.error(errorMessage);
    return throwError(() => errorMessage);
 }
  
  resetProgress(): Observable<any> {
    return this.http.post(`${this.baseUrl}/reset`, {})
      .pipe(
        catchError(this.handleError)
      );
  }
}
