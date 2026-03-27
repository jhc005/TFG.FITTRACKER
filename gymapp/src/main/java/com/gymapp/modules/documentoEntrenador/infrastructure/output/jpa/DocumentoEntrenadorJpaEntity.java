package com.gymapp.modules.documentoEntrenador.infrastructure.output.jpa;

import com.gymapp.modules.enums.DocumentoTipo;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "documentos_entrenador")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentoEntrenadorJpaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "entrenador_id", nullable = false)
    private String entrenadorId;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", nullable = false)
    private DocumentoTipo tipo;

    @Column(name = "url", nullable = false)
    private String url;

    @CreationTimestamp
    @Column(name = "fecha_subida", insertable = false, updatable = false)
    private LocalDateTime fechaSubida;
}
