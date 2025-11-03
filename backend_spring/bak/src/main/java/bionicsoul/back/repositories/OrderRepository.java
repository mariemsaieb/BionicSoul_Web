package bionicsoul.back.repositories;

import bionicsoul.back.models.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserId(Long userId); // Ajout de la méthode correcte
}
