package com.example.taskmanager.controller;

import com.example.taskmanager.entity.Task;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.repository.UserRepository;
import com.example.taskmanager.security.services.UserDetailsImpl;
import com.example.taskmanager.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*", maxAge = 3600)
public class TaskController {

    @Autowired
    private TaskService taskService;

    @Autowired
    private com.example.taskmanager.service.UserService userService;

    // Lấy user đang đăng nhập hiện tại
    private User getCurrentUser() {
        return userService.getCurrentUser();
    }

    // 1. Lấy toàn bộ danh sách công việc của User hiện tại
    @GetMapping
    public ResponseEntity<List<Task>> getAllTasks() {
        User currentUser = getCurrentUser();
        if (currentUser == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        List<Task> tasks = taskService.getAllTasks(currentUser);
        return ResponseEntity.ok(tasks);
    }

    // 2. Lấy thông tin chi tiết một công việc theo ID
    @GetMapping("/{id}")
    public ResponseEntity<Task> getTaskById(@PathVariable Long id) {
        User currentUser = getCurrentUser();
        if (currentUser == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Task task = taskService.getTaskById(id, currentUser);
        if (task != null) {
            return ResponseEntity.ok(task);
        }
        return ResponseEntity.notFound().build();
    }

    // 3. Thêm công việc mới
    @PostMapping
    public ResponseEntity<Task> createTask(@RequestBody Task task) {
        User currentUser = getCurrentUser();
        if (currentUser == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Task savedTask = taskService.createTask(task, currentUser);
        return ResponseEntity.ok(savedTask);
    }

    // 4. Cập nhật thông tin công việc
    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable Long id, @RequestBody Task taskDetails) {
        User currentUser = getCurrentUser();
        if (currentUser == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Task updatedTask = taskService.updateTask(id, taskDetails, currentUser);
        if (updatedTask != null) {
            return ResponseEntity.ok(updatedTask);
        }
        return ResponseEntity.notFound().build();
    }

    // 5. Xóa một công việc
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        User currentUser = getCurrentUser();
        if (currentUser == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Task task = taskService.getTaskById(id, currentUser);
        if (task != null) {
            taskService.deleteTask(id, currentUser);
            return ResponseEntity.ok().<Void>build();
        }
        return ResponseEntity.notFound().build();
    }

    // 6. Cập nhật thứ tự và nhóm hàng loạt
    @PutMapping("/reorder")
    public ResponseEntity<Void> reorderTasks(@RequestBody List<com.example.taskmanager.payload.request.ReorderRequest> requests) {
        User currentUser = getCurrentUser();
        if (currentUser == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        taskService.reorderTasks(requests, currentUser);
        return ResponseEntity.ok().<Void>build();
    }
}
