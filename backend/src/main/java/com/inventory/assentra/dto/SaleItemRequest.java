package com.inventory.assentra.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class SaleItemRequest {
    private Long productId;
    private Integer quantity;
    private Double discount;
}
