package com.inventory.assentra.dto;

import com.inventory.assentra.dto.SaleItemRequest;
import com.inventory.assentra.entity.DeliveryAssignment;
import com.inventory.assentra.entity.Sale;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class SaleRequest {
    private Long customerId;
    private Sale.PaymentType paymentType;
    private Sale.PaymentStatus paymentStatus;
    private Sale.DeliveryType deliveryType;
    private String deliveryAddress;
    private LocalDateTime saleDate;
    private List<SaleItemRequest> items;
    private Long userId;
}