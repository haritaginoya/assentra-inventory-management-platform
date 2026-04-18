package com.inventory.assentra.controller;

import com.inventory.assentra.entity.Customer;
import com.inventory.assentra.dto.CustomerRequest;
import com.inventory.assentra.response.ApiResponse;
import com.inventory.assentra.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private CustomerService customerService;

    @Autowired
    public void setCustomerService(CustomerService customerService) {
        this.customerService = customerService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Customer>> createCustomer(@RequestBody CustomerRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Customer Created Successfully" ,customerService.createCustomer(request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Customer>>> getAllCustomers() {
        return ResponseEntity.ok(ApiResponse.success("Fetched all customer",customerService.getAllCustomers()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Customer>> getCustomerById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Fetched Customer",customerService.getCustomerById(id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Customer>> updateCustomer(@PathVariable Long id, @RequestBody CustomerRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Customer Updated",customerService.updateCustomer(id, request)));
    }

    @DeleteMapping("/{id}/user/{userId}")
    public ResponseEntity<ApiResponse> deleteCustomer(@PathVariable Long id,@PathVariable Long userId) {
        customerService.deleteCustomer(id,userId);
        return ResponseEntity.ok(ApiResponse.success("Customer marked as inactive successfully",null));
    }
}
