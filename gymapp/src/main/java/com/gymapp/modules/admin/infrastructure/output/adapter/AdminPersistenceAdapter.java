package com.gymapp.modules.admin.infrastructure.output.adapter;

import com.gymapp.modules.admin.domain.model.Admin;
import com.gymapp.modules.admin.domain.outport.AdminRepositoryPort;
import com.gymapp.modules.admin.infrastructure.output.jpa.AdminJpaEntity;
import com.gymapp.modules.admin.infrastructure.output.jpa.AdminJpaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class AdminPersistenceAdapter implements AdminRepositoryPort {

    private final AdminJpaRepository repository;

    @Override
    public Optional<Admin> findById(String id) {
        return repository.findById(id).map(this::toDomain);
    }

    @Override
    public boolean existsById(String id) {
        return repository.existsById(id);
    }

    private Admin toDomain(AdminJpaEntity entity) {
        return Admin.builder()
                .id(entity.getId())
                .nombre(entity.getNombre())
                .fotoUrl(entity.getFotoUrl())
                .fechaRegistro(entity.getFechaRegistro())
                .build();
    }
}
