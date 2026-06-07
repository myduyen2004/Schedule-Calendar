package com.example.taskmanager.payload.request;

public class SocialLoginRequest {
    private String provider; // "GOOGLE" or "FACEBOOK"
    private String token;    // ID Token from Google or Access Token from Facebook

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
