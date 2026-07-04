import {
  HttpClient
} from '@angular/common/http';

import {
  Injectable
} from '@angular/core';

import {
  Observable
} from 'rxjs';

import {
  GenerateSubtasksRequest,
  GenerateSubtasksResponse
} from '../Entity/AiSubtask';

@Injectable({
  providedIn: 'root'
})
export class AiTaskService {

  private readonly apiUrl =
    'http://localhost:5002/api/ai';

  constructor(
    private http: HttpClient
  ) {}

  generateSubtasks(
    request: GenerateSubtasksRequest
  ): Observable<GenerateSubtasksResponse> {

    return this.http
      .post<GenerateSubtasksResponse>(
        `${this.apiUrl}/generate-subtasks`,
        request
      );
  }

  health(): Observable<unknown> {
    return this.http.get(
      `${this.apiUrl}/health`
    );
  }
}
