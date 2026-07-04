package com.aziz.taskforgeai.repository;

import com.aziz.taskforgeai.entity.KanbanTask;
import com.aziz.taskforgeai.entity.TaskPriority;
import com.aziz.taskforgeai.entity.TaskStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface KanbanTaskRepository
        extends JpaRepository<KanbanTask, Long> {

    @Query("""
        SELECT task
        FROM KanbanTask task
        WHERE (
            :search IS NULL
            OR LOWER(task.title)
                LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(COALESCE(task.description, ''))
                LIKE LOWER(CONCAT('%', :search, '%'))
        )
        AND (
            :status IS NULL
            OR task.status = :status
        )
        AND (
            :priority IS NULL
            OR task.priority = :priority
        )
        ORDER BY task.status ASC, task.position ASC
        """)
    List<KanbanTask> searchTasks(
            @Param("search") String search,
            @Param("status") TaskStatus status,
            @Param("priority") TaskPriority priority
    );

    Optional<KanbanTask>
    findFirstByStatusOrderByPositionDesc(TaskStatus status);

    long countByStatus(TaskStatus status);

    long countByPriority(TaskPriority priority);
}