package com.gymapp.adminfx.view;

/** Navegación entre pantallas. La implementa {@code AdminApp}. */
public interface Navigation {

    void showLogin();

    void showEntrenadoresList();

    void showEntrenadorDetail(String entrenadorId);
}
