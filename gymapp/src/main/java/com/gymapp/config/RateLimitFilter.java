package com.gymapp.config;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    // Endpoints sensibles: máx 5 peticiones por minuto por IP
    private final ConcurrentHashMap<String, Bucket> bucketsSensibles = new ConcurrentHashMap<>();

    // Resto de endpoints: máx 60 peticiones por minuto por IP
    private final ConcurrentHashMap<String, Bucket> bucketsGenerales = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String ip = obtenerIp(request);
        boolean esSensible = esEndpointSensible(request);

        Bucket bucket = esSensible
                ? bucketsSensibles.computeIfAbsent(ip, k -> crearBucketSensible())
                : bucketsGenerales.computeIfAbsent(ip, k -> crearBucketGeneral());

        if (bucket.tryConsume(1)) {
            filterChain.doFilter(request, response);
        } else {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType("application/json");
            response.getWriter().write("{\"error\": \"Demasiadas peticiones. Inténtalo más tarde.\"}");
        }
    }

    private Bucket crearBucketSensible() {
        return Bucket.builder()
                .addLimit(Bandwidth.builder()
                        .capacity(5)
                        .refillIntervally(5, Duration.ofMinutes(1))
                        .build())
                .build();
    }

    private Bucket crearBucketGeneral() {
        return Bucket.builder()
                .addLimit(Bandwidth.builder()
                        .capacity(60)
                        .refillIntervally(60, Duration.ofMinutes(1))
                        .build())
                .build();
    }

    private boolean esEndpointSensible(HttpServletRequest request) {
        String method = request.getMethod();
        String uri = request.getRequestURI();

        return ("POST".equals(method) && uri.equals("/api/vinculacion/vincularse")) ||
               ("POST".equals(method) && uri.equals("/api/entrenadores")) ||
               ("POST".equals(method) && uri.equals("/api/analisis-nutricional"));
    }

    private String obtenerIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
