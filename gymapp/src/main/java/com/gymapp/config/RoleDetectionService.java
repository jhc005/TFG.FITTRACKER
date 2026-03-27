package com.gymapp.config;

import com.gymapp.modules.admin.infrastructure.output.jpa.AdminJpaRepository;
import com.gymapp.modules.entrenador.infrastructure.output.jpa.EntrenadorJpaEntity;
import com.gymapp.modules.entrenador.infrastructure.output.jpa.EntrenadorJpaRepository;
import com.gymapp.modules.enums.EstadoEntrenador;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RoleDetectionService {

    private final AdminJpaRepository adminRepository;
    private final EntrenadorJpaRepository entrenadorRepository;

    public List<GrantedAuthority> getRoles(String uid) {
        if (adminRepository.existsById(uid)) {
            return List.of(new SimpleGrantedAuthority("ROLE_ADMIN"));
        }

        Optional<EntrenadorJpaEntity> entrenador = entrenadorRepository.findById(uid);
        if (entrenador.isPresent()) {
            if (entrenador.get().getEstado() == EstadoEntrenador.activo) {
                return List.of(new SimpleGrantedAuthority("ROLE_ENTRENADOR"));
            }
            return List.of(new SimpleGrantedAuthority("ROLE_PENDIENTE"));
        }

        return List.of(new SimpleGrantedAuthority("ROLE_USUARIO"));
    }
}
