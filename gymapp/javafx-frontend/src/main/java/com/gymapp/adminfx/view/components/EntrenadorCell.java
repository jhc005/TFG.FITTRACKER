package com.gymapp.adminfx.view.components;

import com.gymapp.adminfx.model.EntrenadorResponse;
import com.gymapp.adminfx.util.Fmt;
import javafx.geometry.Pos;
import javafx.scene.control.Label;
import javafx.scene.control.ListCell;
import javafx.scene.image.Image;
import javafx.scene.image.ImageView;
import javafx.scene.layout.HBox;
import javafx.scene.layout.Priority;
import javafx.scene.layout.Region;
import javafx.scene.layout.StackPane;
import javafx.scene.layout.VBox;
import javafx.scene.shape.Circle;

/**
 * Celda de la lista de entrenadores. Equivale al componente
 * {@code EntrenadorCard} de React Native: avatar (foto o iniciales), nombre,
 * fecha de solicitud, badge de estado y flecha.
 */
public class EntrenadorCell extends ListCell<EntrenadorResponse> {

    private static final double AVATAR = 56;

    @Override
    protected void updateItem(EntrenadorResponse e, boolean empty) {
        super.updateItem(e, empty);
        if (empty || e == null) {
            setText(null);
            setGraphic(null);
            return;
        }

        HBox card = new HBox(14);
        card.getStyleClass().add("entrenador-card");
        card.setAlignment(Pos.CENTER_LEFT);

        card.getChildren().add(avatar(e));

        Label nombre = new Label(e.nombre);
        nombre.getStyleClass().add("card-title");
        Label fecha = new Label("Solicitud: " + Fmt.fechaCorta(e.fechaSolicitud));
        fecha.getStyleClass().add("card-muted");
        VBox info = new VBox(4, nombre, fecha, EstadoBadge.of(e.estado));
        info.setAlignment(Pos.CENTER_LEFT);
        HBox.setHgrow(info, Priority.ALWAYS);
        card.getChildren().add(info);

        Region spacer = new Region();
        HBox.setHgrow(spacer, Priority.ALWAYS);
        Label chevron = new Label("›");
        chevron.getStyleClass().add("chevron");
        card.getChildren().addAll(spacer, chevron);

        setGraphic(card);
    }

    private Region avatar(EntrenadorResponse e) {
        if (e.fotoUrl != null && !e.fotoUrl.isBlank()) {
            ImageView iv = new ImageView(new Image(e.fotoUrl, AVATAR, AVATAR, false, true, true));
            iv.setFitWidth(AVATAR);
            iv.setFitHeight(AVATAR);
            Circle clip = new Circle(AVATAR / 2, AVATAR / 2, AVATAR / 2);
            iv.setClip(clip);
            StackPane wrap = new StackPane(iv);
            wrap.setMinSize(AVATAR, AVATAR);
            wrap.setMaxSize(AVATAR, AVATAR);
            return wrap;
        }
        Label ini = new Label(Fmt.iniciales(e.nombre));
        StackPane circle = new StackPane(ini);
        circle.getStyleClass().add("avatar-fallback");
        circle.setMinSize(AVATAR, AVATAR);
        circle.setMaxSize(AVATAR, AVATAR);
        return circle;
    }
}
