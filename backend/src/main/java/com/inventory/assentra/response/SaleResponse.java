package com.inventory.assentra.response;

import com.inventory.assentra.entity.User;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
public class SaleResponse {
    private Long id;
    private Long customerId;
    private String customerName;
    private String mobileNumber;
    private BigDecimal totalAmount;
    private String paymentType;
    private String paymentStatus;
    private LocalDateTime saleDate;
    private String deliveryType;
    private String deliveryAddress;
    private List<SaleItemResponse> items;
    private String createdBy;
}
