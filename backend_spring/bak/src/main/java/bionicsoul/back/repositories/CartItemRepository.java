package bionicsoul.back.repositories;

import bionicsoul.back.models.Cart;
import bionicsoul.back.models.CartItem;
import bionicsoul.back.models.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    Optional<CartItem> findByCartAndProduct(Cart cart, Product product);

}
