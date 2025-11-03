
package bionicsoul.back.repositories;

import bionicsoul.back.models.Contact;
import bionicsoul.back.models.ContactStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {

    // Trouver les contacts par statut
    List<Contact> findByStatus(ContactStatus status);

    // Trouver les contacts par ordre de création (plus récents en premier)
    List<Contact> findAllByOrderByCreatedAtDesc();

    // Compter les contacts non lus
    long countByStatus(ContactStatus status);

    // Trouver les contacts créés après une certaine date
    List<Contact> findByCreatedAtAfter(LocalDateTime date);

    // Rechercher par nom ou email
    @Query("SELECT c FROM Contact c WHERE c.name LIKE %?1% OR c.email LIKE %?1%")
    List<Contact> searchByNameOrEmail(String keyword);
}