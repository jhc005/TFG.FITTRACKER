package com.gymapp.adminfx.view;

import com.gymapp.adminfx.model.FirebaseSignInResponse;
import com.gymapp.adminfx.service.ApiException;
import com.gymapp.adminfx.service.AuthService;
import com.gymapp.adminfx.session.Session;
import com.gymapp.adminfx.util.Fx;
import javafx.geometry.Pos;
import javafx.scene.Parent;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.control.PasswordField;
import javafx.scene.control.TextField;
import javafx.scene.layout.StackPane;
import javafx.scene.layout.VBox;

/**
 * Pantalla de inicio de sesión. Equivale a {@code app/index.tsx} de RN pero
 * reducida al caso admin: solo email y contraseña (los admins se crean a mano
 * en la tabla {@code admins}, no hay registro ni recuperación).
 */
public class LoginView {

    private final Navigation nav;
    private final AuthService auth = new AuthService();

    private final TextField emailField = new TextField();
    private final PasswordField passwordField = new PasswordField();
    private final Label errorLabel = new Label();
    private final Button loginButton = new Button("Iniciar sesión");

    public LoginView(Navigation nav) {
        this.nav = nav;
    }

    public Parent getView() {
        Label logo = new Label("🏋");
        logo.getStyleClass().add("logo-box");

        Label title = new Label("FitTracker");
        title.getStyleClass().add("logo-title");
        Label subtitle = new Label("Panel de administración");
        subtitle.getStyleClass().add("logo-subtitle");

        VBox header = new VBox(4, logo, title, subtitle);
        header.setAlignment(Pos.CENTER);

        Label emailLbl = new Label("Correo electrónico");
        emailLbl.getStyleClass().add("field-label");
        emailField.setPromptText("tu@email.com");
        emailField.getStyleClass().add("input");

        Label passLbl = new Label("Contraseña");
        passLbl.getStyleClass().add("field-label");
        passwordField.setPromptText("••••••••");
        passwordField.getStyleClass().add("input");
        passwordField.setOnAction(e -> handleLogin());

        errorLabel.getStyleClass().add("error-text");
        errorLabel.setWrapText(true);
        errorLabel.setVisible(false);
        errorLabel.setManaged(false);

        loginButton.getStyleClass().addAll("btn", "btn-primary");
        loginButton.setMaxWidth(Double.MAX_VALUE);
        loginButton.setOnAction(e -> handleLogin());

        VBox form = new VBox(10,
                header,
                spacer(16),
                emailLbl, emailField,
                passLbl, passwordField,
                errorLabel,
                spacer(6),
                loginButton);
        form.getStyleClass().add("login-card");
        form.setAlignment(Pos.CENTER_LEFT);
        form.setMaxWidth(380);

        StackPane root = new StackPane(form);
        root.getStyleClass().add("screen");
        return root;
    }

    private VBox spacer(double h) {
        VBox v = new VBox();
        v.setMinHeight(h);
        return v;
    }

    private void handleLogin() {
        String email = emailField.getText() == null ? "" : emailField.getText().trim();
        String password = passwordField.getText() == null ? "" : passwordField.getText();

        if (email.isEmpty() || password.isEmpty()) {
            showError("Por favor, introduce email y contraseña");
            return;
        }

        setLoading(true);
        Fx.runAsync(
                () -> {
                    FirebaseSignInResponse fb = auth.firebaseSignIn(email, password);
                    if (!auth.isAdmin(fb.idToken)) {
                        throw new ApiException(403, "No tienes permisos de administrador");
                    }
                    return fb;
                },
                fb -> {
                    Session.set(fb.idToken, fb.localId);
                    setLoading(false);
                    nav.showEntrenadoresList();
                },
                ex -> {
                    setLoading(false);
                    showError(mensajeDe(ex));
                });
    }

    private String mensajeDe(Throwable ex) {
        Throwable t = ex instanceof java.util.concurrent.CompletionException && ex.getCause() != null
                ? ex.getCause() : ex;
        if (t instanceof ApiException) {
            return t.getMessage();
        }
        return t.getMessage() != null ? t.getMessage()
                : "Error al iniciar sesión. Comprueba tus credenciales";
    }

    private void setLoading(boolean loading) {
        loginButton.setDisable(loading);
        loginButton.setText(loading ? "Iniciando sesión…" : "Iniciar sesión");
        emailField.setDisable(loading);
        passwordField.setDisable(loading);
        if (loading) {
            errorLabel.setVisible(false);
            errorLabel.setManaged(false);
        }
    }

    private void showError(String msg) {
        errorLabel.setText(msg);
        errorLabel.setVisible(true);
        errorLabel.setManaged(true);
    }
}
