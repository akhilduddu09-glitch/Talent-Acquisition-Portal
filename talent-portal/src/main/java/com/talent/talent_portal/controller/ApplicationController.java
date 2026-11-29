package com.talent.talent_portal.controller;

import com.talent.talent_portal.entity.Application;
import com.talent.talent_portal.service.ApplicationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(
            ApplicationService applicationService) {

        this.applicationService =
                applicationService;
    }

    // CANDIDATE APPLY FOR JOB
    @PostMapping
    public ResponseEntity<?> apply(
            @RequestBody Map<String, Long> request) {

        try {

            String email =
                    SecurityContextHolder
                            .getContext()
                            .getAuthentication()
                            .getName();

            Long jobId = request.get("jobId");

            if (jobId == null) {
                return ResponseEntity
                        .badRequest()
                        .body("jobId is required");
            }

            Application application =
                    applicationService.applyForJob(
                            jobId,
                            email
                    );

            return ResponseEntity
                    .status(201)
                    .body(application);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    // CANDIDATE - VIEW MY APPLICATIONS
    @GetMapping("/my-applications")
    public ResponseEntity<?> getMyApplications() {

        try {

            String email =
                    SecurityContextHolder
                            .getContext()
                            .getAuthentication()
                            .getName();

            List<Application> applications =
                    applicationService
                            .getMyApplications(email);

            return ResponseEntity.ok(
                    applications
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    // COMPANY - VIEW APPLICANTS
    @GetMapping("/company")
    public ResponseEntity<?> getCompanyApplications() {

        try {

            String email =
                    SecurityContextHolder
                            .getContext()
                            .getAuthentication()
                            .getName();

            return ResponseEntity.ok(
                    applicationService
                            .getCompanyApplications(email)
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    // COMPANY - CHANGE APPLICATION STATUS
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        try {

            String email =
                    SecurityContextHolder
                            .getContext()
                            .getAuthentication()
                            .getName();

            String status =
                    request.get("status");

            if (status == null) {
                return ResponseEntity
                        .badRequest()
                        .body("status is required");
            }

            Application application =
                    applicationService.updateStatus(
                            id,
                            status,
                            email
                    );

            return ResponseEntity.ok(
                    application
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
}