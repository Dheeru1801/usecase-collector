import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Idea, IdeaSubmissionPayload, IdeaSubmissionResponse } from '../models/idea.model';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly apiUrl = '/api/ideas';

  constructor(private http: HttpClient) {}

  submitIdea(idea: IdeaSubmissionPayload): Observable<IdeaSubmissionResponse> {
    return this.http.post<IdeaSubmissionResponse>(this.apiUrl, idea);
  }

  getIdeas(): Observable<Idea[]> {
    return this.http.get<Idea[]>(this.apiUrl);
  }
}
