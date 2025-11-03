package bionicsoul.back.models;

public enum StatutReclamation {
    EN_ATTENTE("En attente"),
    EN_COURS("En cours"),
    RESOLUE("Résolue"),
    FERMEE("Fermée");

    private final String libelle;

    StatutReclamation(String libelle) {
        this.libelle = libelle;
    }

    public String getLibelle() {
        return libelle;
    }

    @Override
    public String toString() {
        return libelle;
    }
}