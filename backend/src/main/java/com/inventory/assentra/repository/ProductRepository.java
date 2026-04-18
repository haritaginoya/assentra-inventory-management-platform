package com.inventory.assentra.repository;

import com.inventory.assentra.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product,Long> {
    boolean existsByNameAndCategory_IdAndCompanyName(String name, Long categoryId, String companyName);

    List<Product> findAllByOrderByIdDesc();

    // find any product (including soft-deleted) using native query — bypasses @Where
    @Query(value = "SELECT * FROM products WHERE name = :name AND category_id = :categoryId AND company_name = :companyName LIMIT 1", nativeQuery = true)
    Optional<Product> findAnyByNameAndCategoryIdAndCompanyNameIncludingDeleted(
            @Param("name") String name,
            @Param("categoryId") Long categoryId,
            @Param("companyName") String companyName
    );

    List<Product> findByIsExpirableTrue();

    boolean existsByCategoryId(Long id);

}