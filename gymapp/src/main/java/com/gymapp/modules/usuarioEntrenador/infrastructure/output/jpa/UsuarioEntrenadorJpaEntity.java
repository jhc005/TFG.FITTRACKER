package com.gymapp.modules.usuarioEntrenador.infrastructure.output.jpa;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "usuario_entrenador",
        uniqueConstraints = @UniqueConstraint(columnNames = {"usuario_id", "entrenador_id"}))
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioEntrenadorJpaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "usuario_id", nullable = false)
    private String usuarioId;

    @Column(name = "entrenador_id", nullable = false)
    private String entrenadorId;

    @CreationTimestamp
    @Column(name = "fecha_vinculacion", insertable = false, updatable = false)
    private LocalDateTime fechaVinculacion;
}
