package bionicsoul.back.controllers;

import bionicsoul.back.models.Reclamation;
import bionicsoul.back.models.StatutReclamation;
import bionicsoul.back.services.ReclamationService;
import bionicsoul.back.services.JwtUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/reclamations")
@CrossOrigin(origins = "http://localhost:4200", allowedHeaders = "*")
public class ReclamationController {

    private static final Logger logger = LoggerFactory.getLogger(ReclamationController.class);

    private final ReclamationService reclamationService;
    private final JwtUtil jwtUtil;

    public ReclamationController(ReclamationService reclamationService, JwtUtil jwtUtil) {
        this.reclamationService = reclamationService;
        this.jwtUtil = jwtUtil;
    }

    /**
     * Créer une nouvelle réclamation (CLIENT seulement)
     */
    @PostMapping
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> creerReclamation(
            @RequestParam("sujet") String sujet,
            @RequestParam("description") String description,
            @RequestParam(value = "image", required = false) MultipartFile image,
            Principal principal) {

        try {
            logger.info("Tentative de création d'une réclamation par: {}", principal.getName());

            String email = principal.getName();
            Reclamation reclamation = reclamationService.creerReclamationByEmail(email, sujet, description, image);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Réclamation créée avec succès");
            response.put("reclamation", reclamation);

            logger.info("Réclamation créée avec succès: {}", reclamation.getId());
            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            logger.error("Erreur de validation lors de la création de réclamation: {}", e.getMessage());
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        } catch (Exception e) {
            logger.error("Erreur interne lors de la création de réclamation", e);
            return ResponseEntity.internalServerError().body(createErrorResponse("ERREUR_SERVEUR"));
        }
    }

    /**
     * Obtenir les réclamations de l'utilisateur connecté (CLIENT seulement)
     */
    @GetMapping("/mes-reclamations")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> getMesReclamations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Principal principal) {

        try {
            logger.info("Récupération des réclamations pour: {} - page: {}, size: {}",
                    principal.getName(), page, size);

            String email = principal.getName();
            Page<Reclamation> reclamations = reclamationService.getReclamationsByUserEmail(email, page, size);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("reclamations", reclamations.getContent());
            response.put("totalPages", reclamations.getTotalPages());
            response.put("totalElements", reclamations.getTotalElements());
            response.put("currentPage", page);

            logger.info("Réclamations récupérées avec succès: {} éléments", reclamations.getContent().size());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erreur lors de la récupération des réclamations", e);
            return ResponseEntity.internalServerError().body(createErrorResponse("ERREUR_SERVEUR"));
        }
    }

    /**
     * Obtenir toutes les réclamations (ADMIN seulement)
     */
    @GetMapping("/admin/toutes")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getToutesReclamations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        try {
            logger.info("Récupération de toutes les réclamations (admin) - page: {}, size: {}", page, size);

            Page<Reclamation> reclamations = reclamationService.getToutesReclamations(page, size);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("reclamations", reclamations.getContent());
            response.put("totalPages", reclamations.getTotalPages());
            response.put("totalElements", reclamations.getTotalElements());
            response.put("currentPage", page);

            logger.info("Toutes les réclamations récupérées avec succès: {} éléments", reclamations.getContent().size());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erreur lors de la récupération de toutes les réclamations", e);
            return ResponseEntity.internalServerError().body(createErrorResponse("ERREUR_SERVEUR"));
        }
    }

    /**
     * Obtenir une réclamation par ID
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('CLIENT') or hasRole('ADMIN')")
    public ResponseEntity<?> getReclamationById(@PathVariable Long id, Principal principal) {

        try {
            logger.info("Récupération de la réclamation: {} par: {}", id, principal.getName());

            String userEmail = principal.getName();
            boolean isAdmin = jwtUtil.hasRoleFromEmail(userEmail, "ROLE_ADMIN");

            if (!reclamationService.peutAccederReclamationByEmail(userEmail, id, isAdmin)) {
                logger.warn("Accès refusé à la réclamation {} pour l'utilisateur {}", id, userEmail);
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(createErrorResponse("ACCES_REFUSE"));
            }

            Optional<Reclamation> reclamationOpt = reclamationService.getReclamationById(id);
            if (reclamationOpt.isEmpty()) {
                logger.warn("Réclamation non trouvée: {}", id);
                return ResponseEntity.notFound().build();
            }

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("reclamation", reclamationOpt.get());

            logger.info("Réclamation récupérée avec succès: {}", id);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erreur lors de la récupération de la réclamation: {}", id, e);
            return ResponseEntity.internalServerError().body(createErrorResponse("ERREUR_SERVEUR"));
        }
    }

    /**
     * Mettre à jour le statut d'une réclamation (ADMIN seulement)
     */
    @PutMapping("/{id}/statut")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> mettreAJourStatut(
            @PathVariable Long id,
            @RequestBody Map<String, Object> requestBody,
            Principal principal) {

        try {
            logger.info("Mise à jour du statut de la réclamation: {} par: {}", id, principal.getName());

            String adminEmail = principal.getName();
            String statutStr = (String) requestBody.get("statut");
            String reponseAdmin = (String) requestBody.get("reponseAdmin");

            if (statutStr == null || statutStr.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(createErrorResponse("STATUT_REQUIS"));
            }

            StatutReclamation statut;
            try {
                statut = StatutReclamation.valueOf(statutStr.trim());
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(createErrorResponse("STATUT_INVALIDE"));
            }

            Reclamation reclamation = reclamationService.mettreAJourStatutByEmail(id, statut, reponseAdmin, adminEmail);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Statut mis à jour avec succès");
            response.put("reclamation", reclamation);

            logger.info("Statut mis à jour avec succès pour la réclamation: {}", id);
            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            logger.error("Erreur de validation lors de la mise à jour du statut: {}", e.getMessage());
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        } catch (Exception e) {
            logger.error("Erreur lors de la mise à jour du statut de la réclamation: {}", id, e);
            return ResponseEntity.internalServerError().body(createErrorResponse("ERREUR_SERVEUR"));
        }
    }

    /**
     * Rechercher des réclamations
     */
    @GetMapping("/recherche")
    @PreAuthorize("hasRole('CLIENT') or hasRole('ADMIN')")
    public ResponseEntity<?> rechercherReclamations(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Principal principal) {

        try {
            logger.info("Recherche de réclamations avec le mot-clé: {} par: {}", keyword, principal.getName());

            String userEmail = principal.getName();
            boolean isAdmin = jwtUtil.hasRoleFromEmail(userEmail, "ROLE_ADMIN");

            if (keyword == null || keyword.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(createErrorResponse("MOT_CLE_REQUIS"));
            }

            Page<Reclamation> reclamations;

            if (isAdmin) {
                reclamations = reclamationService.rechercherReclamations(keyword.trim(), page, size);
            } else {
                reclamations = reclamationService.rechercherReclamationsUtilisateurByEmail(userEmail, keyword.trim(), page, size);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("reclamations", reclamations.getContent());
            response.put("totalPages", reclamations.getTotalPages());
            response.put("totalElements", reclamations.getTotalElements());
            response.put("currentPage", page);

            logger.info("Recherche terminée: {} résultats trouvés", reclamations.getContent().size());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erreur lors de la recherche de réclamations", e);
            return ResponseEntity.internalServerError().body(createErrorResponse("ERREUR_SERVEUR"));
        }
    }

    /**
     * Obtenir les statistiques (ADMIN seulement)
     */
    @GetMapping("/admin/statistiques")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getStatistiques() {
        try {
            logger.info("Récupération des statistiques des réclamations");

            Map<StatutReclamation, Long> stats = reclamationService.getStatistiquesReclamations();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("statistiques", stats);

            logger.info("Statistiques récupérées avec succès: {} statuts", stats.size());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erreur lors de la récupération des statistiques", e);
            return ResponseEntity.internalServerError().body(createErrorResponse("ERREUR_SERVEUR"));
        }
    }

    /**
     * Obtenir les réclamations par statut (ADMIN seulement)
     */
    @GetMapping("/admin/statut/{statut}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getReclamationsParStatut(
            @PathVariable String statut,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        try {
            logger.info("Récupération des réclamations par statut: {}", statut);

            StatutReclamation statutEnum;
            try {
                statutEnum = StatutReclamation.valueOf(statut.toUpperCase());
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(createErrorResponse("STATUT_INVALIDE"));
            }

            Page<Reclamation> reclamations = reclamationService.getReclamationsParStatut(statutEnum, page, size);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("reclamations", reclamations.getContent());
            response.put("totalPages", reclamations.getTotalPages());
            response.put("totalElements", reclamations.getTotalElements());
            response.put("currentPage", page);

            logger.info("Réclamations par statut {} récupérées: {} éléments", statut, reclamations.getContent().size());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erreur lors de la récupération des réclamations par statut: {}", statut, e);
            return ResponseEntity.internalServerError().body(createErrorResponse("ERREUR_SERVEUR"));
        }
    }

    /**
     * Supprimer une réclamation (ADMIN seulement)
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> supprimerReclamation(@PathVariable Long id) {
        try {
            logger.info("Suppression de la réclamation: {}", id);

            boolean supprime = reclamationService.supprimerReclamation(id);

            if (supprime) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "Réclamation supprimée avec succès");

                logger.info("Réclamation supprimée avec succès: {}", id);
                return ResponseEntity.ok(response);
            } else {
                logger.warn("Réclamation non trouvée pour suppression: {}", id);
                return ResponseEntity.notFound().build();
            }

        } catch (Exception e) {
            logger.error("Erreur lors de la suppression de la réclamation: {}", id, e);
            return ResponseEntity.internalServerError().body(createErrorResponse("ERREUR_SERVEUR"));
        }
    }

    // Méthodes utilitaires
    private Map<String, Object> createErrorResponse(String error) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("success", false);
        errorResponse.put("error", error);
        errorResponse.put("detail", getErrorDetail(error));
        return errorResponse;
    }

    private String getErrorDetail(String error) {
        switch (error) {
            case "UTILISATEUR_INTROUVABLE":
                return "Utilisateur non trouvé";
            case "SUJET_REQUIS":
                return "Le sujet de la réclamation est obligatoire";
            case "DESCRIPTION_REQUISE":
                return "La description de la réclamation est obligatoire";
            case "STATUT_REQUIS":
                return "Le statut est obligatoire";
            case "STATUT_INVALIDE":
                return "Le statut fourni n'est pas valide";
            case "MOT_CLE_REQUIS":
                return "Le mot-clé de recherche est obligatoire";
            case "FICHIER_INVALIDE":
                return "Le fichier doit être une image valide";
            case "ERREUR_SAUVEGARDE_IMAGE":
                return "Erreur lors de la sauvegarde de l'image";
            case "RECLAMATION_INTROUVABLE":
                return "Réclamation non trouvée";
            case "ADMIN_INTROUVABLE":
                return "Administrateur non trouvé";
            case "ACCES_REFUSE":
                return "Vous n'avez pas l'autorisation d'accéder à cette ressource";
            case "ERREUR_SERVEUR":
                return "Une erreur interne s'est produite";
            default:
                return "Une erreur s'est produite";
        }
    }
}