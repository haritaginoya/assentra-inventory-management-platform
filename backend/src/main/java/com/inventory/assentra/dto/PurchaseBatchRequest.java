package com.inventory.assentra.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class PurchaseBatchRequest {

    @NotNull(message = "Product ID is required")
    private Long productId;

    @NotNull(message = "Quantity is required")
    @Positive(message = "Quantity must be greater than zero")
    private Long quantity;

    @NotNull(message = "Purchase price is required")
    @Positive(message = "Purchase price must be greater than zero")
    private Double purchasePrice;

    @NotNull(message = "Selling price is required")
    @Positive(message = "Selling price must be greater than zero")
    private Double sellingPrice;

    private LocalDate expiryDate;
    private Long userId;

}
