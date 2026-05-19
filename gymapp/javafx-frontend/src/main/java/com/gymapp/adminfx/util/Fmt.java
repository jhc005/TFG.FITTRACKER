package com.gymapp.adminfx.util;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/** Formateo de fechas e iniciales, equivalente a los helpers de las pantallas RN. */
public final class Fmt {

    private static final Locale ES = Locale.forLanguageTag("es-ES");

    /** "05 may 2026" (equiv. formatFecha de EntrenadorCard). */
    private static final DateTimeFormatter CORTO =
            DateTimeFormatter.ofPattern("dd MMM yyyy", ES);

    /** "5 de mayo de 2026" (equiv. formatFecha de admin/[id].tsx). */
    private static final DateTimeFormatter LARGO =
            DateTimeFormatter.ofPattern("d 'de' MMMM 'de' yyyy", ES);

    private Fmt() {
    }

    public static String fechaCorta(LocalDateTime f) {
        return f == null ? "—" : f.format(CORTO);
    }

    public static String fechaLarga(LocalDateTime f) {
        return f == null ? "—" : f.format(LARGO);
    }

    /** Hasta dos iniciales del nombre, en mayúsculas (equiv. getInitials de RN). */
    public static String iniciales(String nombre) {
        if (nombre == null || nombre.isBlank()) {
            return "?";
        }
        String[] partes = nombre.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Math.min(2, partes.length); i++) {
            if (!partes[i].isEmpty()) {
                sb.append(Character.toUpperCase(partes[i].charAt(0)));
            }
        }
        return sb.length() == 0 ? "?" : sb.toString();
    }
}
