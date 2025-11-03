package bionicsoul.back.repositories;

import bionicsoul.back.models.Reclamation;
import bionicsoul.back.models.StatutReclamation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReclamationRepository extends JpaRepository<Reclamation, Long> {

    Page<Reclamation> findByUserEmail(String email, Pageable pageable);


    /**
     * Trouver les réclamations d'un utilisateur par ordre décroissant de date de création
     */
    Page<Reclamation> findByUserIdOrderByDateCreationDesc(Long userId, Pageable pageable);

    /**
     * Trouver toutes les réclamations par ordre décroissant de date de création
     */
    Page<Reclamation> findAllByOrderByDateCreationDesc(Pageable pageable);

    /**
     * Trouver les réclamations par statut
     */
    Page<Reclamation> findByStatutOrderByDateCreationDesc(StatutReclamation statut, Pageable pageable);

    /**
     * Rechercher dans toutes les réclamations (pour admin)
     */
    @Query("SELECT r FROM Reclamation r WHERE " +
            "LOWER(r.sujet) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(r.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(r.user.nom) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(r.user.prenom) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(r.user.email) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "ORDER BY r.dateCreation DESC")
    Page<Reclamation> searchReclamations(@Param("keyword") String keyword, Pageable pageable);

    /**
     * Rechercher dans les réclamations d'un utilisateur
     */
    @Query("SELECT r FROM Reclamation r WHERE r.user.id = :userId AND (" +
            "LOWER(r.sujet) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(r.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY r.dateCreation DESC")
    Page<Reclamation> searchUserReclamations(@Param("userId") Long userId,
                                             @Param("keyword") String keyword,
                                             Pageable pageable);

    /**
     * Obtenir les statistiques des réclamations par statut
     */
    @Query("SELECT r.statut, COUNT(r) FROM Reclamation r GROUP BY r.statut")
    List<Object[]> getReclamationStatistics();

    /**
     * Compter les réclamations par utilisateur
     */
    long countByUserId(Long userId);

    /**
     * Compter les réclamations par statut
     */
    long countByStatut(StatutReclamation statut);

    /**
     * Vérifier si une réclamation appartient à un utilisateur
     */
    boolean existsByIdAndUserId(Long reclamationId, Long userId);
}