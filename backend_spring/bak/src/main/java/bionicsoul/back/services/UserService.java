package bionicsoul.back.services;

import bionicsoul.back.models.Role;
import bionicsoul.back.models.User;
import bionicsoul.back.repositories.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    // Regex pour validation
    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9+_.-]+@([A-Za-z0-9.-]+\\.[A-Za-z]{2,})$");
    private static final Pattern PHONE_PATTERN =
            Pattern.compile("^[0-9]{8,15}$");
    private static final Pattern POSTAL_CODE_PATTERN =
            Pattern.compile("^[0-9]{4,10}$");

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    public User register(User user) {
        // Validations
        validateUser(user);

        // Vérifier si l'email est déjà utilisé
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new IllegalArgumentException("EMAIL_ALREADY_IN_USE");
        }

        // Encoder le mot de passe
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Assigner un rôle par défaut si aucun rôle n'est fourni
        if (user.getRole() == null) {
            user.setRole(Role.ROLE_CLIENT);
        }

        // Générer un token de vérification
        String token = UUID.randomUUID().toString();
        user.setTokenVerification(token);
        user.setTokenCreationDate(new Date());
        user.setEmailVerifie(false);

        // Sauvegarder l'utilisateur
        User savedUser = userRepository.save(user);

        // Envoyer l'email de vérification
        try {
            emailService.envoyerEmailVerification(
                    user.getEmail(),
                    user.getPrenom() + " " + user.getNom(),
                    token
            );
        } catch (Exception e) {
            // Si l'envoi d'email échoue, supprimer l'utilisateur créé
            userRepository.delete(savedUser);
            throw new RuntimeException("ERREUR_ENVOI_EMAIL");
        }

        return savedUser;
    }

    private void validateUser(User user) {
        // Validation email
        if (user.getEmail() == null || !EMAIL_PATTERN.matcher(user.getEmail()).matches()) {
            throw new IllegalArgumentException("EMAIL_INVALIDE");
        }

        // Validation mot de passe
        if (user.getPassword() == null || user.getPassword().length() < 8) {
            throw new IllegalArgumentException("MOT_DE_PASSE_TROP_COURT");
        }

        // Validation nom et prénom
        if (user.getNom() == null || user.getNom().trim().isEmpty()) {
            throw new IllegalArgumentException("NOM_REQUIS");
        }
        if (user.getPrenom() == null || user.getPrenom().trim().isEmpty()) {
            throw new IllegalArgumentException("PRENOM_REQUIS");
        }

        // Validation numéro de téléphone
        if (user.getNumero() != null && !user.getNumero().isEmpty()) {
            if (!PHONE_PATTERN.matcher(user.getNumero()).matches()) {
                throw new IllegalArgumentException("NUMERO_INVALIDE");
            }
        }

        // Validation code postal
        if (user.getCodePostal() != null && !user.getCodePostal().isEmpty()) {
            if (!POSTAL_CODE_PATTERN.matcher(user.getCodePostal()).matches()) {
                throw new IllegalArgumentException("CODE_POSTAL_INVALIDE");
            }
        }

        // Validation indicatif pays
        if (user.getIndicatifPays() != null && !user.getIndicatifPays().isEmpty()) {
            if (!user.getIndicatifPays().startsWith("+") || user.getIndicatifPays().length() < 2) {
                throw new IllegalArgumentException("INDICATIF_INVALIDE");
            }
        }
    }

    public boolean verifierEmail(String token) {
        Optional<User> userOpt = userRepository.findByTokenVerification(token);

        if (userOpt.isEmpty()) {
            throw new IllegalArgumentException("TOKEN_INVALIDE");
        }

        User user = userOpt.get();

        // Vérifier si le token n'a pas expiré (24 heures)
        LocalDateTime tokenTime = user.getTokenCreationDate().toInstant()
                .atZone(ZoneId.systemDefault()).toLocalDateTime();
        LocalDateTime now = LocalDateTime.now();

        if (tokenTime.plusHours(24).isBefore(now)) {
            throw new IllegalArgumentException("TOKEN_EXPIRE");
        }

        // Activer le compte
        user.setEmailVerifie(true);
        user.setTokenVerification(null);
        user.setTokenCreationDate(null);

        userRepository.save(user);

        // Envoyer email de bienvenue
        emailService.envoyerEmailBienvenue(user.getEmail(), user.getPrenom() + " " + user.getNom());

        return true;
    }

    public void renvoyerEmailVerification(String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            throw new IllegalArgumentException("UTILISATEUR_INTROUVABLE");
        }

        User user = userOpt.get();

        if (user.isEmailVerifie()) {
            throw new IllegalArgumentException("EMAIL_DEJA_VERIFIE");
        }

        // Générer un nouveau token
        String token = UUID.randomUUID().toString();
        user.setTokenVerification(token);
        user.setTokenCreationDate(new Date());

        userRepository.save(user);

        // Envoyer l'email
        emailService.envoyerEmailVerification(
                user.getEmail(),
                user.getPrenom() + " " + user.getNom(),
                token
        );
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }
}