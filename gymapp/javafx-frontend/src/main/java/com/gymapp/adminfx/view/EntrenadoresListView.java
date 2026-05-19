package com.gymapp.adminfx.view;

import com.gymapp.adminfx.model.EntrenadorResponse;
import com.gymapp.adminfx.model.EstadoEntrenador;
import com.gymapp.adminfx.service.AdminApiService;
import com.gymapp.adminfx.session.Session;
import com.gymapp.adminfx.util.Fx;
import com.gymapp.adminfx.view.components.EntrenadorCell;
import javafx.collections.FXCollections;
import javafx.collections.ObservableList;
import javafx.geometry.Pos;
import javafx.scene.Parent;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.control.ListView;
import javafx.scene.control.ProgressIndicator;
import javafx.scene.control.ToggleButton;
import javafx.scene.control.ToggleGroup;
import javafx.scene.layout.BorderPane;
import javafx.scene.layout.HBox;
import javafx.scene.layout.Priority;
import javafx.scene.layout.Region;
import javafx.scene.layout.StackPane;
import javafx.scene.layout.VBox;

import java.util.List;

/**
 * Lista de entrenadores con filtros. Equivale a {@code app/admin/index.tsx}:
 * trae todos los entrenadores y filtra en cliente; resumen de conteos, tabs
 * Todos/Pendientes/Activos/Rechazados (por defecto Pendientes), recarga y
 * cierre de sesión.
 */
public class EntrenadoresListView {

    private enum Filtro {
        todos("Todos", null),
        pendiente("Pendientes", EstadoEntrenador.pendiente),
        activo("Activos", EstadoEntrenador.activo),
        rechazado("Rechazados", EstadoEntrenador.rechazado);

        final String label;
        final EstadoEntrenador estado;

        Filtro(String label, EstadoEntrenador estado) {
            this.label = label;
            this.estado = estado;
        }
    }

    private final Navigation nav;
    private final AdminApiService api = new AdminApiService();

    private final List<EntrenadorResponse> todos = new java.util.ArrayList<>();
    private Filtro filtro = Filtro.pendiente;

    private final Label resumen = new Label();
    private final ListView<EntrenadorResponse> lista = new ListView<>();
    private final ObservableList<EntrenadorResponse> items = FXCollections.observableArrayList();
    private final StackPane content = new StackPane();

    public EntrenadoresListView(Navigation nav) {
        this.nav = nav;
    }

    public Parent getView() {
        BorderPane root = new BorderPane();
        root.getStyleClass().add("screen");

        // ── Cabecera ────────────────────────────────────────────────────────
        Label titulo = new Label("Panel de Administración");
        titulo.getStyleClass().add("header-title");
        Region hSpacer = new Region();
        HBox.setHgrow(hSpacer, Priority.ALWAYS);

        Button refrescar = new Button("↻ Refrescar");
        refrescar.getStyleClass().add("header-btn");
        refrescar.setOnAction(e -> cargar());

        Button logout = new Button("Cerrar sesión");
        logout.getStyleClass().add("header-btn");
        logout.setOnAction(e -> {
            Session.clear();
            nav.showLogin();
        });

        HBox header = new HBox(8, titulo, hSpacer, refrescar, logout);
        header.getStyleClass().add("header-bar");
        header.setAlignment(Pos.CENTER_LEFT);

        // ── Resumen ─────────────────────────────────────────────────────────
        resumen.getStyleClass().add("resumen");
        resumen.setMaxWidth(Double.MAX_VALUE);
        resumen.setAlignment(Pos.CENTER);
        StackPane resumenBox = new StackPane(resumen);
        resumenBox.getStyleClass().add("resumen-box");

        // ── Tabs de filtro ──────────────────────────────────────────────────
        ToggleGroup grupo = new ToggleGroup();
        HBox tabs = new HBox(8);
        tabs.getStyleClass().add("tabs-bar");
        tabs.setAlignment(Pos.CENTER);
        for (Filtro f : Filtro.values()) {
            ToggleButton tb = new ToggleButton(f.label);
            tb.setToggleGroup(grupo);
            tb.getStyleClass().add("tab");
            tb.setUserData(f);
            tb.setMaxWidth(Double.MAX_VALUE);
            HBox.setHgrow(tb, Priority.ALWAYS);
            if (f == filtro) {
                tb.setSelected(true);
            }
            tb.setOnAction(e -> {
                if (tb.isSelected()) {
                    filtro = f;
                    render();
                } else {
                    tb.setSelected(true); // evita deseleccionar todo
                }
            });
            tabs.getChildren().add(tb);
        }

        VBox top = new VBox(resumenBox, tabs);
        root.setTop(new VBox(header, top));

        // ── Contenido ───────────────────────────────────────────────────────
        lista.setItems(items);
        lista.setCellFactory(lv -> new EntrenadorCell());
        lista.setPlaceholder(muted("No hay entrenadores en esta categoría"));
        lista.getStyleClass().add("entrenador-list");
        lista.setOnMouseClicked(e -> {
            EntrenadorResponse sel = lista.getSelectionModel().getSelectedItem();
            if (sel != null) {
                nav.showEntrenadorDetail(sel.id);
            }
        });

        content.getChildren().add(lista);
        root.setCenter(content);

        cargar();
        return root;
    }

    private void cargar() {
        showLoading();
        Fx.runAsync(
                api::getAllEntrenadores,
                data -> {
                    todos.clear();
                    todos.addAll(data);
                    showList();
                    render();
                },
                ex -> showError(mensajeDe(ex)));
    }

    private void render() {
        long pendientes = todos.stream()
                .filter(e -> e.estado == EstadoEntrenador.pendiente).count();
        long activos = todos.stream()
                .filter(e -> e.estado == EstadoEntrenador.activo).count();
        resumen.setText(pendientes + " solicitudes pendientes · " + activos + " activos");

        items.setAll(filtro.estado == null
                ? todos
                : todos.stream().filter(e -> e.estado == filtro.estado).toList());
    }

    private void showLoading() {
        ProgressIndicator pi = new ProgressIndicator();
        pi.setMaxSize(48, 48);
        VBox box = new VBox(12, pi, muted("Cargando entrenadores…"));
        box.setAlignment(Pos.CENTER);
        content.getChildren().setAll(box);
    }

    private void showList() {
        content.getChildren().setAll(lista);
    }

    private void showError(String msg) {
        Label l = new Label(msg);
        l.getStyleClass().add("error-text");
        l.setWrapText(true);
        Button retry = new Button("Reintentar");
        retry.getStyleClass().addAll("btn", "btn-primary");
        retry.setOnAction(e -> cargar());
        VBox box = new VBox(16, l, retry);
        box.setAlignment(Pos.CENTER);
        box.setMaxWidth(360);
        content.getChildren().setAll(box);
    }

    private Label muted(String text) {
        Label l = new Label(text);
        l.getStyleClass().add("card-muted");
        return l;
    }

    private String mensajeDe(Throwable ex) {
        Throwable t = ex != null && ex.getCause() != null
                && ex instanceof java.util.concurrent.CompletionException
                ? ex.getCause() : ex;
        return t != null && t.getMessage() != null
                ? t.getMessage() : "Error al cargar los entrenadores";
    }
}
