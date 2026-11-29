package com.talent.talent_portal.controller;

import com.talent.talent_portal.dto.LoginRequest;
import com.talent.talent_portal.dto.LoginResponse;
import com.talent.talent_portal.entity.User;
import com.talent.talent_portal.service.UserService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {

        try {

            User savedUser =
                    userService.registerUser(user);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(savedUser);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {

        try {

            User user =
                    userService.findUserByEmail(
                            request.getEmail()
                    );

            String token =
                    userService.loginUser(
                            request.getEmail(),
                            request.getPassword()
                    );

            LoginResponse response =
                    new LoginResponse(
                            token,
                            user.getId(),
                            user.getName(),
                            user.getEmail(),
                            user.getRole(),
                            user.getCompanyName()
                    );

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(e.getMessage());
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<?> profile() {

        try {

            String email =
                    org.springframework.security.core.context
                            .SecurityContextHolder
                            .getContext()
                            .getAuthentication()
                            .getName();

            User user =
                    userService.findUserByEmail(email);

            return ResponseEntity.ok(user);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(e.getMessage());
        }
    }
}