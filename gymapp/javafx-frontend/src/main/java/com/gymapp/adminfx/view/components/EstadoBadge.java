package com.gymapp.adminfx.view.components;

import com.gymapp.adminfx.model.EstadoEntrenador;
import javafx.scene.control.Label;

/**
 * Etiqueta de estado con colores semánticos (equiv. al componente
 * {@code EstadoBadge} de React Native: ámbar / verde / rojo).
 */
public final class EstadoBadge {

    private EstadoBadge() {
    }

    public static Label of(EstadoEntrenador estado) {
        EstadoEntrenador e = estado == null ? EstadoEntrenador.pendiente : estado;
        Label label = new Label(e.label());
        label.getStyleClass().addAll("badge", "badge-" + e.name());
        return label;
    }
}
