package bionicsoul.back.services;

import bionicsoul.back.models.Reclamation;
import bionicsoul.back.models.StatutReclamation;
import bionicsoul.back.models.User;
import bionicsoul.back.repositories.ReclamationRepository;
import bionicsoul.back.repositories.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ReclamationService {

    private final ReclamationRepository reclamationRepository;
    private final UserRepository userRepository;
    private final String uploadDir = "uploads/reclamations/"; // Répertoire de stockage des images

    public ReclamationService(ReclamationRepository reclamationRepository, UserRepository userRepository) {
        this.reclamationRepository = reclamationRepository;
        this.userRepository = userRepository;

        // Créer le répertoire d'upload s'il n'existe pas
        try {
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
        } catch (IOException e) {
            throw new RuntimeException("Impossible de créer le répertoire d'upload", e);
        }
    }

    /**
     * Créer une nouvelle réclamation par email
     */
    public Reclamation creerReclamationByEmail(String userEmail, String sujet, String description, MultipartFile image) {
        // Vérifier que l'utilisateur existe
        Optional<User> userOpt = userRepository.findByEmail(userEmail);
        if (userOpt.isEmpty()) {
            throw new IllegalArgumentException("UTILISATEUR_INTROUVABLE");
        }

        return creerReclamation(userOpt.get().getId(), sujet, description, image);
    }

    /**
     * Créer une nouvelle réclamation
     */
    public Reclamation creerReclamation(Long userId, String sujet, String description, MultipartFile image) {
        // Vérifier que l'utilisateur existe
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            throw new IllegalArgumentException("UTILISATEUR_INTROUVABLE");
        }

        User user = userOpt.get();

        // Valider les données
        if (sujet == null || sujet.trim().isEmpty()) {
            throw new IllegalArgumentException("SUJET_REQUIS");
        }

        if (description == null || description.trim().isEmpty()) {
            throw new IllegalArgumentException("DESCRIPTION_REQUISE");
        }

        // Créer la réclamation
        Reclamation reclamation = new Reclamation();
        reclamation.setSujet(sujet.trim());
        reclamation.setDescription(description.trim());
        reclamation.setUser(user);

        // Gérer l'upload d'image si présente
        if (image != null && !image.isEmpty()) {
            String imageUrl = saveImage(image);
            reclamation.setImageUrl(imageUrl);
        }

        return reclamationRepository.save(reclamation);
    }

    /**
     * Sauvegarder une image
     */
    private String saveImage(MultipartFile image) {
        try {
            // Vérifier le type de fichier
            String contentType = image.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                throw new IllegalArgumentException("FICHIER_INVALIDE");
            }

            // Générer un nom unique
            String fileName = UUID.randomUUID().toString() + "_" + image.getOriginalFilename();
            Path filePath = Paths.get(uploadDir + fileName);

            // Sauvegarder le fichier
            Files.copy(image.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            return "/uploads/reclamations/" + fileName; // URL relative

        } catch (IOException e) {
            throw new RuntimeException("ERREUR_SAUVEGARDE_IMAGE", e);
        }
    }

    /**
     * Obtenir les réclamations d'un utilisateur par email
     */
    public Page<Reclamation> getReclamationsByUserEmail(String email, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return reclamationRepository.findByUserEmail(email, pageable);
    }

    /**
     * Obtenir les réclamations d'un utilisateur
     */
    public Page<Reclamation> getReclamationsUtilisateur(Long userId, int page, int size) {
        // Vérifier que l'utilisateur existe
        if (!userRepository.existsById(userId)) {
            throw new IllegalArgumentException("UTILISATEUR_INTROUVABLE");
        }

        Pageable pageable = PageRequest.of(page, size);
        return reclamationRepository.findByUserIdOrderByDateCreationDesc(userId, pageable);
    }

    /**
     * Obtenir toutes les réclamations (pour admin)
     */
    public Page<Reclamation> getToutesReclamations(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return reclamationRepository.findAllByOrderByDateCreationDesc(pageable);
    }

    /**
     * Obtenir une réclamation par ID
     */
    public Optional<Reclamation> getReclamationById(Long id) {
        return reclamationRepository.findById(id);
    }

    /**
     * Vérifier si un utilisateur peut accéder à une réclamation par email
     */
    public boolean peutAccederReclamationByEmail(String userEmail, Long reclamationId, boolean isAdmin) {
        if (isAdmin) {
            return true; // Les admins peuvent accéder à toutes les réclamations
        }

        Optional<Reclamation> reclamationOpt = reclamationRepository.findById(reclamationId);
        if (reclamationOpt.isEmpty()) {
            return false;
        }

        return reclamationOpt.get().getUser().getEmail().equals(userEmail);
    }

    /**
     * Vérifier si un utilisateur peut accéder à une réclamation
     */
    public boolean peutAccederReclamation(Long userId, Long reclamationId, boolean isAdmin) {
        if (isAdmin) {
            return true; // Les admins peuvent accéder à toutes les réclamations
        }

        Optional<Reclamation> reclamationOpt = reclamationRepository.findById(reclamationId);
        if (reclamationOpt.isEmpty()) {
            return false;
        }

        return reclamationOpt.get().getUser().getId().equals(userId);
    }

    /**
     * Mettre à jour le statut d'une réclamation par email admin
     */
    public Reclamation mettreAJourStatutByEmail(Long reclamationId, StatutReclamation nouveauStatut,
                                                String reponseAdmin, String adminEmail) {
        Optional<Reclamation> reclamationOpt = reclamationRepository.findById(reclamationId);
        if (reclamationOpt.isEmpty()) {
            throw new IllegalArgumentException("RECLAMATION_INTROUVABLE");
        }

        Optional<User> adminOpt = userRepository.findByEmail(adminEmail);
        if (adminOpt.isEmpty()) {
            throw new IllegalArgumentException("ADMIN_INTROUVABLE");
        }

        return mettreAJourStatut(reclamationId, nouveauStatut, reponseAdmin, adminOpt.get().getId());
    }

    /**
     * Mettre à jour le statut d'une réclamation (admin seulement)
     */
    public Reclamation mettreAJourStatut(Long reclamationId, StatutReclamation nouveauStatut,
                                         String reponseAdmin, Long adminId) {
        Optional<Reclamation> reclamationOpt = reclamationRepository.findById(reclamationId);
        if (reclamationOpt.isEmpty()) {
            throw new IllegalArgumentException("RECLAMATION_INTROUVABLE");
        }

        Optional<User> adminOpt = userRepository.findById(adminId);
        if (adminOpt.isEmpty()) {
            throw new IllegalArgumentException("ADMIN_INTROUVABLE");
        }

        Reclamation reclamation = reclamationOpt.get();
        reclamation.setStatut(nouveauStatut);
        reclamation.setDateTraitement(LocalDateTime.now());
        reclamation.setAdmin(adminOpt.get());

        if (reponseAdmin != null && !reponseAdmin.trim().isEmpty()) {
            reclamation.setReponseAdmin(reponseAdmin.trim());
        }

        return reclamationRepository.save(reclamation);
    }

    /**
     * Rechercher des réclamations
     */
    public Page<Reclamation> rechercherReclamations(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return reclamationRepository.searchReclamations(keyword, pageable);
    }

    /**
     * Rechercher les réclamations d'un utilisateur par email
     */
    public Page<Reclamation> rechercherReclamationsUtilisateurByEmail(String userEmail, String keyword, int page, int size) {
        Optional<User> userOpt = userRepository.findByEmail(userEmail);
        if (userOpt.isEmpty()) {
            throw new IllegalArgumentException("UTILISATEUR_INTROUVABLE");
        }

        return rechercherReclamationsUtilisateur(userOpt.get().getId(), keyword, page, size);
    }

    /**
     * Rechercher les réclamations d'un utilisateur
     */
    public Page<Reclamation> rechercherReclamationsUtilisateur(Long userId, String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return reclamationRepository.searchUserReclamations(userId, keyword, pageable);
    }

    /**
     * Obtenir les statistiques des réclamations (pour admin)
     */
    public Map<StatutReclamation, Long> getStatistiquesReclamations() {
        List<Object[]> stats = reclamationRepository.getReclamationStatistics();
        return stats.stream()
                .collect(Collectors.toMap(
                        stat -> (StatutReclamation) stat[0],
                        stat -> (Long) stat[1]
                ));
    }

    /**
     * Obtenir les réclamations par statut
     */
    public Page<Reclamation> getReclamationsParStatut(StatutReclamation statut, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return reclamationRepository.findByStatutOrderByDateCreationDesc(statut, pageable);
    }

    /**
     * Supprimer une réclamation (admin seulement)
     */
    public boolean supprimerReclamation(Long reclamationId) {
        Optional<Reclamation> reclamationOpt = reclamationRepository.findById(reclamationId);
        if (reclamationOpt.isEmpty()) {
            return false;
        }

        Reclamation reclamation = reclamationOpt.get();

        // Supprimer l'image si elle existe
        if (reclamation.getImageUrl() != null) {
            try {
                Path imagePath = Paths.get("." + reclamation.getImageUrl());
                Files.deleteIfExists(imagePath);
            } catch (IOException e) {
                // Log l'erreur mais ne pas empêcher la suppression
                System.err.println("Erreur lors de la suppression de l'image: " + e.getMessage());
            }
        }

        reclamationRepository.delete(reclamation);
        return true;
    }
}