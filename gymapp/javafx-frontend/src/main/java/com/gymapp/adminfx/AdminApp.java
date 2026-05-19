package com.gymapp.adminfx;

import com.gymapp.adminfx.view.EntrenadorDetailView;
import com.gymapp.adminfx.view.EntrenadoresListView;
import com.gymapp.adminfx.view.LoginView;
import com.gymapp.adminfx.view.Navigation;
import javafx.application.Application;
import javafx.scene.Scene;
import javafx.stage.Stage;

/**
 * Punto de entrada de la aplicación de escritorio. Gestiona la navegación
 * entre las tres pantallas del panel de administración (login → lista →
 * detalle), igual que el enrutado de Expo Router en el frontend React Native.
 */
public class AdminApp extends Application implements Navigation {

    private Scene scene;

    @Override
    public void start(Stage stage) {
        scene = new Scene(new LoginView(this).getView(), 960, 720);
        scene.getStylesheets().add(
                getClass().getResource("/com/gymapp/adminfx/styles.css").toExternalForm());

        stage.setTitle("FitTracker · Panel de administración");
        stage.setScene(scene);
        stage.setMinWidth(720);
        stage.setMinHeight(560);
        stage.show();
    }

    @Override
    public void showLogin() {
        scene.setRoot(new LoginView(this).getView());
    }

    @Override
    public void showEntrenadoresList() {
        scene.setRoot(new EntrenadoresListView(this).getView());
    }

    @Override
    public void showEntrenadorDetail(String entrenadorId) {
        scene.setRoot(new EntrenadorDetailView(this, entrenadorId).getView());
    }

    public static void main(String[] args) {
        launch(args);
    }
}
