package com.gymapp.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http,
                                           FirebaseAuthFilter firebaseAuthFilter,
                                           RateLimitFilter rateLimitFilter) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth

                        // ── ADMIN ──────────────────────────────────────────────
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        // ── ENTRENADOR ─────────────────────────────────────────
                        // Registro: cualquier usuario autenticado sin rol en BD aún (ROLE_USUARIO por defecto)
                        .requestMatchers("POST", "/api/entrenadores").hasRole("USUARIO")
                        // Consulta propia y gestión de usuarios vinculados
                        .requestMatchers("/api/entrenadores/mis-usuarios/**").hasRole("ENTRENADOR")
                        // Documentos: el propio entrenador los sube, consulta y elimina
                        .requestMatchers("POST", "/api/documentos-entrenador").hasRole("ENTRENADOR")
                        .requestMatchers("GET", "/api/documentos-entrenador/**").hasRole("ENTRENADOR")
                        .requestMatchers("DELETE", "/api/documentos-entrenador/**").hasRole("ENTRENADOR")

                        // ── CONTENIDO (ejercicios, rutinas, recetas) ───────────
                        // Escritura solo para entrenadores
                        .requestMatchers("POST", "/api/ejercicios").hasRole("ENTRENADOR")
                        .requestMatchers("PUT", "/api/ejercicios/**").hasRole("ENTRENADOR")
                        .requestMatchers("DELETE", "/api/ejercicios/**").hasRole("ENTRENADOR")
                        .requestMatchers("POST", "/api/rutinas").hasRole("ENTRENADOR")
                        .requestMatchers("PUT", "/api/rutinas/**").hasRole("ENTRENADOR")
                        .requestMatchers("DELETE", "/api/rutinas/**").hasRole("ENTRENADOR")
                        .requestMatchers("POST", "/api/recetas").hasRole("ENTRENADOR")
                        .requestMatchers("PUT", "/api/recetas/**").hasRole("ENTRENADOR")
                        .requestMatchers("DELETE", "/api/recetas/**").hasRole("ENTRENADOR")
                        // Lectura: usuarios y entrenadores
                        .requestMatchers("GET", "/api/ejercicios/**").hasAnyRole("USUARIO", "ENTRENADOR")
                        .requestMatchers("GET", "/api/rutinas/**").hasAnyRole("USUARIO", "ENTRENADOR")
                        .requestMatchers("GET", "/api/recetas/**").hasAnyRole("USUARIO", "ENTRENADOR")
                        .requestMatchers("GET", "/api/rutina-ejercicios/**").hasAnyRole("USUARIO", "ENTRENADOR")

                        // ── USUARIO ────────────────────────────────────────────
                        .requestMatchers("/api/usuarios/**").hasRole("USUARIO")
                        .requestMatchers("/api/actividad-diaria/**").hasRole("USUARIO")
                        .requestMatchers("/api/registros/**").hasRole("USUARIO")
                        .requestMatchers("/api/mi-dieta/**").hasRole("USUARIO")

                        // ── VINCULACIÓN ────────────────────────────────────────
                        .requestMatchers("/api/vinculacion/**").hasRole("USUARIO")

                        .anyRequest().authenticated()
                )
                .addFilterBefore(rateLimitFilter, FirebaseAuthFilter.class)
                .addFilterBefore(firebaseAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
