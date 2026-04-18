package com.inventory.assentra.controller;

import com.inventory.assentra.dto.ProductTrendDTO;
import com.inventory.assentra.dto.SalesTrendDTO;
import com.inventory.assentra.response.ApiResponse;
import com.inventory.assentra.service.DashboardAnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardAnalyticsController {

    private final DashboardAnalyticsService service;

    @GetMapping("/monthly-sales")
    public List<Map<String, Object>> monthlySales() {
        return service.getMonthlySales();
    }

    @GetMapping("/yearly-sales")
    public List<Map<String, Object>> yearlySales() {
        return service.getYearlySales();
    }

    @GetMapping("/trending-products")
    public ResponseEntity<ApiResponse<?>> getTrendingProducts() {
        return ResponseEntity.ok(ApiResponse.success("success", service.getTrendingProducts()));
    }

    @GetMapping("/all-today-sale")
    public ResponseEntity<ApiResponse<BigDecimal >> getAllTodaySale() {
        return ResponseEntity.ok(ApiResponse.success("success", service.getAllTodaySale()));
    }

    @GetMapping("/all-total-sale")
    public ResponseEntity<ApiResponse<BigDecimal>> getAllTotalSale() {
        return ResponseEntity.ok(ApiResponse.success("success", service.getAllTotalSale()));
    }

    @GetMapping("/today-customer/{id}")
    public ResponseEntity<ApiResponse<Integer>> getTodayCustomerByUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("success", service.getTodayCustomerByUser(id)));
    }

    @GetMapping("/today-sale/{id}")
    public ResponseEntity<ApiResponse<Integer>> getTodaySaleByUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("success", service.getTodaySaleByUser(id)));
    }

    @GetMapping("/total-customer/{id}")
    public ResponseEntity<ApiResponse<Integer>> getTotalCustomerByUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("success", service.getTotalCustomerByUser(id)));
    }

    @GetMapping("/total-sale/{id}")
    public ResponseEntity<ApiResponse<Integer>> getTotalSaleByUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("success", service.getTotalSaleByUser(id)));
    }

    @GetMapping("/due-delivery/{id}")
    public ResponseEntity<ApiResponse<Integer>> getTotalDueDeliveryByUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("success", service.getTotalDueDeliveryByUser(id)));
    }

    @GetMapping("/today-pending-delivery/{id}")
    public ResponseEntity<ApiResponse<Integer>> getTodayPendingDeliveryByUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("success", service.getTodayPendingDeliveryByUser(id)));
    }

    @GetMapping("/total-pending-delivery/{id}")
    public ResponseEntity<ApiResponse<Integer>> getTotalPendingDeliveryByUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("success", service.getTotalPendingDeliveryByUser(id)));
    }

    @GetMapping("/total-completed-delivery/{id}")
    public ResponseEntity<ApiResponse<Integer>> getTotalCompletedDeliveryByUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("success", service.getTotalCompletedDeliveryByUser(id)));
    }





}
