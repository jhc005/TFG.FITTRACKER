package com.gymapp.modules.admin.domain.outport;

import com.gymapp.modules.admin.domain.model.Admin;

import java.util.Optional;

public interface AdminRepositoryPort {
    Optional<Admin> findById(String id);
    boolean existsById(String id);
}
