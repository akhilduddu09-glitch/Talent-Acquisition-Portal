package com.talent.talent_portal.repository;

import com.talent.talent_portal.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApplicationRepository
        extends JpaRepository<Application, Long> {

    List<Application> findByCandidateId(Long candidateId);

    List<Application> findByJobCreatedById(Long companyId);

    boolean existsByCandidateIdAndJobId(
            Long candidateId,
            Long jobId
    );
}