package com.example.taskmanager.service;

import com.example.taskmanager.payload.request.LoginRequest;
import com.example.taskmanager.payload.request.SignupRequest;
import com.example.taskmanager.payload.request.SocialLoginRequest;
import com.example.taskmanager.payload.response.JwtResponse;
import com.example.taskmanager.payload.response.MessageResponse;

public interface AuthService {
    JwtResponse authenticateUser(LoginRequest loginRequest);
    MessageResponse registerUser(SignupRequest signUpRequest);
    JwtResponse socialLogin(SocialLoginRequest socialLoginRequest) throws Exception;
}
