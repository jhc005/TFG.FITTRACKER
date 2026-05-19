package com.gymapp.adminfx.view;

import com.gymapp.adminfx.model.DocumentoEntrenadorResponse;
import com.gymapp.adminfx.model.EntrenadorDetalleResponse;
import com.gymapp.adminfx.model.EstadoEntrenador;
import com.gymapp.adminfx.service.AdminApiService;
import com.gymapp.adminfx.util.Fmt;
import com.gymapp.adminfx.util.Fx;
import com.gymapp.adminfx.view.components.EstadoBadge;
import javafx.geometry.Pos;
import javafx.scene.Parent;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.control.ProgressIndicator;
import javafx.scene.control.ScrollPane;
import javafx.scene.image.Image;
import javafx.scene.image.ImageView;
import javafx.scene.layout.BorderPane;
import javafx.scene.layout.HBox;
import javafx.scene.layout.Priority;
import javafx.scene.layout.Region;
import javafx.scene.layout.StackPane;
import javafx.scene.layout.VBox;
import javafx.scene.shape.Circle;

import java.awt.Desktop;
import java.net.URI;

/**
 * Detalle de un entrenador con sus documentos y acciones. Equivale a
 * {@code app/admin/[id].tsx}: información, documentos (abren la URL en el
 * navegador) y botones según estado con confirmación.
 */
public class EntrenadorDetailView {

    private final Navigation nav;
    private final String entrenadorId;
    private final AdminApiService api = new AdminApiService();

    private final VBox accionesBox = new VBox(12);
    private final StackPane root = new StackPane();

    public EntrenadorDetailView(Navigation nav, String entrenadorId) {
        this.nav = nav;
        this.entrenadorId = entrenadorId;
    }

    public Parent getView() {
        root.getStyleClass().add("screen");
        showLoading();
        Fx.runAsync(
                () -> api.getEntrenadorDetalle(entrenadorId),
                this::showDetalle,
                ex -> showError(mensajeDe(ex, "Error al cargar el entrenador")));
        return root;
    }

    private void showLoading() {
        ProgressIndicator pi = new ProgressIndicator();
        pi.setMaxSize(48, 48);
        StackPane.setAlignment(pi, Pos.CENTER);
        root.getChildren().setAll(pi);
    }

    private void showError(String msg) {
        Label l = new Label(msg);
        l.getStyleClass().add("error-text");
        l.setWrapText(true);
        Button volver = new Button("Volver");
        volver.getStyleClass().addAll("btn", "btn-primary");
        volver.setOnAction(e -> nav.showEntrenadoresList());
        VBox box = new VBox(16, l, volver);
        box.setAlignment(Pos.CENTER);
        box.setMaxWidth(360);
        root.getChildren().setAll(box);
    }

    private void showDetalle(EntrenadorDetalleResponse en) {
        // ── Cabecera ────────────────────────────────────────────────────────
        Button back = new Button("‹ Volver");
        back.getStyleClass().add("header-btn");
        back.setOnAction(e -> nav.showEntrenadoresList());
        Label titulo = new Label("Detalle del entrenador");
        titulo.getStyleClass().add("header-title");
        HBox header = new HBox(12, back, titulo);
        header.getStyleClass().add("header-bar");
        header.setAlignment(Pos.CENTER_LEFT);

        // ── Perfil ──────────────────────────────────────────────────────────
        VBox perfil = new VBox(10, avatar(en), labelClass(en.nombre, "perfil-nombre"),
                EstadoBadge.of(en.estado));
        perfil.setAlignment(Pos.CENTER);
        perfil.getStyleClass().add("perfil-header");

        // ── Información ──────────────────────────────────────────────────────
        VBox info = card("Información");
        HBox fechas = new HBox(16,
                campo("Fecha de solicitud", Fmt.fechaLarga(en.fechaSolicitud)),
                campo("Fecha de aprobación", Fmt.fechaLarga(en.fechaAprobacion)));
        info.getChildren().add(fechas);
        if (en.aprobadoPor != null && !en.aprobadoPor.isBlank()) {
            info.getChildren().add(campo("Aprobado por", en.aprobadoPor));
        }

        // ── Documentos ──────────────────────────────────────────────────────
        int nDocs = en.documentos == null ? 0 : en.documentos.size();
        VBox docs = card("Documentos (" + nDocs + ")");
        if (nDocs == 0) {
            docs.getChildren().add(muted("No hay documentos adjuntos"));
        } else {
            for (DocumentoEntrenadorResponse d : en.documentos) {
                docs.getChildren().add(documentoRow(d));
            }
        }

        // ── Acciones ────────────────────────────────────────────────────────
        VBox acciones = card("Acciones");
        accionesBox.getChildren().setAll(botonesPorEstado(en));
        acciones.getChildren().add(accionesBox);

        VBox cuerpo = new VBox(16, perfil, info, docs, acciones);
        cuerpo.getStyleClass().add("detail-body");

        ScrollPane scroll = new ScrollPane(cuerpo);
        scroll.setFitToWidth(true);
        scroll.getStyleClass().add("scroll");

        BorderPane page = new BorderPane();
        page.setTop(header);
        page.setCenter(scroll);
        root.getChildren().setAll(page);
    }

    private java.util.List<javafx.scene.Node> botonesPorEstado(EntrenadorDetalleResponse en) {
        java.util.List<javafx.scene.Node> nodes = new java.util.ArrayList<>();
        switch (en.estado) {
            case pendiente -> {
                nodes.add(accionBtn("Aprobar entrenador", "btn-success",
                        () -> confirmar("Aprobar entrenador",
                                "¿Quieres aprobar a " + en.nombre + "? Su cuenta quedará activa.",
                                () -> ejecutar(() -> api.aprobar(en.id),
                                        en.nombre + " ha sido aprobado correctamente."))));
                nodes.add(accionBtn("Rechazar solicitud", "btn-danger",
                        () -> confirmar("Rechazar entrenador",
                                "¿Quieres rechazar la solicitud de " + en.nombre + "?",
                                () -> ejecutar(() -> api.rechazar(en.id),
                                        "La solicitud de " + en.nombre + " ha sido rechazada."))));
            }
            case activo -> nodes.add(accionBtn("Deshabilitar cuenta", "btn-warning",
                    () -> confirmar("Deshabilitar entrenador",
                            "¿Quieres deshabilitar la cuenta de " + en.nombre + "?",
                            () -> ejecutar(() -> api.deshabilitar(en.id),
                                    "La cuenta de " + en.nombre + " ha sido deshabilitada."))));
            case rechazado -> nodes.add(accionBtn("Habilitar cuenta", "btn-primary",
                    () -> confirmar("Habilitar entrenador",
                            "¿Quieres volver a habilitar la cuenta de " + en.nombre + "?",
                            () -> ejecutar(() -> api.habilitar(en.id),
                                    "La cuenta de " + en.nombre + " ha sido habilitada de nuevo."))));
        }
        return nodes;
    }

    private Button accionBtn(String texto, String estilo, Runnable onClick) {
        Button b = new Button(texto);
        b.getStyleClass().addAll("btn", estilo);
        b.setMaxWidth(Double.MAX_VALUE);
        b.setOnAction(e -> onClick.run());
        return b;
    }

    private void confirmar(String titulo, String mensaje, Runnable onConfirm) {
        Fx.confirm(titulo, mensaje, onConfirm);
    }

    private void ejecutar(Runnable accion, String mensajeExito) {
        ProgressIndicator pi = new ProgressIndicator();
        pi.setMaxSize(36, 36);
        accionesBox.getChildren().setAll(pi);
        Fx.runAsync(
                () -> {
                    accion.run();
                    return null;
                },
                ok -> Fx.info("Éxito", mensajeExito, nav::showEntrenadoresList),
                ex -> {
                    Fx.error(mensajeDe(ex, "Error desconocido"));
                    // restaura los botones para reintentar
                    Fx.runAsync(() -> api.getEntrenadorDetalle(entrenadorId),
                            this::showDetalle,
                            e2 -> showError(mensajeDe(e2, "Error al cargar el entrenador")));
                });
    }

    private VBox card(String titulo) {
        Label t = new Label(titulo);
        t.getStyleClass().add("card-section-title");
        VBox v = new VBox(10, t);
        v.getStyleClass().add("card");
        return v;
    }

    private VBox campo(String etiqueta, String valor) {
        Label e = new Label(etiqueta);
        e.getStyleClass().add("card-muted");
        Label v = new Label(valor);
        v.getStyleClass().add("card-value");
        v.setWrapText(true);
        VBox box = new VBox(2, e, v);
        HBox.setHgrow(box, Priority.ALWAYS);
        box.setMaxWidth(Double.MAX_VALUE);
        return box;
    }

    private HBox documentoRow(DocumentoEntrenadorResponse d) {
        Label icon = new Label("📄");
        Label nombre = new Label(d.tipoLabel());
        nombre.getStyleClass().add("card-value");
        Label sub = new Label("Subido el " + Fmt.fechaLarga(d.fechaSubida));
        sub.getStyleClass().add("card-muted");
        VBox texto = new VBox(2, nombre, sub);
        HBox.setHgrow(texto, Priority.ALWAYS);
        Label open = new Label("↗");
        HBox row = new HBox(10, icon, texto, open);
        row.setAlignment(Pos.CENTER_LEFT);
        row.getStyleClass().add("doc-row");
        row.setOnMouseClicked(e -> abrirUrl(d.url));
        return row;
    }

    private void abrirUrl(String url) {
        if (url == null || url.isBlank()) {
            return;
        }
        new Thread(() -> {
            try {
                if (Desktop.isDesktopSupported()
                        && Desktop.getDesktop().isSupported(Desktop.Action.BROWSE)) {
                    Desktop.getDesktop().browse(URI.create(url));
                    return;
                }
            } catch (Exception ignored) {
                // cae al aviso de abajo
            }
            javafx.application.Platform.runLater(
                    () -> Fx.error("No se pudo abrir el documento:\n" + url));
        }, "open-url").start();
    }

    private Region avatar(EntrenadorDetalleResponse en) {
        double size = 96;
        if (en.fotoUrl != null && !en.fotoUrl.isBlank()) {
            ImageView iv = new ImageView(new Image(en.fotoUrl, size, size, false, true, true));
            iv.setFitWidth(size);
            iv.setFitHeight(size);
            iv.setClip(new Circle(size / 2, size / 2, size / 2));
            StackPane wrap = new StackPane(iv);
            wrap.getStyleClass().add("avatar-ring");
            wrap.setMinSize(size, size);
            wrap.setMaxSize(size, size);
            return wrap;
        }
        Label ini = new Label(Fmt.iniciales(en.nombre));
        ini.getStyleClass().add("avatar-initials-lg");
        StackPane circle = new StackPane(ini);
        circle.getStyleClass().addAll("avatar-fallback", "avatar-ring");
        circle.setMinSize(size, size);
        circle.setMaxSize(size, size);
        return circle;
    }

    private Label muted(String text) {
        Label l = new Label(text);
        l.getStyleClass().add("card-muted");
        return l;
    }

    private Label labelClass(String text, String styleClass) {
        Label l = new Label(text);
        l.getStyleClass().add(styleClass);
        return l;
    }

    private String mensajeDe(Throwable ex, String fallback) {
        Throwable t = ex != null && ex.getCause() != null
                && ex instanceof java.util.concurrent.CompletionException
                ? ex.getCause() : ex;
        return t != null && t.getMessage() != null ? t.getMessage() : fallback;
    }
}
