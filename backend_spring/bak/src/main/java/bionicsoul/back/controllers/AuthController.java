package bionicsoul.back.controllers;

import bionicsoul.back.models.*;
import bionicsoul.back.repositories.UserRepository;
import bionicsoul.back.services.GoogleAuthService;
import bionicsoul.back.services.JwtUtil;
import bionicsoul.back.services.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:4200", allowedHeaders = "*")
public class AuthController {

    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;
    private final GoogleAuthService googleAuthService;
    private final UserRepository userRepository;

    public AuthController(UserService userService, JwtUtil jwtUtil, PasswordEncoder passwordEncoder,
                          GoogleAuthService googleAuthService, UserRepository userRepository) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
        this.googleAuthService = googleAuthService;
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        try {
            userService.register(user);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "INSCRIPTION_REUSSIE");
            response.put("detail", "Un email de vérification a été envoyé à " + user.getEmail());
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            errorResponse.put("detail", getErrorDetail(e.getMessage()));
            return ResponseEntity.badRequest().body(errorResponse);
        } catch (RuntimeException e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", "ERREUR_SERVEUR");
            errorResponse.put("detail", "Une erreur s'est produite. Veuillez réessayer.");
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginRequest) {
        try {
            Optional<User> user = userService.findByEmail(loginRequest.getEmail());
            if (user.isEmpty()) {
                return ResponseEntity.status(401).body(createErrorResponse("UTILISATEUR_INTROUVABLE", "Aucun compte associé à cet email"));
            }

            User foundUser = user.get();

            // Vérifier si l'email est vérifié
            if (!foundUser.isEmailVerifie()) {
                return ResponseEntity.status(401).body(createErrorResponse("EMAIL_NON_VERIFIE", "Vous devez vérifier votre email avant de vous connecter"));
            }

            boolean passwordMatch = passwordEncoder.matches(loginRequest.getPassword(), foundUser.getPassword());
            if (!passwordMatch) {
                return ResponseEntity.status(401).body(createErrorResponse("MOT_DE_PASSE_INCORRECT", "Le mot de passe est incorrect"));
            }

            // Génerer le token avec tous les claims nécessaires
            String token = jwtUtil.generateToken(foundUser.getEmail(), foundUser.getRole().name(), foundUser.getId());

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("token", token);
            response.put("role", foundUser.getRole().name());
            response.put("firstName", foundUser.getPrenom());
            response.put("lastName", foundUser.getNom());
            response.put("userId", foundUser.getId());
            response.put("email", foundUser.getEmail());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(createErrorResponse("ERREUR_SERVEUR", "Une erreur s'est produite lors de la connexion"));
        }
    }

    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestParam String token) {
        try {
            boolean verified = userService.verifierEmail(token);
            if (verified) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "EMAIL_VERIFIE");
                response.put("detail", "Votre email a été vérifié avec succès ! Vous pouvez maintenant vous connecter.");
                return ResponseEntity.ok(response);
            }
        } catch (IllegalArgumentException e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            errorResponse.put("detail", getErrorDetail(e.getMessage()));
            return ResponseEntity.badRequest().body(errorResponse);
        }
        return ResponseEntity.badRequest().body(createErrorResponse("VERIFICATION_ECHOUEE", "La vérification a échoué"));
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<?> resendVerification(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            if (email == null || email.isEmpty()) {
                return ResponseEntity.badRequest().body(createErrorResponse("EMAIL_REQUIS", "L'adresse email est requise"));
            }

            userService.renvoyerEmailVerification(email);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "EMAIL_RENVOYE");
            response.put("detail", "Un nouvel email de vérification a été envoyé");
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage(), getErrorDetail(e.getMessage())));
        }
    }

    @PostMapping("/google-login")
    public ResponseEntity<?> googleLogin(@RequestBody GoogleLoginRequest googleLoginRequest) {
        GoogleAuthService.GoogleUserInfo googleUser = googleAuthService.getUserInfo(googleLoginRequest.getToken());
        if (googleUser == null) {
            return ResponseEntity.status(400).body(createErrorResponse("TOKEN_GOOGLE_INVALIDE", "Le token Google est invalide"));
        }

        Optional<User> userOptional = userRepository.findByEmail(googleUser.getEmail());
        User user;
        boolean isNewUser = false;

        if (userOptional.isPresent()) {
            user = userOptional.get();
            // Pour Google, considérer l'email comme vérifié
            if (!user.isEmailVerifie()) {
                user.setEmailVerifie(true);
                user = userRepository.save(user);
            }
        } else {
            user = new User();
            user.setEmail(googleUser.getEmail());
            user.setNom(googleUser.getFamilyName());
            user.setPrenom(googleUser.getGivenName());
            user.setPassword("");
            user.setRole(Role.ROLE_CLIENT);
            user.setEmailVerifie(true);
            user = userRepository.save(user);
            isNewUser = true;
        }

        boolean needsProfileCompletion = user.getNumero() == null || user.getNom() == null || user.getPrenom() == null;

        // Génerer le token avec tous les claims nécessaires
        String jwtToken = jwtUtil.generateToken(user.getEmail(), user.getRole().name(), user.getId());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("token", jwtToken);
        response.put("role", user.getRole().name());
        response.put("firstName", user.getPrenom() != null ? user.getPrenom() : "");
        response.put("lastName", user.getNom() != null ? user.getNom() : "");
        response.put("userId", user.getId());
        response.put("needsProfileCompletion", needsProfileCompletion);
        response.put("isNewUser", isNewUser);
        response.put("email", user.getEmail());

        return ResponseEntity.ok(response);
    }

    /**
     * NOUVEAU: Endpoint pour mettre à jour le profil utilisateur
     */
    @PostMapping("/update-profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, Object> profileData) {
        try {
            // Récupérer l'utilisateur authentifié depuis le contexte de sécurité
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String email = authentication.getName();

            System.out.println("Mise à jour du profil pour l'utilisateur: " + email);
            System.out.println("Données reçues: " + profileData);

            Optional<User> userOptional = userRepository.findByEmail(email);
            if (userOptional.isEmpty()) {
                return ResponseEntity.status(404).body(createErrorResponse("UTILISATEUR_INTROUVABLE", "Utilisateur non trouvé"));
            }

            User user = userOptional.get();

            // Mettre à jour les champs du profil
            if (profileData.containsKey("nom")) {
                user.setNom((String) profileData.get("nom"));
            }
            if (profileData.containsKey("prenom")) {
                user.setPrenom((String) profileData.get("prenom"));
            }
            if (profileData.containsKey("numero")) {
                user.setNumero((String) profileData.get("numero"));
            }
            if (profileData.containsKey("indicatifPays")) {
                user.setIndicatifPays((String) profileData.get("indicatifPays"));
            }
            if (profileData.containsKey("adresse")) {
                user.setAdresse((String) profileData.get("adresse"));
            }
            if (profileData.containsKey("codePostal")) {
                user.setCodePostal((String) profileData.get("codePostal"));
            }
            if (profileData.containsKey("ville")) {
                user.setVille((String) profileData.get("ville"));
            }
            if (profileData.containsKey("pays")) {
                user.setPays((String) profileData.get("pays"));
            }

            // Sauvegarder les modifications
            user = userRepository.save(user);

            // Générer un nouveau token avec les informations mises à jour
            String newToken = jwtUtil.generateToken(user.getEmail(), user.getRole().name(), user.getId());

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "PROFIL_MIS_A_JOUR");
            response.put("token", newToken);
            response.put("role", user.getRole().name());
            response.put("firstName", user.getPrenom());
            response.put("lastName", user.getNom());
            response.put("userId", user.getId());

            System.out.println("Profil mis à jour avec succès pour: " + email);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.err.println("Erreur lors de la mise à jour du profil: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body(createErrorResponse("ERREUR_SERVEUR", "Erreur lors de la mise à jour du profil"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        try {
            // Vérifier que l'utilisateur connecté demande ses propres informations
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String email = authentication.getName();

            Optional<User> currentUserOpt = userRepository.findByEmail(email);
            if (currentUserOpt.isEmpty()) {
                return ResponseEntity.status(401).body(createErrorResponse("NON_AUTORISE", "Utilisateur non authentifié"));
            }

            User currentUser = currentUserOpt.get();

            // Autoriser seulement l'accès à ses propres données (ou admin)
            if (!currentUser.getId().equals(id) && !currentUser.getRole().name().equals("ROLE_ADMIN")) {
                return ResponseEntity.status(403).body(createErrorResponse("ACCES_REFUSE", "Accès non autorisé"));
            }

            Optional<User> user = userService.findById(id);
            if (user.isPresent()) {
                return ResponseEntity.ok(user.get());
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            System.err.println("Erreur lors de la récupération de l'utilisateur: " + e.getMessage());
            return ResponseEntity.internalServerError()
                    .body(createErrorResponse("ERREUR_SERVEUR", "Erreur lors de la récupération des données"));
        }
    }

    private Map<String, Object> createErrorResponse(String error, String detail) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("success", false);
        errorResponse.put("error", error);
        errorResponse.put("detail", detail);
        return errorResponse;
    }

    private String getErrorDetail(String error) {
        switch (error) {
            case "EMAIL_ALREADY_IN_USE":
                return "Cette adresse email est déjà utilisée par un autre compte";
            case "EMAIL_INVALIDE":
                return "L'adresse email n'est pas valide";
            case "MOT_DE_PASSE_TROP_COURT":
                return "Le mot de passe doit contenir au moins 8 caractères";
            case "NOM_REQUIS":
                return "Le nom est obligatoire";
            case "PRENOM_REQUIS":
                return "Le prénom est obligatoire";
            case "NUMERO_INVALIDE":
                return "Le numéro de téléphone doit contenir entre 8 et 15 chiffres";
            case "CODE_POSTAL_INVALIDE":
                return "Le code postal doit contenir entre 4 et 10 chiffres";
            case "INDICATIF_INVALIDE":
                return "L'indicatif pays doit commencer par + suivi de chiffres";
            case "TOKEN_INVALIDE":
                return "Le lien de vérification est invalide";
            case "TOKEN_EXPIRE":
                return "Le lien de vérification a expiré. Demandez un nouveau lien";
            case "UTILISATEUR_INTROUVABLE":
                return "Aucun utilisateur trouvé avec cet email";
            case "EMAIL_DEJA_VERIFIE":
                return "Votre email est déjà vérifié";
            case "ERREUR_ENVOI_EMAIL":
                return "Impossible d'envoyer l'email de vérification";
            default:
                return "Une erreur s'est produite";
        }
    }
}