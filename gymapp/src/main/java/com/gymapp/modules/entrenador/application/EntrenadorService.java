package com.gymapp.modules.entrenador.application;

import com.gymapp.modules.entrenador.domain.model.Entrenador;
import com.gymapp.modules.entrenador.domain.outport.EntrenadorRepositoryPort;
import com.gymapp.modules.enums.EstadoEntrenador;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class EntrenadorService {

    private final EntrenadorRepositoryPort entrenadorRepositoryPort;

    public Optional<Entrenador> findById(String id) {
        return entrenadorRepositoryPort.findById(id);
    }

    public Optional<Entrenador> findByCodigoAcceso(String codigo) {
        return entrenadorRepositoryPort.findByCodigoAcceso(codigo);
    }

    public List<Entrenador> findAll() {
        return entrenadorRepositoryPort.findAll();
    }

    public List<Entrenador> findByEstado(EstadoEntrenador estado) {
        return entrenadorRepositoryPort.findByEstado(estado);
    }

    public Entrenador save(Entrenador entrenador) {
        entrenador.setCodigoAcceso(generarCodigoAcceso());
        return entrenadorRepositoryPort.save(entrenador);
    }

    public Entrenador update(String id, Entrenador entrenador) {
        return entrenadorRepositoryPort.update(id, entrenador);
    }

    public boolean existsById(String id) {
        return entrenadorRepositoryPort.existsById(id);
    }

    private String generarCodigoAcceso() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
    }
}
