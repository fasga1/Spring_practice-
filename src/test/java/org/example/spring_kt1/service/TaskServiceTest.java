package org.example.spring_kt1.service;

import org.example.spring_kt1.dto.TaskRequest;
import org.example.spring_kt1.exception.TaskNotFoundException;
import org.example.spring_kt1.model.Task;
import org.example.spring_kt1.model.TaskStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class TaskServiceTest {

    @Autowired
    private TaskService taskService;

    @BeforeEach
    void setUp() {
        taskService.findAll().forEach(task -> taskService.delete(task.id()));
    }

    @Test
    void shouldCreateTaskSuccessfully() {
        TaskRequest request = new TaskRequest(
                "Test Task",
                "Test Description",
                TaskStatus.TODO,
                LocalDateTime.now().plusDays(1)
        );

        Task createdTask = taskService.create(request);

        assertNotNull(createdTask.id());
        assertEquals("Test Task", createdTask.title());
        assertEquals(TaskStatus.TODO, createdTask.status());
        assertNotNull(createdTask.createdAt());
    }

    @Test
    void shouldFindTaskById() {
        TaskRequest request = new TaskRequest(
                "Find Task",
                "Description",
                TaskStatus.IN_PROGRESS,
                null
        );

        Task createdTask = taskService.create(request);
        Task foundTask = taskService.findById(createdTask.id()).orElseThrow();

        assertEquals(createdTask.id(), foundTask.id());
        assertEquals("Find Task", foundTask.title());
    }

    @Test
    void shouldUpdateTask() {
        TaskRequest createRequest = new TaskRequest(
                "Original Task",
                "Original Description",
                TaskStatus.TODO,
                null
        );

        Task createdTask = taskService.create(createRequest);

        TaskRequest updateRequest = new TaskRequest(
                "Updated Task",
                "Updated Description",
                TaskStatus.DONE,
                LocalDateTime.now().plusDays(2)
        );

        Task updatedTask = taskService.update(createdTask.id(), updateRequest);

        assertEquals("Updated Task", updatedTask.title());
        assertEquals(TaskStatus.DONE, updatedTask.status());
        assertEquals(createdTask.createdAt(), updatedTask.createdAt());
    }

    @Test
    void shouldDeleteTask() {
        TaskRequest request = new TaskRequest(
                "Delete Task",
                "To be deleted",
                TaskStatus.TODO,
                null
        );

        Task createdTask = taskService.create(request);
        assertTrue(taskService.findById(createdTask.id()).isPresent());

        taskService.delete(createdTask.id());
        assertFalse(taskService.findById(createdTask.id()).isPresent());
    }

    @Test
    void shouldThrowExceptionWhenTaskNotFound() {
        UUID nonExistentId = UUID.randomUUID();

        assertThrows(TaskNotFoundException.class, () -> {
            taskService.update(nonExistentId, new TaskRequest(
                    "Test",
                    null,
                    TaskStatus.TODO,
                    null
            ));
        });
    }

    @Test
    void shouldGetAllTasks() {
        taskService.create(new TaskRequest("Task 1", null, TaskStatus.TODO, null));
        taskService.create(new TaskRequest("Task 2", null, TaskStatus.IN_PROGRESS, null));
        taskService.create(new TaskRequest("Task 3", null, TaskStatus.DONE, null));

        List<Task> allTasks = taskService.findAll();

        assertEquals(3, allTasks.size());
    }
}