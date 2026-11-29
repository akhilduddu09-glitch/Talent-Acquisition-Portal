package com.talent.talent_portal.config;

import com.talent.talent_portal.security.JwtAuthenticationFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .cors(cors -> {})

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                // PUBLIC
                .requestMatchers("/api/users/login").permitAll()
                .requestMatchers("/api/users/register").permitAll()

                // CORS
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // COMPANY
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/jobs"
                ).hasRole("COMPANY")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/jobs/**"
                ).hasRole("COMPANY")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/jobs/**"
                ).hasRole("COMPANY")

                // CANDIDATE
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/applications"
                ).hasRole("CANDIDATE")

                // COMPANY
                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/applications/**"
                ).hasRole("COMPANY")

                // EVERYTHING ELSE
                .anyRequest().authenticated()
            )

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}