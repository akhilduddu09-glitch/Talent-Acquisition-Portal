package com.talent.talent_portal.service;

import com.talent.talent_portal.entity.User;
import com.talent.talent_portal.repository.UserRepository;
import com.talent.talent_portal.security.JwtService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(
            UserRepository userRepository,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder =
                new BCryptPasswordEncoder();
        this.jwtService = jwtService;
    }

    public User registerUser(User user) {

        if (userRepository
                .findByEmail(user.getEmail())
                .isPresent()) {

            throw new RuntimeException(
                    "Email already registered"
            );
        }

        String role = user.getRole();

        if (role == null ||
                (!role.equalsIgnoreCase("CANDIDATE")
                && !role.equalsIgnoreCase("COMPANY"))) {

            throw new RuntimeException(
                    "Role must be CANDIDATE or COMPANY"
            );
        }

        role = role.toUpperCase();

        if (role.equals("COMPANY")) {

            if (user.getCompanyName() == null ||
                    user.getCompanyName()
                            .trim()
                            .isEmpty()) {

                throw new RuntimeException(
                        "Company name is required"
                );
            }

        } else {

            user.setCompanyName(null);
        }

        user.setRole(role);

        user.setPassword(
                passwordEncoder.encode(
                        user.getPassword()
                )
        );

        return userRepository.save(user);
    }

    public String loginUser(
            String email,
            String password) {

        User user = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Invalid email or password"
                        )
                );

        if (!passwordEncoder.matches(
                password,
                user.getPassword())) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        return jwtService.generateToken(
                user.getEmail(),
                user.getRole()
        );
    }

    public User findUserByEmail(String email) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        )
                );
    }
}