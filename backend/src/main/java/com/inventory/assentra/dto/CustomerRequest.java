package com.inventory.assentra.dto;

import lombok.Data;

@Data
public class CustomerRequest {
    private String name;
    private String email;
    private String mobileNumber;
    private String whatsappNumber;
    private String address;
    private Long userId;
}
