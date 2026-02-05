package org.example.spring_kt1.exception;

import java.util.UUID;

public class TaskNotFoundException extends RuntimeException {
    private final UUID taskId;

    public TaskNotFoundException(UUID taskId) {
        super("Задача с ID " + taskId + " не найдена");
        this.taskId = taskId;
    }

    public UUID getTaskId() {
        return taskId;
    }
}