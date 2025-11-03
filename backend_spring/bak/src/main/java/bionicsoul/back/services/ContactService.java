package bionicsoul.back.services;

import bionicsoul.back.models.Contact;
import bionicsoul.back.models.ContactStatus;
import bionicsoul.back.repositories.ContactRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ContactService {

    @Autowired
    private ContactRepository contactRepository;

    // Créer un nouveau contact
    public Contact createContact(Contact contact) {
        contact.setCreatedAt(LocalDateTime.now());
        contact.setStatus(ContactStatus.NEW);
        return contactRepository.save(contact);
    }

    // Obtenir tous les contacts
    public List<Contact> getAllContacts() {
        return contactRepository.findAllByOrderByCreatedAtDesc();
    }

    // Obtenir un contact par ID
    public Optional<Contact> getContactById(Long id) {
        return contactRepository.findById(id);
    }

    // Mettre à jour le statut d'un contact
    public Contact updateContactStatus(Long id, ContactStatus status) {
        Optional<Contact> contactOpt = contactRepository.findById(id);
        if (contactOpt.isPresent()) {
            Contact contact = contactOpt.get();
            contact.setStatus(status);
            return contactRepository.save(contact);
        }
        throw new RuntimeException("Contact non trouvé avec l'ID: " + id);
    }

    // Supprimer un contact
    public void deleteContact(Long id) {
        contactRepository.deleteById(id);
    }

    // Obtenir les contacts par statut
    public List<Contact> getContactsByStatus(ContactStatus status) {
        return contactRepository.findByStatus(status);
    }

    // Compter les nouveaux contacts
    public long getNewContactsCount() {
        return contactRepository.countByStatus(ContactStatus.NEW);
    }

    // Rechercher des contacts
    public List<Contact> searchContacts(String keyword) {
        return contactRepository.searchByNameOrEmail(keyword);
    }
}