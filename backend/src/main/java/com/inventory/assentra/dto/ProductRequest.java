package com.inventory.assentra.dto;

import lombok.Data;

@Data
public class ProductRequest {

    private String name;
    private Long categoryId;
    private String companyName;
    private Boolean isExpirable;
    private Integer reorderLevel;
    private Long userId;
}
