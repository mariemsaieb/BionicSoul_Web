package bionicsoul.back.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class GoogleAuthService {

    private static final String GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/tokeninfo?id_token=";
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Vérifier si le token est valide
    public boolean verifyToken(String idToken) {
        try {
            String url = GOOGLE_TOKEN_URL + idToken;
            RestTemplate restTemplate = new RestTemplate();
            String response = restTemplate.getForObject(url, String.class);
            return response != null && response.contains("email");
        } catch (Exception e) {
            return false;
        }
    }

    // Récupérer les informations utilisateur à partir du token
    public GoogleUserInfo getUserInfo(String idToken) {
        try {
            String url = GOOGLE_TOKEN_URL + idToken;
            RestTemplate restTemplate = new RestTemplate();
            String response = restTemplate.getForObject(url, String.class);

            if (response != null && response.contains("email")) {
                // Utiliser Jackson pour parser le JSON (plus robuste)
                JsonNode jsonNode = objectMapper.readTree(response);

                String email = jsonNode.get("email") != null ? jsonNode.get("email").asText() : null;
                String givenName = jsonNode.get("given_name") != null ? jsonNode.get("given_name").asText() : null;
                String familyName = jsonNode.get("family_name") != null ? jsonNode.get("family_name").asText() : null;

                return new GoogleUserInfo(email, givenName, familyName);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }

    // Classe interne pour contenir les informations d'un utilisateur Google
    public static class GoogleUserInfo {
        private String email;
        private String givenName;
        private String familyName;

        public GoogleUserInfo(String email, String givenName, String familyName) {
            this.email = email;
            this.givenName = givenName;
            this.familyName = familyName;
        }

        public String getEmail() {
            return email;
        }

        public String getGivenName() {
            return givenName;
        }

        public String getFamilyName() {
            return familyName;
        }
    }
}