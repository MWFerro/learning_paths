import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { LearningPathComponent } from './components/learning-path/learning-path.component';
import { LearningPathSimpleComponent } from './components/learning-path/learning-path-simple.component';

const routes: Routes = [
  { path: 'path/:id', component: LearningPathComponent },
  { path: 'simple/:id', component: LearningPathSimpleComponent },
  { path: '', redirectTo: '/path/path-1', pathMatch: 'full' },
  { path: '**', redirectTo: '/path/path-1' }
];

@NgModule({
  declarations: [
    AppComponent,
    LearningPathComponent,
    LearningPathSimpleComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    RouterModule.forRoot(routes)
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
