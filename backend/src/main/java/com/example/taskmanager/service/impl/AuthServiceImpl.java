package com.example.taskmanager.service.impl;

import com.example.taskmanager.entity.User;
import com.example.taskmanager.payload.request.LoginRequest;
import com.example.taskmanager.payload.request.SignupRequest;
import com.example.taskmanager.payload.request.SocialLoginRequest;
import com.example.taskmanager.payload.response.JwtResponse;
import com.example.taskmanager.payload.response.MessageResponse;
import com.example.taskmanager.repository.UserRepository;
import com.example.taskmanager.security.jwt.JwtUtils;
import com.example.taskmanager.security.services.UserDetailsImpl;
import com.example.taskmanager.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtils jwtUtils;

    @org.springframework.beans.factory.annotation.Value("${app.googleClientId}")
    private String googleClientId;

    @Override
    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        return new JwtResponse(
                jwt,
                userDetails.getId(),
                userDetails.getUsername(),
                userDetails.getEmail(),
                userDetails.getBio(),
                userDetails.getAvatar());
    }

    @Override
    public MessageResponse registerUser(SignupRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())) {
            throw new RuntimeException("Error: Username is already taken!");
        }

        User user = new User(signUpRequest.getUsername(),
                encoder.encode(signUpRequest.getPassword()));

        userRepository.save(user);

        return new MessageResponse("User registered successfully!");
    }

    @Override
    public JwtResponse socialLogin(SocialLoginRequest socialLoginRequest) throws Exception {
        String email = null;
        String name = null;
        String avatarUrl = null;

        if ("GOOGLE".equalsIgnoreCase(socialLoginRequest.getProvider())) {
            com.google.api.client.http.HttpTransport transport = new com.google.api.client.http.javanet.NetHttpTransport();
            com.google.api.client.json.JsonFactory jsonFactory = new com.google.api.client.json.gson.GsonFactory();

            com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier verifier = new com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier.Builder(transport, jsonFactory)
                    .setAudience(Collections.singletonList(googleClientId))
                    .build();

            com.google.api.client.googleapis.auth.oauth2.GoogleIdToken idToken = verifier.verify(socialLoginRequest.getToken());
            if (idToken != null) {
                com.google.api.client.googleapis.auth.oauth2.GoogleIdToken.Payload payload = idToken.getPayload();
                email = payload.getEmail();
                name = (String) payload.get("name");
                avatarUrl = (String) payload.get("picture");
            } else {
                throw new RuntimeException("Error: Invalid Google ID token.");
            }
        } else if ("FACEBOOK".equalsIgnoreCase(socialLoginRequest.getProvider())) {
            org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
            String fbUrl = "https://graph.facebook.com/me?fields=id,name,email,picture&access_token=" + socialLoginRequest.getToken();
            Map<String, Object> response = restTemplate.getForObject(fbUrl, Map.class);
            if (response != null && response.containsKey("email")) {
                email = (String) response.get("email");
                name = (String) response.get("name");
                Map<String, Object> pictureObj = (Map<String, Object>) response.get("picture");
                if (pictureObj != null && pictureObj.containsKey("data")) {
                    Map<String, Object> data = (Map<String, Object>) pictureObj.get("data");
                    avatarUrl = (String) data.get("url");
                }
            } else {
                throw new RuntimeException("Error: Invalid Facebook token or email not provided.");
            }
        } else {
            throw new RuntimeException("Error: Unsupported provider.");
        }

        if (email == null || email.isEmpty()) {
            throw new RuntimeException("Error: Could not retrieve email from provider.");
        }

        Optional<User> userOpt = userRepository.findByEmail(email);
        User user;
        if (userOpt.isPresent()) {
            user = userOpt.get();
        } else {
            String randomPassword = UUID.randomUUID().toString();
            String baseUsername = email.split("@")[0];
            String username = baseUsername;
            int suffix = 1;
            while (userRepository.existsByUsername(username)) {
                username = baseUsername + suffix;
                suffix++;
            }

            user = new User(username, encoder.encode(randomPassword));
            user.setEmail(email);
            user.setAvatar(avatarUrl);
            userRepository.save(user);
        }

        UserDetailsImpl userDetails = UserDetailsImpl.build(user);
        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                userDetails, null, userDetails.getAuthorities());

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        return new JwtResponse(
                jwt,
                userDetails.getId(),
                userDetails.getUsername(),
                userDetails.getEmail(),
                userDetails.getBio(),
                userDetails.getAvatar());
    }
}
