package org.example.spring_kt1.service;

import org.example.spring_kt1.dto.TaskRequest;
import org.example.spring_kt1.exception.TaskNotFoundException;
import org.example.spring_kt1.model.Task;
import org.example.spring_kt1.model.TaskStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.UUID;

@Service
public class TaskService {

    private final Map<UUID, Task> tasks = new ConcurrentHashMap<>();

    public Task create(TaskRequest request) {
        validateDueDate(request.dueDate());

        Task task = new Task(
                UUID.randomUUID(),
                request.title(),
                request.description(),
                request.status(),
                LocalDateTime.now(),
                request.dueDate()
        );

        tasks.put(task.id(), task);
        return task;
    }

    public Optional<Task> findById(UUID id) {
        return Optional.ofNullable(tasks.get(id));
    }

    public List<Task> findAll() {
        return new ArrayList<>(tasks.values());
    }

    public Task update(UUID id, TaskRequest request) {
        Task existingTask = tasks.get(id);
        if (existingTask == null) {
            throw new TaskNotFoundException(id);
        }

        validateDueDate(request.dueDate());

        Task updatedTask = new Task(
                id,
                request.title(),
                request.description(),
                request.status(),
                existingTask.createdAt(),
                request.dueDate()
        );

        tasks.put(id, updatedTask);
        return updatedTask;
    }

    public void delete(UUID id) {
        if (!tasks.containsKey(id)) {
            throw new TaskNotFoundException(id);
        }
        tasks.remove(id);
    }

    private void validateDueDate(LocalDateTime dueDate) {
        if (dueDate != null && dueDate.isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Нельзя создать задачу в прошлое");
        }
    }
}
