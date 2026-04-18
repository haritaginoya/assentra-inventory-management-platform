package com.inventory.assentra.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class DeliveryAssignmentRequest {
    private Long saleId;
    private Long deliveryPersonId;
    private LocalDateTime expectedDeliveryDate;
    private String remarks;
    private Long userId;
}
