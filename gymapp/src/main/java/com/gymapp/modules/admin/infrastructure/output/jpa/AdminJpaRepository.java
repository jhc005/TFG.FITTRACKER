package com.gymapp.modules.admin.infrastructure.output.jpa;

import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminJpaRepository extends JpaRepository<AdminJpaEntity, String> {
}
