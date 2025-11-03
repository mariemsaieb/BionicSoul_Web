package bionicsoul.back.repositories;

import bionicsoul.back.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Trouve un utilisateur par son email
     */
    Optional<User> findByEmail(String email);

    /**
     * Trouve un utilisateur par son token de vérification
     */
    Optional<User> findByTokenVerification(String tokenVerification);

    /**
     * Vérifie si un email existe déjà
     */
    boolean existsByEmail(String email);

    /**
     * Trouve les utilisateurs non vérifiés
     */
    Optional<User> findByEmailAndEmailVerifieFalse(String email);
}