package com.inventory.assentra.repository;

import com.inventory.assentra.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {
    boolean existsByMobileNumber(String mobileNumber);

    Integer countByCreatedBy_Id(Long id);
    Integer countByCreatedBy_IdAndCreatedAtBetween(Long id, LocalDateTime start, LocalDateTime end);

}
