import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  KanbanTask,
  TaskFilters,
  TaskPositionRequest,
  TaskStatistics
} from '../Entity/KanbanTask';

@Injectable({
  providedIn: 'root'
})
export class KanbanTaskService {

  private readonly apiUrl =
    'http://localhost:8081/api/tasks';

  constructor(
    private http: HttpClient
  ) {}

  getTasks(
    filters: TaskFilters = {}
  ): Observable<KanbanTask[]> {

    let params = new HttpParams();

    if (filters.search?.trim()) {
      params = params.set(
        'search',
        filters.search.trim()
      );
    }

    if (filters.status) {
      params = params.set(
        'status',
        filters.status
      );
    }

    if (filters.priority) {
      params = params.set(
        'priority',
        filters.priority
      );
    }

    return this.http.get<KanbanTask[]>(
      this.apiUrl,
      { params }
    );
  }

  getTaskById(
    id: number
  ): Observable<KanbanTask> {

    return this.http.get<KanbanTask>(
      `${this.apiUrl}/${id}`
    );
  }

  createTask(
    task: KanbanTask
  ): Observable<KanbanTask> {

    return this.http.post<KanbanTask>(
      this.apiUrl,
      task
    );
  }

  updateTask(
    id: number,
    task: KanbanTask
  ): Observable<KanbanTask> {

    return this.http.put<KanbanTask>(
      `${this.apiUrl}/${id}`,
      task
    );
  }

  reorderTasks(
    requests: TaskPositionRequest[]
  ): Observable<KanbanTask[]> {

    return this.http.put<KanbanTask[]>(
      `${this.apiUrl}/reorder`,
      requests
    );
  }

  deleteTask(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  getStatistics():
    Observable<TaskStatistics> {

    return this.http.get<TaskStatistics>(
      `${this.apiUrl}/statistics`
    );
  }
  createTasks(
  tasks: KanbanTask[]
): Observable<KanbanTask[]> {

  return this.http.post<KanbanTask[]>(
    `${this.apiUrl}/batch`,
    tasks
  );
}
}
