package bionicsoul.back.controllers;

import bionicsoul.back.models.Contact;
import bionicsoul.back.models.ContactStatus;
import bionicsoul.back.services.ContactService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contacts")
@CrossOrigin(origins = "*")
public class ContactController {

    @Autowired
    private ContactService contactService;

    // Créer un nouveau contact (formulaire public)
    @PostMapping
    public ResponseEntity<Map<String, Object>> createContact(@RequestBody Contact contact) {
        try {
            Contact savedContact = contactService.createContact(contact);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Votre message a été envoyé avec succès!",
                    "data", savedContact
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "success", false,
                            "message", "Erreur lors de l'envoi du message: " + e.getMessage()
                    ));
        }
    }

    // Obtenir tous les contacts (admin)
    @GetMapping
    public ResponseEntity<List<Contact>> getAllContacts() {
        List<Contact> contacts = contactService.getAllContacts();
        return ResponseEntity.ok(contacts);
    }

    // Obtenir un contact par ID
    @GetMapping("/{id}")
    public ResponseEntity<Contact> getContactById(@PathVariable Long id) {
        return contactService.getContactById(id)
                .map(contact -> ResponseEntity.ok().body(contact))
                .orElse(ResponseEntity.notFound().build());
    }

    // Mettre à jour le statut d'un contact
    @PutMapping("/{id}/status")
    public ResponseEntity<Contact> updateContactStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> statusUpdate) {
        try {
            ContactStatus status = ContactStatus.valueOf(statusUpdate.get("status"));
            Contact updatedContact = contactService.updateContactStatus(id, status);
            return ResponseEntity.ok(updatedContact);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Supprimer un contact
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteContact(@PathVariable Long id) {
        try {
            contactService.deleteContact(id);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Contact supprimé avec succès"
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "success", false,
                            "message", "Erreur lors de la suppression: " + e.getMessage()
                    ));
        }
    }

    // Obtenir le nombre de nouveaux contacts
    @GetMapping("/count/new")
    public ResponseEntity<Map<String, Long>> getNewContactsCount() {
        long count = contactService.getNewContactsCount();
        return ResponseEntity.ok(Map.of("count", count));
    }

    // Rechercher des contacts
    @GetMapping("/search")
    public ResponseEntity<List<Contact>> searchContacts(@RequestParam String keyword) {
        List<Contact> contacts = contactService.searchContacts(keyword);
        return ResponseEntity.ok(contacts);
    }
}