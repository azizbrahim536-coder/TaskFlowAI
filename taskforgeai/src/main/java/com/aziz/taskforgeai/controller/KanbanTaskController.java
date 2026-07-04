package com.aziz.taskforgeai.controller;

import com.aziz.taskforgeai.dto.MoveTaskRequest;
import com.aziz.taskforgeai.dto.TaskPositionRequest;
import com.aziz.taskforgeai.entity.KanbanTask;
import com.aziz.taskforgeai.entity.TaskPriority;
import com.aziz.taskforgeai.entity.TaskStatus;
import com.aziz.taskforgeai.service.KanbanTaskService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/tasks")
@CrossOrigin(origins = "http://localhost:4200")
public class KanbanTaskController {

    private final KanbanTaskService taskService;

    public KanbanTaskController(
            KanbanTaskService taskService
    ) {
        this.taskService = taskService;
    }

    @GetMapping
    public List<KanbanTask> getTasks(
            @RequestParam(required = false)
            String search,

            @RequestParam(required = false)
            TaskStatus status,

            @RequestParam(required = false)
            TaskPriority priority
    ) {
        return taskService.getTasks(
                search,
                status,
                priority
        );
    }

    @GetMapping("/statistics")
    public Map<String, Long> getStatistics() {
        return taskService.getStatistics();
    }

    @GetMapping("/{id}")
    public KanbanTask getTaskById(
            @PathVariable Long id
    ) {
        return taskService.getTaskById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public KanbanTask createTask(
            @Valid
            @RequestBody
            KanbanTask task
    ) {
        return taskService.createTask(task);
    }

    @PostMapping("/batch")
    @ResponseStatus(HttpStatus.CREATED)
    public List<KanbanTask> createTasks(
            @Valid
            @RequestBody
            List<@Valid KanbanTask> tasks
    ) {
        return taskService.createTasks(tasks);
    }

    @PutMapping("/{id}")
    public KanbanTask updateTask(
            @PathVariable Long id,

            @Valid
            @RequestBody
            KanbanTask task
    ) {
        return taskService.updateTask(
                id,
                task
        );
    }

    @PatchMapping("/{id}/move")
    public KanbanTask moveTask(
            @PathVariable Long id,

            @Valid
            @RequestBody
            MoveTaskRequest request
    ) {
        return taskService.moveTask(
                id,
                request
        );
    }

    @PutMapping("/reorder")
    public List<KanbanTask> reorderTasks(
            @Valid
            @RequestBody
            List<@Valid TaskPositionRequest> requests
    ) {
        return taskService.reorderTasks(
                requests
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTask(
            @PathVariable Long id
    ) {
        taskService.deleteTask(id);
    }
}