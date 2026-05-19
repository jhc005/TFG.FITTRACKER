package com.gymapp.adminfx.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.gymapp.adminfx.model.EntrenadorDetalleResponse;
import com.gymapp.adminfx.model.EntrenadorResponse;
import com.gymapp.adminfx.session.Session;
import com.gymapp.adminfx.util.HttpJson;

import java.util.List;

/**
 * Llamadas al panel de administración del backend. Réplica exacta de
 * {@code api/adminApi.ts} del frontend React Native (los 7 endpoints de
 * {@code /api/admin}).
 */
public final class AdminApiService {

    private static final String BASE = "/api/admin";

    /** Todos los entrenadores (activos, pendientes y rechazados). */
    public List<EntrenadorResponse> getAllEntrenadores() {
        return HttpJson.get(BASE + "/entrenadores", Session.token(),
                new TypeReference<List<EntrenadorResponse>>() {
                });
    }

    /** Detalle completo de un entrenador con sus documentos. */
    public EntrenadorDetalleResponse getEntrenadorDetalle(String id) {
        return HttpJson.get(BASE + "/entrenadores/" + id, Session.token(),
                EntrenadorDetalleResponse.class);
    }

    /** Aprueba la solicitud de un entrenador. */
    public void aprobar(String id) {
        HttpJson.put(BASE + "/entrenadores/" + id + "/aprobar", Session.token());
    }

    /** Rechaza la solicitud de un entrenador. */
    public void rechazar(String id) {
        HttpJson.put(BASE + "/entrenadores/" + id + "/rechazar", Session.token());
    }

    /** Deshabilita la cuenta de un entrenador ya activo. */
    public void deshabilitar(String id) {
        HttpJson.put(BASE + "/entrenadores/" + id + "/deshabilitar", Session.token());
    }

    /** Vuelve a habilitar la cuenta de un entrenador. */
    public void habilitar(String id) {
        HttpJson.put(BASE + "/entrenadores/" + id + "/habilitar", Session.token());
    }
}
