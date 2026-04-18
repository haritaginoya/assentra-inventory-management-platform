package com.inventory.assentra.repository;

import com.inventory.assentra.dto.SalesTrendDTO;
import com.inventory.assentra.entity.Sale;
import com.inventory.assentra.entity.SaleItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public interface SaleRepository extends JpaRepository<Sale, Long> {
    boolean existsByCustomerId(Long id);

    @Query(value = """
                SELECT DATE_FORMAT(sale_date, '%Y-%m') AS month, SUM(total_amount) AS total
                FROM sales
                GROUP BY DATE_FORMAT(sale_date, '%Y-%m')
                ORDER BY month
            """, nativeQuery = true)
    List<Object[]> getMonthlySalesTrend();

    @Query(value = """
                SELECT YEAR(sale_date) AS year, SUM(total_amount) AS total
                FROM sales
                GROUP BY YEAR(sale_date)
                ORDER BY year
            """, nativeQuery = true)
    List<Object[]> getYearlySalesTrend();

    Integer countByCreatedBy_Id(Long id);

    Integer countByCreatedBy_IdAndCreatedAtBetween(Long id, LocalDateTime start, LocalDateTime end);

    List<Sale> findByCreatedBy_Id(Long id);

    @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM Sale s")
    BigDecimal sumTotalAmount();

    @Query("""
    SELECT COALESCE(SUM(s.totalAmount), 0)
    FROM Sale s
    WHERE s.createdAt BETWEEN :start AND :end
""")
    BigDecimal sumTotalAmountByCreatedAtBetween(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

}
