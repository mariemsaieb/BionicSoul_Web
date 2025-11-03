package bionicsoul.back.controllers;

import bionicsoul.back.models.Product;
import bionicsoul.back.services.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {
    @Autowired
    private ProductService productService;

    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    @GetMapping("/images/{filename}")
    public ResponseEntity<Resource> getImage(@PathVariable String filename) {
        try {
            Path file = Paths.get("uploads").resolve(filename).normalize(); // ✅ Corrige le chemin

            Resource resource = new UrlResource(file.toUri());

            if (resource.exists() || resource.isReadable()) {
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_TYPE, Files.probeContentType(file))
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }


    @GetMapping("/{id}")
    public Optional<Product> getProductById(@PathVariable Long id) {
        return productService.getProductById(id);
    }

    @PostMapping
    public Product createProduct(@RequestParam("name") String name,
                                 @RequestParam("description") String description,
                                 @RequestParam("price") double price,
                                 @RequestParam(value = "image", required = false) MultipartFile imageFile) {
        Product product = new Product();
        product.setName(name);
        product.setDescription(description);
        product.setPrice(price);

        // Vérifier si une image a été envoyée
        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                String folder = "uploads/";
                Path path = Paths.get(folder + imageFile.getOriginalFilename());
                Files.createDirectories(path.getParent()); // Crée le dossier si nécessaire
                Files.write(path, imageFile.getBytes());

                product.setImageUrl(imageFile.getOriginalFilename()); // ✅ Stocke uniquement le nom

            } catch (IOException e) {
                throw new RuntimeException("Erreur lors de l'enregistrement de l'image", e);
            }
        }

        return productService.saveProduct(product);
    }

    @PutMapping("/{id}")
    public Product updateProduct(@PathVariable Long id,
                                 @RequestParam("name") String name,
                                 @RequestParam("description") String description,
                                 @RequestParam("price") double price,
                                 @RequestParam(value = "image", required = false) MultipartFile imageFile) {
        return productService.getProductById(id)
                .map(product -> {
                    product.setName(name);
                    product.setDescription(description);
                    product.setPrice(price);

                    if (imageFile != null && !imageFile.isEmpty()) {
                        try {
                            String folder = "uploads/";
                            Path path = Paths.get(folder + imageFile.getOriginalFilename());
                            Files.createDirectories(path.getParent());
                            Files.write(path, imageFile.getBytes());

                            product.setImageUrl(imageFile.getOriginalFilename()); // ✅ Stocke uniquement le nom

                        } catch (IOException e) {
                            throw new RuntimeException("Erreur lors de l'enregistrement de l'image", e);
                        }
                    }

                    return productService.saveProduct(product);
                })
                .orElseThrow(() -> new RuntimeException("Produit non trouvé"));
    }

    @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
    }
}
