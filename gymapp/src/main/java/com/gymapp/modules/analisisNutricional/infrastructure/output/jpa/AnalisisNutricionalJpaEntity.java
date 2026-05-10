package com.gymapp.modules.analisisNutricional.infrastructure.output.jpa;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "analisis_nutricional")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalisisNutricionalJpaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    @Column(name = "usuario_id", nullable = false)
    private String usuarioId;

    @Column(name = "foto_url", nullable = false, length = 500)
    private String fotoUrl;

    @Column(name = "mensaje_usuario", columnDefinition = "TEXT")
    private String mensajeUsuario;

    @Column(name = "nombre_plato", length = 150)
    private String nombrePlato;

    @Column(name = "proteinas")
    private Float proteinas;

    @Column(name = "carbohidratos")
    private Float carbohidratos;

    @Column(name = "grasas")
    private Float grasas;

    @Column(name = "calorias")
    private Integer calorias;

    @Column(name = "ingredientes", columnDefinition = "TEXT")
    private String ingredientes;

    @Column(name = "confianza")
    private Float confianza;

    @Column(name = "resumen", columnDefinition = "TEXT")
    private String resumen;

    @CreationTimestamp
    @Column(name = "fecha_creacion", insertable = false, updatable = false)
    private LocalDateTime fechaCreacion;
}
