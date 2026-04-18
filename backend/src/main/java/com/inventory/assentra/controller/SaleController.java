package com.inventory.assentra.controller;

import com.inventory.assentra.dto.SaleRequest;
import com.inventory.assentra.entity.DeliveryAssignment;
import com.inventory.assentra.entity.Sale;
import com.inventory.assentra.response.SaleResponse;
import com.inventory.assentra.response.ApiResponse;
import com.inventory.assentra.service.SaleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
public class SaleController {

    private final SaleService saleService;

    @PostMapping
    public ResponseEntity<ApiResponse<SaleResponse>> createSale(@RequestBody SaleRequest request) {
        SaleResponse res = saleService.createSale(request);
        return ResponseEntity.ok(ApiResponse.success("Sale created", res));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<SaleResponse>>> getAllSales() {
        List<SaleResponse> list = saleService.getAllSales();
        return ResponseEntity.ok(ApiResponse.success("All sales fetched", list));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SaleResponse>> getSale(@PathVariable Long id) {
        SaleResponse res = saleService.getSaleById(id);
        return ResponseEntity.ok(ApiResponse.success("Sale fetched", res));
    }

    @DeleteMapping("/{id}/user/{userId}")
    public ResponseEntity<ApiResponse<Void>> deleteSale(@PathVariable Long id,@PathVariable Long userId) {
        saleService.deleteSale(id,userId);
        return ResponseEntity.ok(ApiResponse.success("Sale deleted and stock reverted", null));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SaleResponse>> updateSale(@PathVariable Long id,@RequestBody SaleRequest request){
        return ResponseEntity.ok(ApiResponse.success("Updated Successfully",saleService.updateSales(id,request)));
    }

    @GetMapping("/all-not-assigned-delivery")
    public ResponseEntity<ApiResponse<List<Sale>>> getAllNotAssignedSale(){
        return ResponseEntity.ok(ApiResponse.success("Fetched all not assigned deliveries",saleService.getAllNotAssignedSale()));
    }
}
