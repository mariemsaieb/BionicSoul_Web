package bionicsoul.back.controllers;

import bionicsoul.back.models.Cart;
import bionicsoul.back.services.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;


// 🔥 Assure-toi que CORS est bien activé ici aussi
@RestController
@RequestMapping("/cart")

public class CartController {
    @Autowired
    private CartService cartService;

 


    @PostMapping("/add/{productId}")
    public ResponseEntity<?> addToCart(@PathVariable Long productId, @RequestParam Long userId) {
        Cart updatedCart = cartService.addToCart(userId, productId);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Produit ajouté au panier");
        response.put("cart", updatedCart); // ✅ Retourne un objet propre

        return ResponseEntity.ok(response);
    }

    // Récupérer le panier
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserCart(@PathVariable Long userId) {
        return ResponseEntity.ok(cartService.getUserCart(userId));
    }

    // Modifier la quantité d'un produit
    @PutMapping("/update/{productId}")
    public ResponseEntity<?> updateCartItem(@PathVariable Long productId, @RequestParam Long userId, @RequestParam int quantity) {
        return ResponseEntity.ok(cartService.updateCartItem(userId, productId, quantity));
    }

    // Supprimer un produit du panier
    @DeleteMapping("/remove/{productId}")
    public ResponseEntity<?> removeCartItem(@PathVariable Long productId, @RequestParam Long userId) {
        return ResponseEntity.ok(cartService.removeCartItem(userId, productId));
    }

}
