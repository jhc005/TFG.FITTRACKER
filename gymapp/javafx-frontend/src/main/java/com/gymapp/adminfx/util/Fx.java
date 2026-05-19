package com.gymapp.adminfx.util;

import javafx.concurrent.Task;
import javafx.scene.control.Alert;
import javafx.scene.control.ButtonType;

import java.util.function.Consumer;
import java.util.function.Supplier;

/**
 * Utilidades de UI: ejecución de trabajo en segundo plano (fuera del hilo de
 * JavaFX) y diálogos, equivalentes al patrón {@code Task}/{@code Alert.alert}
 * usado en las pantallas React Native.
 */
public final class Fx {

    private Fx() {
    }

    /**
     * Ejecuta {@code work} en un hilo en segundo plano y entrega el resultado
     * (o el error) en el hilo de la aplicación JavaFX.
     */
    public static <T> void runAsync(Supplier<T> work,
                                    Consumer<T> onSuccess,
                                    Consumer<Throwable> onError) {
        Task<T> task = new Task<>() {
            @Override
            protected T call() {
                return work.get();
            }
        };
        task.setOnSucceeded(e -> onSuccess.accept(task.getValue()));
        task.setOnFailed(e -> onError.accept(task.getException()));
        Thread t = new Thread(task, "fx-async");
        t.setDaemon(true);
        t.start();
    }

    public static void error(String mensaje) {
        show(Alert.AlertType.ERROR, "Error", mensaje);
    }

    /** Alerta informativa que ejecuta {@code onClose} al pulsar OK (equiv. Alert.alert con onPress). */
    public static void info(String titulo, String mensaje, Runnable onClose) {
        Alert a = build(Alert.AlertType.INFORMATION, titulo, mensaje);
        a.showAndWait();
        if (onClose != null) {
            onClose.run();
        }
    }

    /** Confirmación con Cancelar/Confirmar (equiv. confirmarAccion de admin/[id].tsx). */
    public static void confirm(String titulo, String mensaje, Runnable onConfirm) {
        Alert a = build(Alert.AlertType.CONFIRMATION, titulo, mensaje);
        ButtonType confirmar = new ButtonType("Confirmar");
        ButtonType cancelar = new ButtonType("Cancelar", ButtonType.CANCEL.getButtonData());
        a.getButtonTypes().setAll(cancelar, confirmar);
        a.showAndWait().ifPresent(bt -> {
            if (bt == confirmar) {
                onConfirm.run();
            }
        });
    }

    private static void show(Alert.AlertType type, String titulo, String mensaje) {
        build(type, titulo, mensaje).showAndWait();
    }

    private static Alert build(Alert.AlertType type, String titulo, String mensaje) {
        Alert a = new Alert(type);
        a.setTitle(titulo);
        a.setHeaderText(null);
        a.setContentText(mensaje);
        return a;
    }
}
