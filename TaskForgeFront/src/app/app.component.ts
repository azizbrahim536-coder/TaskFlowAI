import {
  Component,
  OnInit
} from '@angular/core';

import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';

import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem
} from '@angular/cdk/drag-drop';

import {
  KanbanTask,
  TaskPositionRequest,
  TaskPriority,
  TaskStatistics,
  TaskStatus
} from './Entity/KanbanTask';

import {
  KanbanTaskService
} from './Services/kanban-task.service';

import {
  AiTaskService
} from './Services/ai-task.service';

import {
  AiLanguage,
  GenerateSubtasksRequest
} from './Entity/AiSubtask';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: [
    './app.component.css'
  ]
})
export class AppComponent implements OnInit {

  taskForm: FormGroup;
  aiForm: FormGroup;

  generatedTasks: KanbanTask[] = [];

  aiGenerating = false;
  aiSaving = false;

  aiErrorMessage = '';
  aiSuccessMessage = '';

  todoTasks: KanbanTask[] = [];
  inProgressTasks: KanbanTask[] = [];
  doneTasks: KanbanTask[] = [];

  statistics: TaskStatistics = {
    total: 0,
    todo: 0,
    inProgress: 0,
    done: 0,
    overdue: 0
  };

  searchControl = new FormControl('');
  statusFilterControl = new FormControl('');
  priorityFilterControl = new FormControl('');

  editingId: number | null = null;

  loading = false;
  saving = false;
  reordering = false;

  errorMessage = '';
  successMessage = '';

  constructor(
    private taskService: KanbanTaskService,
    private formBuilder: FormBuilder,
    private aiTaskService: AiTaskService
  ) {
    this.taskForm = this.formBuilder.group({
      title: [
        '',
        [
          Validators.required,
          Validators.maxLength(150)
        ]
      ],

      description: [
        '',
        [
          Validators.maxLength(3000)
        ]
      ],

      priority: [
        'MEDIUM',
        Validators.required
      ],

      status: [
        'TODO',
        Validators.required
      ],

      dueDate: [
        ''
      ]
    });

    this.aiForm = this.formBuilder.group({
      projectTitle: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(150)
        ]
      ],

      description: [
        '',
        Validators.maxLength(3000)
      ],

      finalDueDate: [
        ''
      ],

      subtaskCount: [
        5,
        [
          Validators.required,
          Validators.min(2),
          Validators.max(12)
        ]
      ],

      defaultPriority: [
        'MEDIUM',
        Validators.required
      ],

      language: [
        'fr',
        Validators.required
      ]
    });
  }

  ngOnInit(): void {
    this.loadTasks();
    this.loadStatistics();
  }

  loadTasks(): void {
    this.loading = true;
    this.errorMessage = '';

    this.taskService.getTasks({
      search:
        this.searchControl.value ?? '',

      status:
        (
          this.statusFilterControl.value ?? ''
        ) as TaskStatus | '',

      priority:
        (
          this.priorityFilterControl.value ?? ''
        ) as TaskPriority | ''
    }).subscribe({
      next: tasks => {
        this.splitTasks(tasks);
        this.loading = false;
      },

      error: error => {
        console.error(error);

        this.errorMessage =
          'Impossible de charger les tâches. Vérifiez que le backend fonctionne.';

        this.loading = false;
      }
    });
  }

  loadStatistics(): void {
    this.taskService
      .getStatistics()
      .subscribe({
        next: statistics => {
          this.statistics = statistics;
        },

        error: error => {
          console.error(
            'Erreur statistiques :',
            error
          );
        }
      });
  }

  saveTask(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const value =
      this.taskForm.getRawValue();

    const existingTask =
      this.findTaskById(
        this.editingId
      );

    const task: KanbanTask = {
      title:
        String(value.title).trim(),

      description:
        String(
          value.description ?? ''
        ).trim(),

      priority:
        value.priority as TaskPriority,

      status:
        value.status as TaskStatus,

      dueDate:
        value.dueDate || null,

      position:
        existingTask?.position ?? 0
    };

    this.saving = true;

    const request =
      this.editingId === null
        ? this.taskService.createTask(task)
        : this.taskService.updateTask(
            this.editingId,
            task
          );

    request.subscribe({
      next: () => {
        const wasEditing =
          this.editingId !== null;

        this.resetForm();

        this.successMessage =
          wasEditing
            ? 'La tâche a été modifiée.'
            : 'La tâche a été ajoutée.';

        this.loadTasks();
        this.loadStatistics();

        this.saving = false;
      },

      error: error => {
        console.error(error);

        this.errorMessage =
          error?.error?.message ||
          'Impossible d’enregistrer la tâche.';

        this.saving = false;
      }
    });
  }

  editTask(
    task: KanbanTask
  ): void {
    if (task.id === undefined) {
      return;
    }

    this.editingId = task.id;

    this.errorMessage = '';
    this.successMessage = '';

    this.taskForm.patchValue({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ?? ''
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  deleteTask(
    task: KanbanTask
  ): void {
    if (task.id === undefined) {
      return;
    }

    const confirmed =
      window.confirm(
        `Voulez-vous supprimer la tâche "${task.title}" ?`
      );

    if (!confirmed) {
      return;
    }

    this.taskService
      .deleteTask(task.id)
      .subscribe({
        next: () => {
          if (
            this.editingId === task.id
          ) {
            this.resetForm();
          }

          this.successMessage =
            'La tâche a été supprimée.';

          this.loadTasks();
          this.loadStatistics();
        },

        error: error => {
          console.error(error);

          this.errorMessage =
            'Impossible de supprimer la tâche.';
        }
      });
  }

  drop(
    event: CdkDragDrop<KanbanTask[]>,
    _targetStatus: TaskStatus
  ): void {
    if (this.reordering) {
      return;
    }

    if (
      event.previousContainer ===
      event.container
    ) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }

    this.updatePositions(
      this.todoTasks,
      'TODO'
    );

    this.updatePositions(
      this.inProgressTasks,
      'IN_PROGRESS'
    );

    this.updatePositions(
      this.doneTasks,
      'DONE'
    );

    const requests:
      TaskPositionRequest[] = [

      ...this.createPositionRequests(
        this.todoTasks,
        'TODO'
      ),

      ...this.createPositionRequests(
        this.inProgressTasks,
        'IN_PROGRESS'
      ),

      ...this.createPositionRequests(
        this.doneTasks,
        'DONE'
      )
    ];

    this.reordering = true;

    this.taskService
      .reorderTasks(requests)
      .subscribe({
        next: () => {
          this.reordering = false;
          this.loadStatistics();
        },

        error: error => {
          console.error(
            'Erreur drag and drop :',
            error
          );

          this.errorMessage =
            'Impossible d’enregistrer le déplacement.';

          this.reordering = false;
          this.loadTasks();
        }
      });
  }

  resetForm(): void {
    this.editingId = null;

    this.taskForm.reset({
      title: '',
      description: '',
      priority: 'MEDIUM',
      status: 'TODO',
      dueDate: ''
    });
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.statusFilterControl.setValue('');
    this.priorityFilterControl.setValue('');

    this.loadTasks();
  }

  isOverdue(
    task: KanbanTask
  ): boolean {
    if (
      !task.dueDate ||
      task.status === 'DONE'
    ) {
      return false;
    }

    return task.dueDate <
      this.getToday();
  }

  getPriorityLabel(
    priority: TaskPriority
  ): string {
    const labels:
      Record<TaskPriority, string> = {

      LOW: 'Faible',
      MEDIUM: 'Moyenne',
      HIGH: 'Élevée'
    };

    return labels[priority];
  }

  getStatusLabel(
    status: TaskStatus
  ): string {
    const labels:
      Record<TaskStatus, string> = {

      TODO: 'À faire',
      IN_PROGRESS: 'En cours',
      DONE: 'Terminée'
    };

    return labels[status];
  }

  trackTask(
    _index: number,
    task: KanbanTask
  ): number | undefined {
    return task.id;
  }

  generateSubtasks(): void {
    this.aiErrorMessage = '';
    this.aiSuccessMessage = '';

    if (this.aiForm.invalid) {
      this.aiForm.markAllAsTouched();
      return;
    }

    const value =
      this.aiForm.getRawValue();

    const request:
      GenerateSubtasksRequest = {

      projectTitle:
        String(value.projectTitle).trim(),

      description:
        String(
          value.description ?? ''
        ).trim(),

      finalDueDate:
        value.finalDueDate || null,

      subtaskCount:
        Number(value.subtaskCount),

      defaultPriority:
        value.defaultPriority as TaskPriority,

      language:
        value.language as AiLanguage
    };

    this.aiGenerating = true;
    this.generatedTasks = [];

    this.aiTaskService
      .generateSubtasks(request)
      .subscribe({
        next: response => {
          this.generatedTasks =
            response.tasks.map(
              (task, index) => ({
                ...task,
                id: undefined,
                status: 'TODO',
                position: index
              })
            );

          this.aiSuccessMessage =
            `${response.taskCount} sous-tâches générées.`;

          this.aiGenerating = false;
        },

        error: error => {
          console.error(
            'Erreur IA :',
            error
          );

          this.aiErrorMessage =
            error?.error?.message ||
            'Impossible de générer les sous-tâches.';

          this.aiGenerating = false;
        }
      });
  }

  removeGeneratedTask(
    index: number
  ): void {
    this.generatedTasks.splice(
      index,
      1
    );

    this.generatedTasks =
      this.generatedTasks.map(
        (task, taskIndex) => ({
          ...task,
          position: taskIndex
        })
      );

    if (
      this.generatedTasks.length === 0
    ) {
      this.aiSuccessMessage = '';
    }
  }

  clearGeneratedTasks(): void {
    this.generatedTasks = [];
    this.aiErrorMessage = '';
    this.aiSuccessMessage = '';
  }

  saveGeneratedTasks(): void {
    this.aiErrorMessage = '';
    this.aiSuccessMessage = '';

    if (
      this.generatedTasks.length === 0
    ) {
      this.aiErrorMessage =
        'Aucune sous-tâche à enregistrer.';

      return;
    }

    const containsInvalidTask =
      this.generatedTasks.some(
        task =>
          !task.title?.trim() ||
          !task.priority
      );

    if (containsInvalidTask) {
      this.aiErrorMessage =
        'Certaines sous-tâches sont invalides.';

      return;
    }

    const tasksToSave:
      KanbanTask[] =

      this.generatedTasks.map(
        (task, index) => ({
          title:
            task.title.trim(),

          description:
            task.description?.trim() || '',

          priority:
            task.priority,

          status:
            'TODO',

          dueDate:
            task.dueDate || null,

          position:
            index
        })
      );

    this.aiSaving = true;

    this.taskService
      .createTasks(tasksToSave)
      .subscribe({
        next: savedTasks => {
          this.aiSuccessMessage =
            `${savedTasks.length} sous-tâches enregistrées avec succès.`;

          this.generatedTasks = [];
          this.aiSaving = false;

          this.loadTasks();
          this.loadStatistics();
        },

        error: error => {
          console.error(
            'Erreur enregistrement IA :',
            error
          );

          this.aiErrorMessage =
            error?.error?.message ||
            'Impossible d’enregistrer les sous-tâches.';

          this.aiSaving = false;
        }
      });
  }

  private splitTasks(
    tasks: KanbanTask[]
  ): void {
    this.todoTasks = tasks
      .filter(
        task => task.status === 'TODO'
      )
      .sort(
        (first, second) =>
          first.position -
          second.position
      );

    this.inProgressTasks = tasks
      .filter(
        task =>
          task.status === 'IN_PROGRESS'
      )
      .sort(
        (first, second) =>
          first.position -
          second.position
      );

    this.doneTasks = tasks
      .filter(
        task => task.status === 'DONE'
      )
      .sort(
        (first, second) =>
          first.position -
          second.position
      );
  }

  private updatePositions(
    tasks: KanbanTask[],
    status: TaskStatus
  ): void {
    tasks.forEach(
      (task, index) => {
        task.status = status;
        task.position = index;
      }
    );
  }

  private createPositionRequests(
    tasks: KanbanTask[],
    status: TaskStatus
  ): TaskPositionRequest[] {
    return tasks
      .filter(
        task =>
          task.id !== undefined
      )
      .map(
        (task, index) => ({
          id: task.id!,
          status,
          position: index
        })
      );
  }

  private findTaskById(
    id: number | null
  ): KanbanTask | undefined {
    if (id === null) {
      return undefined;
    }

    return [
      ...this.todoTasks,
      ...this.inProgressTasks,
      ...this.doneTasks
    ].find(
      task => task.id === id
    );
  }

  private getToday(): string {
    const today = new Date();

    const year =
      today.getFullYear();

    const month = String(
      today.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      today.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
}
