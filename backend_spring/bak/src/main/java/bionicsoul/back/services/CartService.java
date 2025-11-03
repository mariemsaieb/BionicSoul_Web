package bionicsoul.back.services;

import bionicsoul.back.models.Cart;
import bionicsoul.back.models.CartItem;
import bionicsoul.back.models.Product;
import bionicsoul.back.models.User;
import bionicsoul.back.repositories.CartItemRepository;
import bionicsoul.back.repositories.CartRepository;
import bionicsoul.back.repositories.ProductRepository;
import bionicsoul.back.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class CartService {
    @Autowired
    private CartRepository cartRepository;
    @Autowired
    private CartItemRepository cartItemRepository;
    @Autowired
    private ProductRepository productRepository;
    @Autowired
    private UserRepository userRepository;

    // Récupérer le panier de l'utilisateur
    public Cart getUserCart(Long userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        return cartRepository.findByUser(user).orElseGet(() -> {
            Cart newCart = new Cart();
            newCart.setUser(user);
            return cartRepository.save(newCart);
        });
    }
    // Modifier la quantité d'un produit dans le panier
    public Cart updateCartItem(Long userId, Long productId, int quantity) {
        Cart cart = getUserCart(userId);
        CartItem cartItem = cartItemRepository.findByCartAndProduct(cart,
                        productRepository.findById(productId).orElseThrow(() -> new RuntimeException("Produit introuvable")))
                .orElseThrow(() -> new RuntimeException("Produit non trouvé dans le panier"));

        if (quantity > 0) {
            cartItem.setQuantity(quantity);
            cartItemRepository.save(cartItem);
        } else {
            cartItemRepository.delete(cartItem);
        }

        return cart;
    }

    // Supprimer un produit du panier
    public Cart removeCartItem(Long userId, Long productId) {
        Cart cart = getUserCart(userId);
        CartItem cartItem = cartItemRepository.findByCartAndProduct(cart,
                        productRepository.findById(productId).orElseThrow(() -> new RuntimeException("Produit introuvable")))
                .orElseThrow(() -> new RuntimeException("Produit non trouvé dans le panier"));

        cartItemRepository.delete(cartItem);
        return cart;
    }
    public Cart addToCart(Long userId, Long productId, int quantity) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        Product product = productRepository.findById(productId).orElseThrow(() -> new RuntimeException("Produit introuvable"));

        Cart cart = cartRepository.findByUser(user).orElseGet(() -> {
            Cart newCart = new Cart();
            newCart.setUser(user);
            return cartRepository.save(newCart);
        });

        CartItem cartItem = cartItemRepository.findByCartAndProduct(cart, product)
                .map(item -> {
                    item.setQuantity(item.getQuantity() + quantity); // 🔥 Ajout avec la quantité spécifiée
                    return item;
                })
                .orElseGet(() -> {
                    CartItem newItem = new CartItem();
                    newItem.setCart(cart);
                    newItem.setProduct(product);
                    newItem.setQuantity(quantity); // 🔥 Utilisation de la quantité donnée
                    return newItem;
                });

        cartItemRepository.save(cartItem);

        System.out.println(cart);
        return cart;
    }

    public Cart addToCart(Long userId, Long productId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        Product product = productRepository.findById(productId).orElseThrow(() -> new RuntimeException("Produit introuvable"));

        Cart cart = cartRepository.findByUser(user).orElseGet(() -> {
            Cart newCart = new Cart();
            newCart.setUser(user);
            return cartRepository.save(newCart);
        });

        CartItem cartItem = cartItemRepository.findByCartAndProduct(cart, product)
                .map(item -> {
                    item.setQuantity(item.getQuantity() + 1);
                    return item;
                })
                .orElseGet(() -> {
                    CartItem newItem = new CartItem();
                    newItem.setCart(cart);
                    newItem.setProduct(product);
                    newItem.setQuantity(1);
                    return newItem;
                });

        cartItemRepository.save(cartItem);

        System.out.println(cart); // ✅ Vérifier ce que renvoie le backend
        return cart;
    }

}

