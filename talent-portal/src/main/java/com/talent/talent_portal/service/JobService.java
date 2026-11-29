package com.talent.talent_portal.service;

import com.talent.talent_portal.entity.Job;
import com.talent.talent_portal.entity.User;
import com.talent.talent_portal.repository.JobRepository;
import com.talent.talent_portal.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public JobService(
            JobRepository jobRepository,
            UserRepository userRepository) {

        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    public Job createJob(Job job, String email) {

        User company =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company user not found"
                                )
                        );

        if (!"COMPANY".equalsIgnoreCase(
                company.getRole())) {

            throw new RuntimeException(
                    "Only company users can create jobs"
            );
        }

        job.setCreatedBy(company);

        job.setCompany(
                company.getCompanyName()
        );

        return jobRepository.save(job);
    }

    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    public List<Job> getCompanyJobs(String email) {

        User company =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company user not found"
                                )
                        );

        return jobRepository.findByCreatedById(
                company.getId()
        );
    }

    public Job getJobById(Long id) {

        return jobRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Job not found"
                        )
                );
    }

    // UPDATE JOB
    public Job updateJob(
            Long id,
            Job updatedJob,
            String email) {

        User company =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company user not found"
                                )
                        );

        Job existingJob =
                jobRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Job not found"
                                )
                        );

        // Check ownership
        if (existingJob.getCreatedBy() == null
                || !existingJob.getCreatedBy()
                        .getId()
                        .equals(company.getId())) {

            throw new RuntimeException(
                    "You are not allowed to edit this job"
            );
        }

        existingJob.setTitle(
                updatedJob.getTitle()
        );

        existingJob.setDescription(
                updatedJob.getDescription()
        );

        existingJob.setLocation(
                updatedJob.getLocation()
        );

        existingJob.setSkills(
                updatedJob.getSkills()
        );

        existingJob.setJobType(
                updatedJob.getJobType()
        );

        // Company name remains controlled by the owner
        existingJob.setCompany(
                company.getCompanyName()
        );

        return jobRepository.save(existingJob);
    }

    // DELETE JOB
    public void deleteJob(
            Long id,
            String email) {

        User company =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company user not found"
                                )
                        );

        Job job =
                jobRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Job not found"
                                )
                        );

        // Check ownership
        if (job.getCreatedBy() == null
                || !job.getCreatedBy()
                        .getId()
                        .equals(company.getId())) {

            throw new RuntimeException(
                    "You are not allowed to delete this job"
            );
        }

        jobRepository.delete(job);
    }
}