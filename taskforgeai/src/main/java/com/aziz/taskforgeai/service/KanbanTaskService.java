package com.aziz.taskforgeai.service;

import com.aziz.taskforgeai.dto.MoveTaskRequest;
import com.aziz.taskforgeai.dto.TaskPositionRequest;
import com.aziz.taskforgeai.entity.KanbanTask;
import com.aziz.taskforgeai.entity.TaskPriority;
import com.aziz.taskforgeai.entity.TaskStatus;
import com.aziz.taskforgeai.repository.KanbanTaskRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class KanbanTaskService {

    private final KanbanTaskRepository taskRepository;

    public KanbanTaskService(
            KanbanTaskRepository taskRepository
    ) {
        this.taskRepository = taskRepository;
    }

    public List<KanbanTask> getTasks(
            String search,
            TaskStatus status,
            TaskPriority priority
    ) {
        return taskRepository.searchTasks(
                cleanText(search),
                status,
                priority
        );
    }

    public KanbanTask getTaskById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Tâche introuvable avec l'identifiant : " + id
                ));
    }

    public KanbanTask createTask(KanbanTask task) {
        task.setId(null);

        if (task.getStatus() == null) {
            task.setStatus(TaskStatus.TODO);
        }

        if (task.getPriority() == null) {
            task.setPriority(TaskPriority.MEDIUM);
        }

        task.setPosition(
                getNextPosition(task.getStatus())
        );

        return taskRepository.save(task);
    }

    @Transactional
    public List<KanbanTask> createTasks(
            List<KanbanTask> tasks
    ) {
        if (tasks == null || tasks.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La liste des tâches est vide"
            );
        }

        if (tasks.size() > 50) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vous ne pouvez pas ajouter plus de 50 tâches"
            );
        }

        Map<TaskStatus, Integer> nextPositions =
                new LinkedHashMap<>();

        List<KanbanTask> preparedTasks =
                new ArrayList<>();

        for (KanbanTask task : tasks) {
            task.setId(null);

            TaskStatus status = task.getStatus() == null
                    ? TaskStatus.TODO
                    : task.getStatus();

            TaskPriority priority =
                    task.getPriority() == null
                            ? TaskPriority.MEDIUM
                            : task.getPriority();

            task.setStatus(status);
            task.setPriority(priority);

            int nextPosition =
                    nextPositions.computeIfAbsent(
                            status,
                            this::getNextPosition
                    );

            task.setPosition(nextPosition);

            nextPositions.put(
                    status,
                    nextPosition + 1
            );

            preparedTasks.add(task);
        }

        return taskRepository.saveAll(preparedTasks);
    }

    public KanbanTask updateTask(
            Long id,
            KanbanTask newTask
    ) {
        KanbanTask existingTask =
                getTaskById(id);

        TaskStatus oldStatus =
                existingTask.getStatus();

        existingTask.setTitle(
                newTask.getTitle()
        );

        existingTask.setDescription(
                newTask.getDescription()
        );

        existingTask.setPriority(
                newTask.getPriority()
        );

        existingTask.setDueDate(
                newTask.getDueDate()
        );

        if (
                newTask.getStatus() != null &&
                        newTask.getStatus() != oldStatus
        ) {
            existingTask.setStatus(
                    newTask.getStatus()
            );

            existingTask.setPosition(
                    getNextPosition(
                            newTask.getStatus()
                    )
            );
        }

        return taskRepository.save(
                existingTask
        );
    }

    public KanbanTask moveTask(
            Long id,
            MoveTaskRequest request
    ) {
        KanbanTask task =
                getTaskById(id);

        task.setStatus(
                request.status()
        );

        task.setPosition(
                request.position()
        );

        return taskRepository.save(task);
    }

    @Transactional
    public List<KanbanTask> reorderTasks(
            List<TaskPositionRequest> requests
    ) {
        if (requests == null || requests.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La liste de positions est vide"
            );
        }

        List<KanbanTask> updatedTasks =
                new ArrayList<>();

        for (TaskPositionRequest request : requests) {
            KanbanTask task =
                    getTaskById(request.id());

            task.setStatus(
                    request.status()
            );

            task.setPosition(
                    request.position()
            );

            updatedTasks.add(task);
        }

        return taskRepository.saveAll(
                updatedTasks
        );
    }

    public void deleteTask(Long id) {
        KanbanTask task =
                getTaskById(id);

        taskRepository.delete(task);
    }

    public Map<String, Long> getStatistics() {
        long total =
                taskRepository.count();

        long todo =
                taskRepository.countByStatus(
                        TaskStatus.TODO
                );

        long inProgress =
                taskRepository.countByStatus(
                        TaskStatus.IN_PROGRESS
                );

        long done =
                taskRepository.countByStatus(
                        TaskStatus.DONE
                );

        long overdue = taskRepository.findAll()
                .stream()
                .filter(task ->
                        task.getDueDate() != null &&
                                task.getDueDate().isBefore(
                                        LocalDate.now()
                                ) &&
                                task.getStatus() != TaskStatus.DONE
                )
                .count();

        Map<String, Long> statistics =
                new LinkedHashMap<>();

        statistics.put("total", total);
        statistics.put("todo", todo);
        statistics.put("inProgress", inProgress);
        statistics.put("done", done);
        statistics.put("overdue", overdue);

        return statistics;
    }

    private int getNextPosition(
            TaskStatus status
    ) {
        return taskRepository
                .findFirstByStatusOrderByPositionDesc(status)
                .map(task -> task.getPosition() + 1)
                .orElse(0);
    }

    private String cleanText(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }
}