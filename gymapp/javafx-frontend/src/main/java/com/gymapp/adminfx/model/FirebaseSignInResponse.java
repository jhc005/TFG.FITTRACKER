package com.gymapp.adminfx.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Respuesta de {@code accounts:signInWithPassword} de la REST API de Firebase
 * Identity Toolkit. El {@code idToken} es el JWT que valida el backend.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class FirebaseSignInResponse {
    public String idToken;
    public String refreshToken;
    public String expiresIn;
    public String localId;
    public String email;
}
