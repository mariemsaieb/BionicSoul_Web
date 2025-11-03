package bionicsoul.back.models;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private String prenom;

    @Column(unique = true)
    private String email;

    private String password;

    // Champs téléphone améliorés
    private String indicatifPays; // +216, +33, etc.
    private String numero;

    // Nouveaux champs d'adresse
    private String adresse;
    private String codePostal;
    private String ville;
    private String pays;

    @Enumerated(EnumType.STRING)
    private Role role;

    // Champs pour la vérification email
    private boolean emailVerifie = false;
    private String tokenVerification;

    // Timestamp de création du token
    @Temporal(TemporalType.TIMESTAMP)
    private java.util.Date tokenCreationDate;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    // Getters
    public Long getId() { return id; }
    public String getNom() { return nom; }
    public String getPrenom() { return prenom; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public String getIndicatifPays() { return indicatifPays; }
    public String getNumero() { return numero; }
    public String getAdresse() { return adresse; }
    public String getCodePostal() { return codePostal; }
    public String getVille() { return ville; }
    public String getPays() { return pays; }
    public Role getRole() { return role; }
    public boolean isEmailVerifie() { return emailVerifie; }
    public String getTokenVerification() { return tokenVerification; }
    public java.util.Date getTokenCreationDate() { return tokenCreationDate; }

    // Setters
    public void setId(Long id) { this.id = id; }
    public void setNom(String nom) { this.nom = nom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
    public void setIndicatifPays(String indicatifPays) { this.indicatifPays = indicatifPays; }
    public void setNumero(String numero) { this.numero = numero; }
    public void setAdresse(String adresse) { this.adresse = adresse; }
    public void setCodePostal(String codePostal) { this.codePostal = codePostal; }
    public void setVille(String ville) { this.ville = ville; }
    public void setPays(String pays) { this.pays = pays; }
    public void setRole(Role role) { this.role = role; }
    public void setEmailVerifie(boolean emailVerifie) { this.emailVerifie = emailVerifie; }
    public void setTokenVerification(String tokenVerification) { this.tokenVerification = tokenVerification; }
    public void setTokenCreationDate(java.util.Date tokenCreationDate) { this.tokenCreationDate = tokenCreationDate; }

    // Méthode utilitaire pour obtenir le numéro complet
    public String getNumeroComplet() {
        if (indicatifPays != null && numero != null) {
            return indicatifPays + numero;
        }
        return numero;
    }

    // Méthode utilitaire pour l'adresse complète
    public String getAdresseComplete() {
        StringBuilder adresseComplete = new StringBuilder();
        if (adresse != null) adresseComplete.append(adresse);
        if (codePostal != null) adresseComplete.append(", ").append(codePostal);
        if (ville != null) adresseComplete.append(" ").append(ville);
        if (pays != null) adresseComplete.append(", ").append(pays);
        return adresseComplete.toString();
    }
}