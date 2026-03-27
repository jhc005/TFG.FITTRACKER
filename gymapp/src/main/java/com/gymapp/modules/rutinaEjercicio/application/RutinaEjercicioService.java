package com.gymapp.modules.rutinaEjercicio.application;

import com.gymapp.modules.rutinaEjercicio.application.dto.RutinaEjercicioRequest;
import com.gymapp.modules.rutinaEjercicio.application.dto.RutinaEjercicioResponse;
import com.gymapp.modules.rutinaEjercicio.domain.model.RutinaEjercicio;
import com.gymapp.modules.rutinaEjercicio.domain.outport.RutinaEjercicioRepositoryPort;
import com.gymapp.modules.rutinaEjercicio.infrastructure.mapper.RutinaEjercicioMapper;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RutinaEjercicioService {

    private final RutinaEjercicioRepositoryPort rutinaEjercicioRepositoryPort;
    private final RutinaEjercicioMapper rutinaEjercicioMapper;

    public List<RutinaEjercicioResponse> findByRutinaId(Integer rutinaId) {
        return rutinaEjercicioRepositoryPort.findByRutinaId(rutinaId)
                .stream()
                .map(rutinaEjercicioMapper::toResponse)
                .toList();
    }

    public RutinaEjercicioResponse save(RutinaEjercicioRequest request) {
        RutinaEjercicio domain = rutinaEjercicioMapper.toDomain(request);
        RutinaEjercicio saved = rutinaEjercicioRepositoryPort.save(domain);
        return rutinaEjercicioMapper.toResponse(saved);
    }

    public RutinaEjercicioResponse update(Integer id, RutinaEjercicioRequest request) {
        RutinaEjercicio domain = rutinaEjercicioMapper.toDomain(request);
        RutinaEjercicio updated = rutinaEjercicioRepositoryPort.update(id, domain);
        return rutinaEjercicioMapper.toResponse(updated);
    }

    public void delete(Integer id) {
        rutinaEjercicioRepositoryPort.delete(id);
    }
}