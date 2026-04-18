package com.inventory.assentra.repository;

import com.inventory.assentra.entity.Product;
import com.inventory.assentra.entity.PurchaseBatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface PurchaseBatchRepository extends JpaRepository<PurchaseBatch,Long> {

    public List<PurchaseBatch> findByProductId(Long id);
    List<PurchaseBatch> findAllByOrderByIdDesc();

    // Find the last batch of a product to generate next batch number
    Optional<PurchaseBatch> findTopByProductOrderByIdDesc(Product product);

    @Modifying
    @Transactional
    @Query("UPDATE PurchaseBatch pb SET pb.status = 'EXPIRED' WHERE pb.expiryDate < CURRENT_DATE ")
    void updateExpiredStatus();

    // find batches for product ordered by createdAt ascending (FIFO)
    @Query("select p from PurchaseBatch p where p.product.id = :productId and p.status = :status and p.quantity > 0 order by p.createdAt asc")
    List<PurchaseBatch> findAvailableBatchesForProduct(Long productId, PurchaseBatch.BatchStatus status);

    boolean existsByProductId(Long id);
}
