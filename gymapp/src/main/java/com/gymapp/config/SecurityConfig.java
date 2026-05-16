package com.gymapp.config;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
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
                        // Perfil público de entrenador (sin codigoAcceso en respuesta sería ideal, pero se restringe por rol)
                        .requestMatchers(HttpMethod.GET, "/api/entrenadores/{id}").hasAnyRole("USUARIO", "ENTRENADOR", "ADMIN")
                        // Registro: cualquier usuario autenticado sin rol en BD aún (ROLE_USUARIO por defecto)
                        .requestMatchers(HttpMethod.POST, "/api/entrenadores").hasRole("USUARIO")
                        // Edición de perfil propio
                        .requestMatchers(HttpMethod.PUT, "/api/entrenadores/**").hasRole("ENTRENADOR")
                        // Consulta propia y gestión de usuarios vinculados
                        .requestMatchers("/api/entrenadores/mis-usuarios/**").hasRole("ENTRENADOR")
                        // Documentos: entrenadores activos y pendientes pueden subir, consultar y eliminar
                        .requestMatchers(HttpMethod.POST, "/api/documentos-entrenador").hasAnyRole("ENTRENADOR", "PENDIENTE")
                        .requestMatchers(HttpMethod.GET, "/api/documentos-entrenador/**").hasAnyRole("ENTRENADOR", "PENDIENTE")
                        .requestMatchers(HttpMethod.DELETE, "/api/documentos-entrenador/**").hasAnyRole("ENTRENADOR", "PENDIENTE")

                        // ── CONTENIDO (ejercicios, rutinas, recetas) ───────────
                        // Escritura solo para entrenadores
                        .requestMatchers(HttpMethod.POST, "/api/ejercicios").hasRole("ENTRENADOR")
                        .requestMatchers(HttpMethod.PUT, "/api/ejercicios/**").hasRole("ENTRENADOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/ejercicios/**").hasRole("ENTRENADOR")
                        .requestMatchers(HttpMethod.POST, "/api/rutinas").hasRole("ENTRENADOR")
                        .requestMatchers(HttpMethod.PUT, "/api/rutinas/**").hasRole("ENTRENADOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/rutinas/**").hasRole("ENTRENADOR")
                        .requestMatchers(HttpMethod.POST, "/api/recetas").hasRole("ENTRENADOR")
                        .requestMatchers(HttpMethod.PUT, "/api/recetas/**").hasRole("ENTRENADOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/recetas/**").hasRole("ENTRENADOR")
                        // Lectura: usuarios y entrenadores
                        .requestMatchers(HttpMethod.GET, "/api/ejercicios/**").hasAnyRole("USUARIO", "ENTRENADOR")
                        .requestMatchers(HttpMethod.GET, "/api/rutinas/**").hasAnyRole("USUARIO", "ENTRENADOR")
                        .requestMatchers(HttpMethod.GET, "/api/recetas/**").hasAnyRole("USUARIO", "ENTRENADOR")
                        .requestMatchers(HttpMethod.GET, "/api/rutina-ejercicios/**").hasAnyRole("USUARIO", "ENTRENADOR")

                        // ── USUARIO ────────────────────────────────────────────
                        // Entrenadores pueden consultar el perfil de un usuario (cliente vinculado)
                        .requestMatchers(HttpMethod.GET, "/api/usuarios/{id}").hasAnyRole("USUARIO", "ENTRENADOR")
                        .requestMatchers("/api/usuarios/**").hasRole("USUARIO")
                        .requestMatchers("/api/registros/**").hasRole("USUARIO")
                        .requestMatchers("/api/mi-dieta/**").hasAnyRole("USUARIO", "ENTRENADOR")
                        .requestMatchers("/api/analisis-nutricional/**").hasRole("USUARIO")

                        // ── IMÁGENES (subida genérica de fotos) ────────────────
                        // Cualquier usuario autenticado puede subir su propia foto
                        // (perfil, receta). PENDIENTE incluido para el registro de
                        // entrenador, que sube la foto antes de quedar activo.
                        .requestMatchers(HttpMethod.POST, "/api/imagenes")
                            .hasAnyRole("USUARIO", "ENTRENADOR", "PENDIENTE", "ADMIN")

                        // ── VINCULACIÓN ────────────────────────────────────────
                        .requestMatchers("/api/vinculacion/**").hasRole("USUARIO")

                        // ── AUTH PÚBLICO ───────────────────────────────────────
                        .requestMatchers(HttpMethod.POST, "/api/auth/verificar-entrenador").permitAll()

                        .anyRequest().authenticated()
                )
                .addFilterBefore(rateLimitFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(firebaseAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // Evita que Spring Boot registre estos filtros también como servlet filters
    // (ya se añaden manualmente a la cadena de Spring Security arriba)
    @Bean
    public FilterRegistrationBean<FirebaseAuthFilter> firebaseFilterRegistration(FirebaseAuthFilter filter) {
        FilterRegistrationBean<FirebaseAuthFilter> registration = new FilterRegistrationBean<>(filter);
        registration.setEnabled(false);
        return registration;
    }

    @Bean
    public FilterRegistrationBean<RateLimitFilter> rateLimitFilterRegistration(RateLimitFilter filter) {
        FilterRegistrationBean<RateLimitFilter> registration = new FilterRegistrationBean<>(filter);
        registration.setEnabled(false);
        return registration;
    }
}
