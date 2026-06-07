package com.example.taskmanager.service;

import com.example.taskmanager.payload.request.ReorderRequest;
import com.example.taskmanager.entity.Task;
import com.example.taskmanager.entity.User;

import java.util.List;

public interface TaskService {
    List<Task> getAllTasks(User currentUser);
    Task getTaskById(Long id, User currentUser);
    Task createTask(Task task, User currentUser);
    Task updateTask(Long id, Task taskDetails, User currentUser);
    void deleteTask(Long id, User currentUser);
    void reorderTasks(List<ReorderRequest> requests, User currentUser);
}
