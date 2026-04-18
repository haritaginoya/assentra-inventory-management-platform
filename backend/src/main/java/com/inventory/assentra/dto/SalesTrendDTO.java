package com.inventory.assentra.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class SalesTrendDTO {
    private String label;   // e.g. 2025-11 or Week 2
    private BigDecimal totalAmount;
}
