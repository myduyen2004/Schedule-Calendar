package com.example.taskmanager.service;

import com.example.taskmanager.entity.User;
import java.util.Map;

public interface UserService {
    User getProfile(Long userId);
    User updateProfile(Long userId, Map<String, String> payload);
    User getCurrentUser();
}
