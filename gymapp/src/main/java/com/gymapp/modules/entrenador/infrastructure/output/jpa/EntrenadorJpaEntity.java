package com.gymapp.modules.entrenador.infrastructure.output.jpa;

import com.gymapp.modules.enums.EstadoEntrenador;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "entrenadores")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntrenadorJpaEntity {

    @Id
    @Column(name = "id", nullable = false)
    private String id;

    @Column(name = "nombre")
    private String nombre;

    @Column(name = "foto_url")
    private String fotoUrl;

    @Column(name = "codigo_acceso", unique = true, nullable = false)
    private String codigoAcceso;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado")
    private EstadoEntrenador estado;

    @CreationTimestamp
    @Column(name = "fecha_solicitud", insertable = false, updatable = false)
    private LocalDateTime fechaSolicitud;

    @Column(name = "fecha_aprobacion")
    private LocalDateTime fechaAprobacion;

    @Column(name = "aprobado_por")
    private String aprobadoPor;
}
