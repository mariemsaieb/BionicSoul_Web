package bionicsoul.back.services;

import bionicsoul.back.models.Cart;
import bionicsoul.back.models.Order;
import bionicsoul.back.models.OrderItem;
import bionicsoul.back.models.User;
import bionicsoul.back.repositories.CartRepository;
import bionicsoul.back.repositories.OrderRepository;
import bionicsoul.back.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.time.LocalDateTime;
import java.util.stream.Collectors;

@Service
public class OrderService {
    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    public Order placeOrder(Long userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Cart cart = cartRepository.findByUser(user).orElseThrow(() -> new RuntimeException("Cart not found"));

        if (cart.getItems().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        // Créer la commande
        Order order = new Order();
        order.setUser(user);
        order.setOrderDate(LocalDateTime.now()); // Définir la date de commande
        order.setStatus("PENDING"); // Définir le statut par défaut

        List<OrderItem> orderItems = cart.getItems().stream().map(cartItem -> {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(cartItem.getProduct());
            orderItem.setQuantity(cartItem.getQuantity());
            return orderItem;
        }).collect(Collectors.toList());

        order.setOrderItems(orderItems);
        Order savedOrder = orderRepository.save(order);

        // Envoyer l'email de confirmation de commande au startup
        try {
            emailService.envoyerEmailNouvelleCommande(savedOrder);
        } catch (Exception e) {
            System.err.println("Erreur lors de l'envoi de l'email de commande: " + e.getMessage());
        }

        // Vider le panier après la commande
        cart.getItems().clear();
        cartRepository.save(cart);

        return savedOrder;
    }

    public List<Order> getOrdersByUser(Long userId) {
        List<Order> orders = orderRepository.findByUserId(userId);

        // Charger explicitement les produits pour chaque item
        for (Order order : orders) {
            for (OrderItem item : order.getOrderItems()) {
                item.getProduct().getName(); // Force le chargement du produit
            }
        }

        return orders;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Commande introuvable"));
        order.setStatus(status);
        return orderRepository.save(order);
    }
}