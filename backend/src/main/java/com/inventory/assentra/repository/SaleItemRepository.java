package com.inventory.assentra.repository;

import com.inventory.assentra.dto.ProductTrendDTO;
import com.inventory.assentra.entity.SaleItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface SaleItemRepository extends JpaRepository<SaleItem, Long> {
    List<SaleItem> findBySaleId(Long saleId);
    Boolean existsByPurchaseBatchId(Long id);

    @Query("""
        SELECT new com.inventory.assentra.dto.ProductTrendDTO(
            p.name,
            SUM(si.quantity)
        )
        FROM SaleItem si
        JOIN si.purchaseBatch.product p
        GROUP BY p.id, p.name
        ORDER BY SUM(si.quantity) DESC
    """)
    List<ProductTrendDTO> getTrendingProducts();

}
