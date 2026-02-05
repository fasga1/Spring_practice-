package org.example.spring_kt1.dto;

import org.example.spring_kt1.model.TaskStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;

public record TaskRequest(
        @NotBlank(message = "Title is required")
        @Size(min = 3, max = 100, message = "Title must be between 3 and 100 characters")
        String title,

        @Size(max = 500, message = "Description must not exceed 500 characters")
        String description,

        @NotNull(message = "Status is required")
        TaskStatus status,

        LocalDateTime dueDate
) {
}
