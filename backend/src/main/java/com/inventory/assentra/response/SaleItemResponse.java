package com.inventory.assentra.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class SaleItemResponse {
    private Long id;
    private Long productId;
    private String productName;
    private Long purchaseBatchId;
    private String batchNumber;
    private Integer quantity;
    private BigDecimal pricePerUnit;
    private BigDecimal discountPerUnit;
    private BigDecimal finalPrice;
}