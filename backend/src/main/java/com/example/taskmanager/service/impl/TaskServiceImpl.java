package com.example.taskmanager.service.impl;

import com.example.taskmanager.payload.request.ReorderRequest;
import com.example.taskmanager.entity.Task;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.repository.TaskRepository;
import com.example.taskmanager.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TaskServiceImpl implements TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Override
    public List<Task> getAllTasks(User currentUser) {
        return taskRepository.findByUserIdOrderByOrderIndexAsc(currentUser.getId());
    }

    @Override
    public Task getTaskById(Long id, User currentUser) {
        Optional<Task> taskData = taskRepository.findById(id);
        if (taskData.isPresent()) {
            Task task = taskData.get();
            if (task.getUser() != null && task.getUser().getId().equals(currentUser.getId())) {
                return task;
            }
        }
        return null;
    }

    @Override
    public Task createTask(Task task, User currentUser) {
        task.setUser(currentUser);
        return taskRepository.save(task);
    }

    @Override
    public Task updateTask(Long id, Task taskDetails, User currentUser) {
        Optional<Task> taskData = taskRepository.findById(id);
        if (taskData.isPresent()) {
            Task task = taskData.get();
            if (task.getUser() != null && task.getUser().getId().equals(currentUser.getId())) {
                task.setTitle(taskDetails.getTitle());
                task.setDescription(taskDetails.getDescription());
                task.setCompleted(taskDetails.isCompleted());
                task.setStartTime(taskDetails.getStartTime());
                task.setEndTime(taskDetails.getEndTime());
                task.setColor(taskDetails.getColor());
                task.setGroupName(taskDetails.getGroupName());
                task.setOrderIndex(taskDetails.getOrderIndex());
                return taskRepository.save(task);
            }
        }
        return null;
    }

    @Override
    public void deleteTask(Long id, User currentUser) {
        Optional<Task> taskData = taskRepository.findById(id);
        if (taskData.isPresent()) {
            Task task = taskData.get();
            if (task.getUser() != null && task.getUser().getId().equals(currentUser.getId())) {
                taskRepository.delete(task);
            }
        }
    }

    @Override
    public void reorderTasks(List<ReorderRequest> requests, User currentUser) {
        for (ReorderRequest req : requests) {
            Optional<Task> taskData = taskRepository.findById(req.id);
            if (taskData.isPresent()) {
                Task task = taskData.get();
                if (task.getUser() != null && task.getUser().getId().equals(currentUser.getId())) {
                    if (req.orderIndex != null) task.setOrderIndex(req.orderIndex);
                    if (req.groupName != null) task.setGroupName(req.groupName);
                    taskRepository.save(task);
                }
            }
        }
    }
}
