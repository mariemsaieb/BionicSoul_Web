package bionicsoul.back.services;

import bionicsoul.back.models.User;
import bionicsoul.back.repositories.UserRepository;
import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.auth0.jwt.interfaces.JWTVerifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Date;
import java.util.Optional;

@Component
public class JwtUtil {

    private final UserRepository userRepository;

    // Récupère le secret depuis application.properties
    @Value("${jwt.secret:myVerySecureSecretKey2024!@#}")
    private String SECRET;

    // Récupère l'expiration depuis application.properties (défaut: 24h)
    @Value("${jwt.expiration:86400000}")
    private long EXPIRATION_TIME;

    public JwtUtil(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Génère un token JWT pour un utilisateur
     */
    public String generateToken(String email) {
        try {
            return JWT.create()
                    .withSubject(email)
                    .withIssuedAt(new Date())
                    .withExpiresAt(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                    .withIssuer("BionicSoul")
                    .sign(Algorithm.HMAC256(SECRET));
        } catch (Exception e) {
            throw new RuntimeException("Erreur lors de la génération du token JWT", e);
        }
    }

    /**
     * Génère un token JWT avec des claims personnalisés
     */
    public String generateToken(String email, String role, Long userId) {
        try {
            return JWT.create()
                    .withSubject(email)
                    .withClaim("role", role)
                    .withClaim("userId", userId)
                    .withIssuedAt(new Date())
                    .withExpiresAt(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                    .withIssuer("BionicSoul")
                    .sign(Algorithm.HMAC256(SECRET));
        } catch (Exception e) {
            throw new RuntimeException("Erreur lors de la génération du token JWT", e);
        }
    }

    /**
     * Valide un token JWT et retourne l'email de l'utilisateur
     */
    public String validateTokenAndGetEmail(String token) {
        try {
            JWTVerifier verifier = JWT.require(Algorithm.HMAC256(SECRET))
                    .withIssuer("BionicSoul")
                    .build();

            DecodedJWT decodedJWT = verifier.verify(token);
            return decodedJWT.getSubject();
        } catch (JWTVerificationException e) {
            throw new RuntimeException("Token JWT invalide ou expiré", e);
        }
    }

    /**
     * Alias pour extractUsername (compatibilité avec le controller existant)
     */
    public String extractUsername(String token) {
        return validateTokenAndGetEmail(token);
    }

    /**
     * Extrait l'email du token sans validation complète
     */
    public String getEmailFromToken(String token) {
        try {
            DecodedJWT decodedJWT = JWT.decode(token);
            return decodedJWT.getSubject();
        } catch (Exception e) {
            throw new RuntimeException("Impossible de décoder le token", e);
        }
    }

    /**
     * Extrait l'ID utilisateur du token
     */
    public Long getUserIdFromToken(String token) {
        try {
            DecodedJWT decodedJWT = JWT.decode(token);
            return decodedJWT.getClaim("userId").asLong();
        } catch (Exception e) {
            return null; // Retourne null si le claim n'existe pas
        }
    }

    /**
     * Extrait le rôle du token
     */
    public String getRoleFromToken(String token) {
        try {
            DecodedJWT decodedJWT = JWT.decode(token);
            return decodedJWT.getClaim("role").asString();
        } catch (Exception e) {
            return null; // Retourne null si le claim n'existe pas
        }
    }

    /**
     * Vérifie si un utilisateur a un rôle spécifique basé sur son email
     */
    public boolean hasRoleFromEmail(String email, String expectedRole) {
        try {
            Optional<User> userOpt = userRepository.findByEmail(email);
            if (userOpt.isEmpty()) {
                return false;
            }

            User user = userOpt.get();
            return expectedRole.equals(user.getRole().name());
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Vérifie si un token est valide
     */
    public boolean isTokenValid(String token) {
        try {
            validateTokenAndGetEmail(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Récupère la date d'expiration d'un token
     */
    public Date getExpirationDateFromToken(String token) {
        try {
            DecodedJWT decodedJWT = JWT.decode(token);
            return decodedJWT.getExpiresAt();
        } catch (Exception e) {
            throw new RuntimeException("Impossible de décoder le token", e);
        }
    }

    /**
     * Vérifie si un token est expiré
     */
    public boolean isTokenExpired(String token) {
        try {
            Date expiration = getExpirationDateFromToken(token);
            return expiration.before(new Date());
        } catch (Exception e) {
            return true; // Si on ne peut pas décoder, considérer comme expiré
        }
    }

    /**
     * Vérifie si l'utilisateur a un rôle spécifique
     */
    public boolean hasRole(String token, String expectedRole) {
        try {
            String role = getRoleFromToken(token);
            return expectedRole.equals(role);
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Nettoie le token du préfixe "Bearer "
     */
    public String cleanToken(String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        return authHeader;
    }

    /**
     * Valide complètement un token avec gestion d'erreurs détaillée
     */
    public boolean validateToken(String token) {
        try {
            if (token == null || token.trim().isEmpty()) {
                return false;
            }

            JWTVerifier verifier = JWT.require(Algorithm.HMAC256(SECRET))
                    .withIssuer("BionicSoul")
                    .build();

            verifier.verify(token);
            return true;
        } catch (JWTVerificationException e) {
            return false;
        }
    }

    /**
     * Obtient les informations complètes du token décodé
     */
    public DecodedJWT getDecodedToken(String token) {
        try {
            return JWT.decode(token);
        } catch (Exception e) {
            throw new RuntimeException("Impossible de décoder le token", e);
        }
    }

    /**
     * Vérifie si le token sera expiré dans X millisecondes
     */
    public boolean willExpireIn(String token, long milliseconds) {
        try {
            Date expiration = getExpirationDateFromToken(token);
            Date futureTime = new Date(System.currentTimeMillis() + milliseconds);
            return expiration.before(futureTime);
        } catch (Exception e) {
            return true;
        }
    }

    /**
     * Obtient le temps restant avant expiration en millisecondes
     */
    public long getTimeUntilExpiration(String token) {
        try {
            Date expiration = getExpirationDateFromToken(token);
            return expiration.getTime() - System.currentTimeMillis();
        } catch (Exception e) {
            return 0;
        }
    }
}