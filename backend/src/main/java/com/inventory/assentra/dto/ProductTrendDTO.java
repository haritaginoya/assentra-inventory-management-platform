package com.inventory.assentra.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ProductTrendDTO {
    private String productName;
    private Long totalSold;
}
