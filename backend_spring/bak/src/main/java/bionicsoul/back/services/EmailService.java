package bionicsoul.back.services;

import bionicsoul.back.models.Order;
import bionicsoul.back.models.OrderItem;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.base.url:http://localhost:4200}")
    private String baseUrl;

    @Value("${spring.mail.username}")
    private String fromEmail;

    // Email du startup pour recevoir les notifications de commandes
    @Value("${startup.email:admin@bionicsoul.com}")
    private String startupEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void envoyerEmailVerification(String destinataire, String nom, String token) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(destinataire);
        message.setSubject("Vérification de votre compte BionicSoul");

        String lienVerification = baseUrl + "/verify-email?token=" + token;

        String contenu = String.format(
                "Bonjour %s,\n\n" +
                        "Merci de vous être inscrit sur BionicSoul !\n\n" +
                        "Pour activer votre compte, veuillez cliquer sur le lien suivant :\n" +
                        "%s\n\n" +
                        "Ce lien est valable pendant 24 heures.\n\n" +
                        "Si vous n'avez pas créé de compte, ignorez ce message.\n\n" +
                        "Cordialement,\n" +
                        "L'équipe BionicSoul",
                nom, lienVerification
        );

        message.setText(contenu);

        try {
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Erreur lors de l'envoi de l'email de vérification", e);
        }
    }

    public void envoyerEmailBienvenue(String destinataire, String nom) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(destinataire);
        message.setSubject("Bienvenue sur BionicSoul !");

        String contenu = String.format(
                "Bonjour %s,\n\n" +
                        "Votre compte a été activé avec succès !\n\n" +
                        "Vous pouvez maintenant profiter de tous nos services.\n\n" +
                        "Cordialement,\n" +
                        "L'équipe BionicSoul",
                nom
        );

        message.setText(contenu);

        try {
            mailSender.send(message);
        } catch (Exception e) {
            // Log l'erreur mais ne pas faire échouer le processus
            System.err.println("Erreur lors de l'envoi de l'email de bienvenue: " + e.getMessage());
        }
    }

    /**
     * Envoie un email au startup avec les détails de la nouvelle commande
     */
    public void envoyerEmailNouvelleCommande(Order order) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(startupEmail);
        message.setSubject("🔔 Nouvelle Commande #" + order.getId() + " - BionicSoul");

        // Calculer le total de la commande
        double total = order.getOrderItems().stream()
                .mapToDouble(item -> item.getProduct().getPrice() * item.getQuantity())
                .sum();

        // Formater la date - avec gestion sécurisée pour LocalDateTime
        DateTimeFormatter dateFormat = DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");
        LocalDateTime dateCommande = order.getOrderDate() != null ? order.getOrderDate() : LocalDateTime.now();
        String dateCommandeStr = dateCommande.format(dateFormat);

        // Construire le contenu de l'email
        StringBuilder contenu = new StringBuilder();
        contenu.append("🎉 NOUVELLE COMMANDE REÇUE !\n\n");
        contenu.append("═══════════════════════════════════════\n");
        contenu.append("📋 DÉTAILS DE LA COMMANDE\n");
        contenu.append("═══════════════════════════════════════\n\n");

        contenu.append("🆔 Numéro de commande : #").append(order.getId()).append("\n");
        contenu.append("📅 Date de commande : ").append(dateCommandeStr).append("\n");
        contenu.append("📊 Statut : ").append(order.getStatus() != null ? order.getStatus() : "PENDING").append("\n\n");

        // Informations client
        contenu.append("👤 INFORMATIONS CLIENT\n");
        contenu.append("──────────────────────────────────────\n");
        contenu.append("📧 Email : ").append(order.getUser().getEmail()).append("\n");
        contenu.append("👤 Nom : ").append(order.getUser().getPrenom()).append(" ").append(order.getUser().getNom()).append("\n");

        if (order.getUser().getNumero() != null && !order.getUser().getNumero().isEmpty()) {
            String telephone = order.getUser().getIndicatifPays() != null ?
                    order.getUser().getIndicatifPays() + " " + order.getUser().getNumero() :
                    order.getUser().getNumero();
            contenu.append("📱 Téléphone : ").append(telephone).append("\n");
        }

        if (order.getUser().getAdresse() != null && !order.getUser().getAdresse().isEmpty()) {
            contenu.append("🏠 Adresse : ").append(order.getUser().getAdresse());
            if (order.getUser().getCodePostal() != null) {
                contenu.append(", ").append(order.getUser().getCodePostal());
            }
            if (order.getUser().getVille() != null) {
                contenu.append(" ").append(order.getUser().getVille());
            }
            if (order.getUser().getPays() != null) {
                contenu.append(", ").append(order.getUser().getPays());
            }
            contenu.append("\n");
        }
        contenu.append("\n");

        // Détails des produits commandés
        contenu.append("🛍️ PRODUITS COMMANDÉS\n");
        contenu.append("──────────────────────────────────────\n");

        for (OrderItem item : order.getOrderItems()) {
            double sousTotal = item.getProduct().getPrice() * item.getQuantity();
            contenu.append("• ").append(item.getProduct().getName()).append("\n");
            contenu.append("  Quantité : ").append(item.getQuantity()).append("\n");
            contenu.append("  Prix unitaire : ").append(String.format("%.2f", item.getProduct().getPrice())).append(" DT\n");
            contenu.append("  Sous-total : ").append(String.format("%.2f", sousTotal)).append(" DT\n\n");
        }

        contenu.append("═══════════════════════════════════════\n");
        contenu.append("💰 TOTAL DE LA COMMANDE : ").append(String.format("%.2f", total)).append(" DT\n");
        contenu.append("═══════════════════════════════════════\n\n");

        contenu.append("⚠️ ACTION REQUISE :\n");
        contenu.append("• Vérifiez la disponibilité des produits\n");
        contenu.append("• Contactez le client pour confirmer la commande\n");
        contenu.append("• Préparez la livraison/expédition\n");
        contenu.append("• Mettez à jour le statut de la commande dans le système\n\n");

        contenu.append("───────────────────────────────────────\n");
        contenu.append("Cet email a été généré automatiquement par le système BionicSoul\n");
        contenu.append("📧 Ne pas répondre à cet email");

        message.setText(contenu.toString());

        try {
            mailSender.send(message);
            System.out.println("Email de nouvelle commande envoyé avec succès pour la commande #" + order.getId());
        } catch (Exception e) {
            System.err.println("Erreur lors de l'envoi de l'email de nouvelle commande: " + e.getMessage());
            e.printStackTrace();
        }
    }
}