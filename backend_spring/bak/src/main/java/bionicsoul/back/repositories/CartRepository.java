package bionicsoul.back.repositories;


import bionicsoul.back.models.Cart;
import bionicsoul.back.models.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {
    Optional<Cart> findByUser(User user);

}