package com.talent.talent_portal.service;

import com.talent.talent_portal.entity.Application;
import com.talent.talent_portal.entity.Job;
import com.talent.talent_portal.entity.User;
import com.talent.talent_portal.repository.ApplicationRepository;
import com.talent.talent_portal.repository.JobRepository;
import com.talent.talent_portal.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;

    public ApplicationService(
            ApplicationRepository applicationRepository,
            UserRepository userRepository,
            JobRepository jobRepository) {

        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
    }

    // CANDIDATE APPLY
    public Application applyForJob(
            Long jobId,
            String email) {

        User candidate =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Candidate not found"
                                )
                        );

        if (!"CANDIDATE".equalsIgnoreCase(
                candidate.getRole())) {

            throw new RuntimeException(
                    "Only candidates can apply for jobs"
            );
        }

        Job job =
                jobRepository.findById(jobId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Job not found"
                                )
                        );

        // Prevent duplicate application
        if (applicationRepository
                .existsByCandidateIdAndJobId(
                        candidate.getId(),
                        jobId)) {

            throw new RuntimeException(
                    "You have already applied for this job"
            );
        }

        Application application =
                new Application();

        application.setCandidate(candidate);
        application.setJob(job);
        application.setApplicationDate(
                LocalDateTime.now()
        );
        application.setStatus("APPLIED");

        return applicationRepository.save(
                application
        );
    }

    // CANDIDATE - MY APPLICATIONS
    public List<Application> getMyApplications(
            String email) {

        User candidate =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Candidate not found"
                                )
                        );

        return applicationRepository
                .findByCandidateId(
                        candidate.getId()
                );
    }

    // COMPANY - APPLICANTS FOR COMPANY JOBS
    public List<Application> getCompanyApplications(
            String email) {

        User company =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company not found"
                                )
                        );

        if (!"COMPANY".equalsIgnoreCase(
                company.getRole())) {

            throw new RuntimeException(
                    "Only companies can view applicants"
            );
        }

        return applicationRepository
                .findByJobCreatedById(
                        company.getId()
                );
    }

    // COMPANY - UPDATE APPLICATION STATUS
    public Application updateStatus(
            Long applicationId,
            String status,
            String email) {

        User company =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company not found"
                                )
                        );

        if (!"COMPANY".equalsIgnoreCase(
                company.getRole())) {

            throw new RuntimeException(
                    "Only companies can update application status"
            );
        }

        Application application =
                applicationRepository
                        .findById(applicationId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Application not found"
                                )
                        );

        // Check that this application belongs
        // to a job owned by this company
        if (application.getJob().getCreatedBy() == null
                || !application.getJob()
                        .getCreatedBy()
                        .getId()
                        .equals(company.getId())) {

            throw new RuntimeException(
                    "You are not allowed to update this application"
            );
        }

        if (!isValidStatus(status)) {

            throw new RuntimeException(
                    "Invalid application status"
            );
        }

        application.setStatus(
                status.toUpperCase()
        );

        return applicationRepository.save(
                application
        );
    }

    private boolean isValidStatus(String status) {

        return status != null
                && (
                    status.equalsIgnoreCase("APPLIED")
                    || status.equalsIgnoreCase("SHORTLISTED")
                    || status.equalsIgnoreCase("INTERVIEW")
                    || status.equalsIgnoreCase("HIRED")
                    || status.equalsIgnoreCase("REJECTED")
                );
    }
}